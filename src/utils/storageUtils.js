export const PROJECT_STORAGE_KEY = 'network-simulator-project'
export const ACTIVE_LAB_STORAGE_KEY = 'network-simulator-active-lab'

const defaultDeviceCounts = {
  pc: 0,
  switch: 0,
  router: 0,
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isValidNode(node) {
  return (
    isObject(node) &&
    typeof node.id === 'string' &&
    typeof node.type === 'string' &&
    isObject(node.position) &&
    typeof node.position.x === 'number' &&
    typeof node.position.y === 'number' &&
    isObject(node.data) &&
    typeof node.data.name === 'string' &&
    typeof node.data.typeLabel === 'string' &&
    typeof node.data.deviceType === 'string'
  )
}

function isValidEdge(edge, nodeIds) {
  return (
    isObject(edge) &&
    typeof edge.id === 'string' &&
    typeof edge.source === 'string' &&
    typeof edge.target === 'string' &&
    nodeIds.has(edge.source) &&
    nodeIds.has(edge.target) &&
    edge.source !== edge.target
  )
}

function normalizeDeviceCounts(deviceCounts) {
  if (!isObject(deviceCounts)) {
    return defaultDeviceCounts
  }

  return {
    pc: Number.isInteger(deviceCounts.pc) && deviceCounts.pc >= 0 ? deviceCounts.pc : 0,
    switch:
      Number.isInteger(deviceCounts.switch) && deviceCounts.switch >= 0
        ? deviceCounts.switch
        : 0,
    router:
      Number.isInteger(deviceCounts.router) && deviceCounts.router >= 0
        ? deviceCounts.router
        : 0,
  }
}

export function createProjectSnapshot(nodes, edges, deviceCounts) {
  return {
    version: 1,
    savedAt: new Date().toISOString(),
    nodes,
    edges,
    deviceCounts: normalizeDeviceCounts(deviceCounts),
  }
}

export function validateProjectData(data) {
  if (!isObject(data) || !Array.isArray(data.nodes) || !Array.isArray(data.edges)) {
    return null
  }

  const nodes = data.nodes.filter(isValidNode)

  if (nodes.length !== data.nodes.length) {
    return null
  }

  const nodeIds = new Set(nodes.map((node) => node.id))
  const edges = data.edges.filter((edge) => isValidEdge(edge, nodeIds))

  if (edges.length !== data.edges.length) {
    return null
  }

  return {
    version: Number.isInteger(data.version) ? data.version : 1,
    savedAt: typeof data.savedAt === 'string' ? data.savedAt : '',
    nodes,
    edges,
    deviceCounts: normalizeDeviceCounts(data.deviceCounts),
  }
}

export function saveProjectToStorage(nodes, edges, deviceCounts) {
  if (typeof window === 'undefined') {
    return false
  }

  const snapshot = createProjectSnapshot(nodes, edges, deviceCounts)
  window.localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(snapshot))
  return true
}

export function loadProjectFromStorage() {
  if (typeof window === 'undefined') {
    return null
  }

  const savedProject = window.localStorage.getItem(PROJECT_STORAGE_KEY)

  if (!savedProject) {
    return null
  }

  try {
    return validateProjectData(JSON.parse(savedProject))
  } catch {
    return null
  }
}

export function clearSavedProject() {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.removeItem(PROJECT_STORAGE_KEY)
}

export function hasSavedProject() {
  return typeof window !== 'undefined' && Boolean(window.localStorage.getItem(PROJECT_STORAGE_KEY))
}

export function parseProjectJson(text) {
  try {
    return validateProjectData(JSON.parse(text))
  } catch {
    return null
  }
}

export function saveActiveLab(labInfo) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(ACTIVE_LAB_STORAGE_KEY, JSON.stringify(labInfo))
}

export function loadActiveLab() {
  if (typeof window === 'undefined') {
    return null
  }

  const savedLab = window.localStorage.getItem(ACTIVE_LAB_STORAGE_KEY)

  if (!savedLab) {
    return null
  }

  try {
    const labInfo = JSON.parse(savedLab)

    return labInfo && typeof labInfo.id === 'string' ? labInfo : null
  } catch {
    return null
  }
}

export function clearActiveLab() {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.removeItem(ACTIVE_LAB_STORAGE_KEY)
}
