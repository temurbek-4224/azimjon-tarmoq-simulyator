import { buildCurrentDeviceConfig } from '../utils/deviceConfigUtils.js'
import {
  areInSameSubnet,
  getNetworkAddress,
  isSubnetMaskValid,
  isValidIPv4,
} from '../utils/ipUtils.js'
import { findPathBetweenDevices } from '../utils/connectionUtils.js'

const pingDeviceTypes = new Set(['pc', 'router'])

function makeResult(success, message, details = {}) {
  return {
    success,
    message,
    ...details,
  }
}

function getName(node) {
  return node?.data?.name ?? 'Nomaʼlum qurilma'
}

function getEffectiveConfig(node, nodes, edges) {
  return buildCurrentDeviceConfig(node, nodes, edges)
}

function isValidIpConfig(ip, subnetMask) {
  return isValidIPv4(ip) && isSubnetMaskValid(subnetMask)
}

function getEndpointInterfaces(node, nodes, edges) {
  const config = getEffectiveConfig(node, nodes, edges)

  if (node.data.deviceType === 'pc') {
    return isValidIpConfig(config.ip, config.subnetMask)
      ? [
          {
            ip: config.ip,
            subnetMask: config.subnetMask,
            nodeId: node.id,
            deviceName: node.data.name,
          },
        ]
      : []
  }

  if (node.data.deviceType === 'router') {
    return (config.interfaces ?? [])
      .filter((item) => isValidIpConfig(item.ip, item.subnetMask))
      .map((item) => ({
        ...item,
        nodeId: node.id,
        deviceName: node.data.name,
      }))
  }

  return []
}

function getRouters(nodes, edges) {
  return nodes
    .filter((node) => node.data.deviceType === 'router')
    .map((node) => ({
      node,
      config: getEffectiveConfig(node, nodes, edges),
    }))
}

function getRouterInterfaces(router, nodes, edges) {
  return getEndpointInterfaces(router.node, nodes, edges)
}

function findGatewayRouter(sourceNode, nodes, edges) {
  const config = getEffectiveConfig(sourceNode, nodes, edges)

  if (!config.gateway) {
    return makeResult(false, `Xatolik: ${getName(sourceNode)} uchun gateway kiritilmagan`)
  }

  if (!isValidIPv4(config.gateway)) {
    return makeResult(false, 'Xatolik: IP manzil noto‘g‘ri yoki kiritilmagan')
  }

  const routers = getRouters(nodes, edges)
  const gatewayRouter = routers.find((router) =>
    getRouterInterfaces(router, nodes, edges).some(
      (item) =>
        item.ip === config.gateway &&
        areInSameSubnet(config.ip, config.subnetMask, item.ip, item.subnetMask),
    ),
  )

  if (!gatewayRouter) {
    return makeResult(false, `Xatolik: ${getName(sourceNode)} gateway manzili router interfeysiga mos emas`)
  }

  const pathToGateway = findPathBetweenDevices(sourceNode.id, gatewayRouter.node.id, nodes, edges)

  if (pathToGateway.length === 0) {
    return makeResult(false, 'Xatolik: gateway router kabel orqali ulanmagan')
  }

  return makeResult(true, '', { router: gatewayRouter })
}

function ipMatchesRoute(destinationIp, route) {
  if (!isValidIpConfig(route.destination, route.subnetMask)) {
    return false
  }

  return getNetworkAddress(destinationIp, route.subnetMask) === route.destination
}

function findRouterByInterfaceIp(ip, nodes, edges) {
  return getRouters(nodes, edges).find((router) =>
    getRouterInterfaces(router, nodes, edges).some((item) => item.ip === ip),
  )
}

function canRouterReachIp(router, destinationIp, nodes, edges, visitedRouterIds = new Set()) {
  if (visitedRouterIds.has(router.node.id)) {
    return false
  }

  visitedRouterIds.add(router.node.id)

  const directInterface = getRouterInterfaces(router, nodes, edges).find((item) =>
    areInSameSubnet(item.ip, item.subnetMask, destinationIp, item.subnetMask),
  )

  if (directInterface) {
    return true
  }

  return (router.config.staticRoutes ?? []).some((route) => {
    if (!ipMatchesRoute(destinationIp, route) || !isValidIPv4(route.nextHop)) {
      return false
    }

    const nextRouter = findRouterByInterfaceIp(route.nextHop, nodes, edges)

    if (!nextRouter) {
      return false
    }

    const pathToNextRouter = findPathBetweenDevices(router.node.id, nextRouter.node.id, nodes, edges)

    if (pathToNextRouter.length === 0) {
      return false
    }

    return canRouterReachIp(nextRouter, destinationIp, nodes, edges, new Set(visitedRouterIds))
  })
}

function findDifferentSubnetStartRouter(sourceNode, nodes, edges) {
  if (sourceNode.data.deviceType === 'router') {
    return makeResult(true, '', {
      router: getRouters(nodes, edges).find((router) => router.node.id === sourceNode.id),
    })
  }

  return findGatewayRouter(sourceNode, nodes, edges)
}

export function simulatePing(sourceId, targetId, nodes, edges) {
  const sourceNode = nodes.find((node) => node.id === sourceId)
  const targetNode = nodes.find((node) => node.id === targetId)

  if (!sourceNode || !targetNode) {
    return makeResult(false, 'Xatolik: manba yoki qabul qiluvchi qurilma topilmadi')
  }

  if (sourceId === targetId) {
    return makeResult(false, 'Xatolik: manba va qabul qiluvchi bir xil bo‘la olmaydi')
  }

  if (!pingDeviceTypes.has(sourceNode.data.deviceType) || !pingDeviceTypes.has(targetNode.data.deviceType)) {
    return makeResult(false, 'Xatolik: ping faqat PC va Router orasida yuboriladi')
  }

  const sourceInterfaces = getEndpointInterfaces(sourceNode, nodes, edges)
  const targetInterfaces = getEndpointInterfaces(targetNode, nodes, edges)

  if (sourceInterfaces.length === 0 || targetInterfaces.length === 0) {
    return makeResult(false, 'Xatolik: IP manzil noto‘g‘ri yoki kiritilmagan')
  }

  const physicalPath = findPathBetweenDevices(sourceId, targetId, nodes, edges)

  if (physicalPath.length === 0) {
    return makeResult(false, 'Xatolik: qurilmalar kabel orqali ulanmagan')
  }

  const sameSubnet = sourceInterfaces.some((sourceInterface) =>
    targetInterfaces.some((targetInterface) =>
      areInSameSubnet(
        sourceInterface.ip,
        sourceInterface.subnetMask,
        targetInterface.ip,
        targetInterface.subnetMask,
      ),
    ),
  )

  if (sameSubnet) {
    return makeResult(
      true,
      `Muvaffaqiyatli: ${getName(sourceNode)} va ${getName(targetNode)} orasida aloqa mavjud`,
      { path: physicalPath },
    )
  }

  const startRouterResult = findDifferentSubnetStartRouter(sourceNode, nodes, edges)

  if (!startRouterResult.success) {
    return startRouterResult
  }

  const routeExists = targetInterfaces.some((targetInterface) =>
    canRouterReachIp(startRouterResult.router, targetInterface.ip, nodes, edges),
  )

  if (!routeExists) {
    return makeResult(false, 'Xatolik: qurilmalar turli subnetda, lekin route topilmadi')
  }

  return makeResult(
    true,
    `Muvaffaqiyatli: ${getName(sourceNode)} va ${getName(targetNode)} orasida aloqa mavjud`,
    { path: physicalPath },
  )
}
