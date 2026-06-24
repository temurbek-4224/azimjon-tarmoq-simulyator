export function createDefaultConfig(type) {
  if (type === 'pc') {
    return {
      ip: '',
      subnetMask: '',
      gateway: '',
    }
  }

  if (type === 'router') {
    return {
      interfaces: [],
      staticRoutes: [],
    }
  }

  return {
    ports: [],
  }
}

export function getConnectedLinks(nodeId, nodes, edges) {
  return edges
    .filter((edge) => edge.source === nodeId || edge.target === nodeId)
    .map((edge) => {
      const connectedNodeId = edge.source === nodeId ? edge.target : edge.source
      const connectedNode = nodes.find((node) => node.id === connectedNodeId)

      return {
        edgeId: edge.id,
        connectedNodeId,
        connectedNode,
      }
    })
    .filter((link) => link.connectedNode)
}

export function buildRouterInterfaces(node, nodes, edges) {
  const savedInterfaces = node.data.config?.interfaces ?? []

  return getConnectedLinks(node.id, nodes, edges).map((link, index) => {
    const savedInterface = savedInterfaces.find(
      (item) => item.edgeId === link.edgeId || item.connectedNodeId === link.connectedNodeId,
    )

    return {
      edgeId: link.edgeId,
      connectedNodeId: link.connectedNodeId,
      name: `eth${index}`,
      connectedTo: link.connectedNode.data.name,
      ip: savedInterface?.ip ?? '',
      subnetMask: savedInterface?.subnetMask ?? '',
    }
  })
}

export function buildSwitchPorts(node, nodes, edges) {
  return getConnectedLinks(node.id, nodes, edges).map((link, index) => ({
    edgeId: link.edgeId,
    connectedNodeId: link.connectedNodeId,
    name: `port${index + 1}`,
    connectedTo: link.connectedNode.data.name,
  }))
}

export function buildCurrentDeviceConfig(node, nodes, edges) {
  if (!node) {
    return null
  }

  if (node.data.deviceType === 'router') {
    return {
      interfaces: buildRouterInterfaces(node, nodes, edges),
      staticRoutes: node.data.config?.staticRoutes ?? [],
    }
  }

  if (node.data.deviceType === 'switch') {
    return {
      ports: buildSwitchPorts(node, nodes, edges),
    }
  }

  return {
    ...createDefaultConfig('pc'),
    ...(node.data.config ?? {}),
  }
}
