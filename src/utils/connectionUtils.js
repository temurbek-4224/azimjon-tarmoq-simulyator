const allowedPairs = new Set([
  'pc-pc',
  'pc-router',
  'pc-switch',
  'router-router',
  'router-switch',
])

export function getConnectionKey(sourceId, targetId) {
  return [sourceId, targetId].sort().join('--')
}

export function validateConnection(connection, nodes, edges) {
  if (!connection.source || !connection.target) {
    return {
      valid: false,
      message: 'Kabel ulash uchun ikkita qurilma tanlanishi kerak.',
    }
  }

  if (connection.source === connection.target) {
    return {
      valid: false,
      message: 'Qurilmani o‘ziga ulab bo‘lmaydi.',
    }
  }

  const sourceNode = nodes.find((node) => node.id === connection.source)
  const targetNode = nodes.find((node) => node.id === connection.target)

  if (!sourceNode || !targetNode) {
    return {
      valid: false,
      message: 'Tanlangan qurilmalar topilmadi.',
    }
  }

  const duplicateExists = edges.some(
    (edge) => getConnectionKey(edge.source, edge.target) === getConnectionKey(connection.source, connection.target),
  )

  if (duplicateExists) {
    return {
      valid: false,
      message: 'Bu ikki qurilma orasida kabel allaqachon mavjud.',
    }
  }

  const sourceType = sourceNode.data.deviceType
  const targetType = targetNode.data.deviceType
  const pairKey = [sourceType, targetType].sort().join('-')

  if (!allowedPairs.has(pairKey)) {
    return {
      valid: false,
      message: 'Bu turdagi qurilmalarni hozircha ulash mumkin emas.',
    }
  }

  return { valid: true }
}

export function getConnectedDevices(nodeId, nodes, edges) {
  return edges
    .filter((edge) => edge.source === nodeId || edge.target === nodeId)
    .map((edge) => {
      const connectedId = edge.source === nodeId ? edge.target : edge.source
      return nodes.find((node) => node.id === connectedId)
    })
    .filter(Boolean)
}

export function areDevicesDirectlyConnected(sourceId, targetId, edges) {
  return edges.some(
    (edge) =>
      (edge.source === sourceId && edge.target === targetId) ||
      (edge.source === targetId && edge.target === sourceId),
  )
}

export function findPathBetweenDevices(sourceId, targetId, nodes, edges) {
  if (sourceId === targetId) {
    return nodes.some((node) => node.id === sourceId) ? [sourceId] : []
  }

  const nodeIds = new Set(nodes.map((node) => node.id))

  if (!nodeIds.has(sourceId) || !nodeIds.has(targetId)) {
    return []
  }

  const visited = new Set([sourceId])
  const queue = [[sourceId]]

  while (queue.length > 0) {
    const path = queue.shift()
    const currentId = path[path.length - 1]
    const neighbors = edges
      .filter((edge) => edge.source === currentId || edge.target === currentId)
      .map((edge) => (edge.source === currentId ? edge.target : edge.source))
      .filter((neighborId) => nodeIds.has(neighborId) && !visited.has(neighborId))

    for (const neighborId of neighbors) {
      const nextPath = [...path, neighborId]

      if (neighborId === targetId) {
        return nextPath
      }

      visited.add(neighborId)
      queue.push(nextPath)
    }
  }

  return []
}
