import { simulatePing } from './pingEngine.js'
import {
  areDevicesDirectlyConnected,
  findPathBetweenDevices,
} from '../utils/connectionUtils.js'
import { buildCurrentDeviceConfig } from '../utils/deviceConfigUtils.js'
import {
  areInSameSubnet,
  getNetworkAddress,
  isSubnetMaskValid,
  isValidIPv4,
} from '../utils/ipUtils.js'

function pass() {
  return {
    success: true,
    status: 'Bajarildi',
    message: 'Bajarildi: laboratoriya topshirig‘i muvaffaqiyatli yakunlandi',
  }
}

function fail(message) {
  return {
    success: false,
    status: 'Bajarilmadi',
    message,
  }
}

function getNodeByName(nodes, name) {
  return nodes.find((node) => node.data.name === name) ?? null
}

function requireDevice(nodes, name) {
  const node = getNodeByName(nodes, name)

  return node ? { node } : { error: `${name} qurilmasi topilmadi` }
}

function getConfig(node, nodes, edges) {
  return buildCurrentDeviceConfig(node, nodes, edges)
}

function validatePcConfig(node, nodes, edges) {
  const config = getConfig(node, nodes, edges)

  if (!config.ip) {
    return `${node.data.name} IP manzili kiritilmagan`
  }

  if (!isValidIPv4(config.ip)) {
    return `${node.data.name} IP manzili noto‘g‘ri`
  }

  if (!config.subnetMask) {
    return `${node.data.name} subnet mask kiritilmagan`
  }

  if (!isSubnetMaskValid(config.subnetMask)) {
    return `${node.data.name} subnet mask noto‘g‘ri`
  }

  return ''
}

function getRouterInterfaces(router, nodes, edges) {
  return getConfig(router, nodes, edges).interfaces ?? []
}

function hasPath(source, target, nodes, edges) {
  return findPathBetweenDevices(source.id, target.id, nodes, edges).length > 0
}

function gatewayMatchesRouter(pc, router, nodes, edges) {
  const pcConfig = getConfig(pc, nodes, edges)

  if (!pcConfig.gateway || !isValidIPv4(pcConfig.gateway)) {
    return false
  }

  return getRouterInterfaces(router, nodes, edges).some(
    (item) =>
      item.ip === pcConfig.gateway &&
      isValidIPv4(item.ip) &&
      isSubnetMaskValid(item.subnetMask) &&
      areInSameSubnet(pcConfig.ip, pcConfig.subnetMask, item.ip, item.subnetMask),
  )
}

function routerHasInterfaceForPc(router, pc, nodes, edges) {
  const pcConfig = getConfig(pc, nodes, edges)

  return getRouterInterfaces(router, nodes, edges).some(
    (item) =>
      isValidIPv4(item.ip) &&
      isSubnetMaskValid(item.subnetMask) &&
      areInSameSubnet(pcConfig.ip, pcConfig.subnetMask, item.ip, item.subnetMask),
  )
}

function routerInterfacesConfigured(router, nodes, edges) {
  return getRouterInterfaces(router, nodes, edges).filter(
    (item) => isValidIPv4(item.ip) && isSubnetMaskValid(item.subnetMask),
  )
}

function hasStaticRouteToPcNetwork(router, targetPc, nodes, edges) {
  const targetConfig = getConfig(targetPc, nodes, edges)
  const targetNetwork = getNetworkAddress(targetConfig.ip, targetConfig.subnetMask)
  const routes = getConfig(router, nodes, edges).staticRoutes ?? []

  return routes.some(
    (route) =>
      isValidIPv4(route.destination) &&
      isSubnetMaskValid(route.subnetMask) &&
      isValidIPv4(route.nextHop) &&
      route.destination === targetNetwork &&
      route.subnetMask === targetConfig.subnetMask,
  )
}

function requirePing(source, target, nodes, edges) {
  const ping = simulatePing(source.id, target.id, nodes, edges)

  return ping.success ? '' : 'Ping muvaffaqiyatli emas'
}

function requirePcPair(nodes, edges) {
  const pc1Result = requireDevice(nodes, 'PC1')
  if (pc1Result.error) return { error: pc1Result.error }

  const pc2Result = requireDevice(nodes, 'PC2')
  if (pc2Result.error) return { error: pc2Result.error }

  const pc1ConfigError = validatePcConfig(pc1Result.node, nodes, edges)
  if (pc1ConfigError) return { error: pc1ConfigError }

  const pc2ConfigError = validatePcConfig(pc2Result.node, nodes, edges)
  if (pc2ConfigError) return { error: pc2ConfigError }

  return {
    pc1: pc1Result.node,
    pc2: pc2Result.node,
  }
}

function checkSameSubnetPcPing(nodes, edges) {
  const pair = requirePcPair(nodes, edges)
  if (pair.error) return fail(pair.error)

  const pc1Config = getConfig(pair.pc1, nodes, edges)
  const pc2Config = getConfig(pair.pc2, nodes, edges)

  if (!areInSameSubnet(pc1Config.ip, pc1Config.subnetMask, pc2Config.ip, pc2Config.subnetMask)) {
    return fail('PC1 va PC2 bir subnetda emas')
  }

  if (!hasPath(pair.pc1, pair.pc2, nodes, edges)) {
    return fail('PC1 va PC2 orasida kabel yo‘li topilmadi')
  }

  const pingError = requirePing(pair.pc1, pair.pc2, nodes, edges)
  return pingError ? fail(pingError) : pass()
}

function checkSwitchTwoPc(nodes, edges) {
  const switchResult = requireDevice(nodes, 'Switch1')
  if (switchResult.error) return fail(switchResult.error)

  const pair = requirePcPair(nodes, edges)
  if (pair.error) return fail(pair.error)

  if (!hasPath(pair.pc1, switchResult.node, nodes, edges)) {
    return fail('PC1 Switch1 ga ulanmagan')
  }

  if (!hasPath(pair.pc2, switchResult.node, nodes, edges)) {
    return fail('PC2 Switch1 ga ulanmagan')
  }

  if (!areDevicesDirectlyConnected(pair.pc1.id, switchResult.node.id, edges)) {
    return fail('PC1 Switch1 ga kabel bilan ulanmagan')
  }

  if (!areDevicesDirectlyConnected(pair.pc2.id, switchResult.node.id, edges)) {
    return fail('PC2 Switch1 ga kabel bilan ulanmagan')
  }

  return checkSameSubnetPcPing(nodes, edges)
}

function checkRouterTwoSubnets(nodes, edges) {
  const pair = requirePcPair(nodes, edges)
  if (pair.error) return fail(pair.error)

  const routerResult = requireDevice(nodes, 'Router1')
  if (routerResult.error) return fail(routerResult.error)

  const pc1Config = getConfig(pair.pc1, nodes, edges)
  const pc2Config = getConfig(pair.pc2, nodes, edges)

  if (areInSameSubnet(pc1Config.ip, pc1Config.subnetMask, pc2Config.ip, pc2Config.subnetMask)) {
    return fail('PC1 va PC2 turli subnetda bo‘lishi kerak')
  }

  if (!hasPath(pair.pc1, routerResult.node, nodes, edges)) {
    return fail('PC1 Router1 ga ulanmagan')
  }

  if (!hasPath(pair.pc2, routerResult.node, nodes, edges)) {
    return fail('PC2 Router1 ga ulanmagan')
  }

  const configuredInterfaces = routerInterfacesConfigured(routerResult.node, nodes, edges)

  if (configuredInterfaces.length < 2) {
    return fail('Router interfeyslari sozlanmagan')
  }

  if (!routerHasInterfaceForPc(routerResult.node, pair.pc1, nodes, edges)) {
    return fail('Router1 PC1 subneti uchun interfeysga ega emas')
  }

  if (!routerHasInterfaceForPc(routerResult.node, pair.pc2, nodes, edges)) {
    return fail('Router1 PC2 subneti uchun interfeysga ega emas')
  }

  if (!gatewayMatchesRouter(pair.pc1, routerResult.node, nodes, edges)) {
    return fail('PC1 gateway noto‘g‘ri')
  }

  if (!gatewayMatchesRouter(pair.pc2, routerResult.node, nodes, edges)) {
    return fail('PC2 gateway noto‘g‘ri')
  }

  const pingError = requirePing(pair.pc1, pair.pc2, nodes, edges)
  return pingError ? fail(pingError) : pass()
}

function checkStaticRoute(nodes, edges) {
  const pair = requirePcPair(nodes, edges)
  if (pair.error) return fail(pair.error)

  const router1Result = requireDevice(nodes, 'Router1')
  if (router1Result.error) return fail(router1Result.error)

  const router2Result = requireDevice(nodes, 'Router2')
  if (router2Result.error) return fail(router2Result.error)

  const pc1Config = getConfig(pair.pc1, nodes, edges)
  const pc2Config = getConfig(pair.pc2, nodes, edges)

  if (!areDevicesDirectlyConnected(pair.pc1.id, router1Result.node.id, edges)) {
    return fail('PC1 Router1 ga ulanmagan')
  }

  if (!areDevicesDirectlyConnected(router1Result.node.id, router2Result.node.id, edges)) {
    return fail('Router1 Router2 ga ulanmagan')
  }

  if (!areDevicesDirectlyConnected(router2Result.node.id, pair.pc2.id, edges)) {
    return fail('Router2 PC2 ga ulanmagan')
  }

  if (areInSameSubnet(pc1Config.ip, pc1Config.subnetMask, pc2Config.ip, pc2Config.subnetMask)) {
    return fail('PC1 va PC2 turli subnetda bo‘lishi kerak')
  }

  if (routerInterfacesConfigured(router1Result.node, nodes, edges).length < 2) {
    return fail('Router1 interfeyslari sozlanmagan')
  }

  if (routerInterfacesConfigured(router2Result.node, nodes, edges).length < 2) {
    return fail('Router2 interfeyslari sozlanmagan')
  }

  if (!gatewayMatchesRouter(pair.pc1, router1Result.node, nodes, edges)) {
    return fail('PC1 gateway noto‘g‘ri')
  }

  if (!gatewayMatchesRouter(pair.pc2, router2Result.node, nodes, edges)) {
    return fail('PC2 gateway noto‘g‘ri')
  }

  if (!hasStaticRouteToPcNetwork(router1Result.node, pair.pc2, nodes, edges)) {
    return fail('Static route topilmadi')
  }

  if (!hasStaticRouteToPcNetwork(router2Result.node, pair.pc1, nodes, edges)) {
    return fail('Static route topilmadi')
  }

  const pingError = requirePing(pair.pc1, pair.pc2, nodes, edges)
  return pingError ? fail(pingError) : pass()
}

const checkers = {
  switchTwoPc: checkSwitchTwoPc,
  ipPing: checkSameSubnetPcPing,
  routerTwoSubnets: checkRouterTwoSubnets,
  staticRoute: checkStaticRoute,
  fixError: checkRouterTwoSubnets,
}

export function checkLab(lab, nodes, edges) {
  const checker = checkers[lab?.checkerKey]

  if (!checker) {
    return fail('Laboratoriya tekshiruvchisi topilmadi')
  }

  return checker(nodes, edges)
}
