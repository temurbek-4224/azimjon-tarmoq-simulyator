import { addEdge } from '@xyflow/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import ActiveLabPanel from '../components/simulator/ActiveLabPanel.jsx'
import ConfigModal from '../components/simulator/ConfigModal.jsx'
import DevicePalette from '../components/simulator/DevicePalette.jsx'
import InfoPanel from '../components/simulator/InfoPanel.jsx'
import PingPanel from '../components/simulator/PingPanel.jsx'
import TopologyCanvas from '../components/simulator/TopologyCanvas.jsx'
import { deviceTypes } from '../data/deviceTypes.js'
import { getLabById } from '../data/labs.js'
import { checkLab } from '../logic/labChecker.js'
import {
  getConnectedDevices,
  validateConnection,
} from '../utils/connectionUtils.js'
import {
  buildCurrentDeviceConfig,
  createDefaultConfig,
} from '../utils/deviceConfigUtils.js'
import { openPrintableReport } from '../utils/reportUtils.js'
import { getLabResults, saveLabResult } from '../utils/labResultStorage.js'
import {
  clearActiveLab,
  clearSavedProject,
  createProjectSnapshot,
  hasSavedProject,
  loadActiveLab,
  loadProjectFromStorage,
  parseProjectJson,
  saveProjectToStorage,
} from '../utils/storageUtils.js'

const initialDeviceCounts = {
  pc: 0,
  switch: 0,
  router: 0,
}

const startPositions = {
  pc: { x: 160, y: 180 },
  switch: { x: 360, y: 260 },
  router: { x: 560, y: 180 },
}

function getNextPosition(type, count) {
  const base = startPositions[type]
  const offset = count * 34

  return {
    x: base.x + offset,
    y: base.y + offset,
  }
}

function SimulatorPage() {
  const [initialProject] = useState(() => loadProjectFromStorage())
  const [nodes, setNodes] = useState(() => initialProject?.nodes ?? [])
  const [edges, setEdges] = useState(() => initialProject?.edges ?? [])
  const [selectedNodeId, setSelectedNodeId] = useState(null)
  const [selectedEdgeId, setSelectedEdgeId] = useState(null)
  const [configNodeId, setConfigNodeId] = useState(null)
  const [deviceCounts, setDeviceCounts] = useState(
    () => initialProject?.deviceCounts ?? initialDeviceCounts,
  )
  const [projectStatus, setProjectStatus] = useState('')
  const [pingResetKey, setPingResetKey] = useState(0)
  const [pingHistory, setPingHistory] = useState([])
  const [activeLabInfo, setActiveLabInfo] = useState(() => loadActiveLab())
  const [labResult, setLabResult] = useState(null)
  const statusTimeoutRef = useRef(null)

  useEffect(() => {
    const isEmptyProject =
      nodes.length === 0 &&
      edges.length === 0 &&
      deviceCounts.pc === 0 &&
      deviceCounts.switch === 0 &&
      deviceCounts.router === 0

    if (isEmptyProject && !hasSavedProject()) {
      return
    }

    saveProjectToStorage(nodes, edges, deviceCounts)
  }, [deviceCounts, edges, nodes])

  useEffect(
    () => () => {
      if (statusTimeoutRef.current) {
        window.clearTimeout(statusTimeoutRef.current)
      }
    },
    [],
  )

  const showStatus = (message) => {
    setProjectStatus(message)

    if (statusTimeoutRef.current) {
      window.clearTimeout(statusTimeoutRef.current)
    }

    statusTimeoutRef.current = window.setTimeout(() => {
      setProjectStatus('')
    }, 2600)
  }

  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId],
  )

  const selectedEdge = useMemo(
    () => edges.find((edge) => edge.id === selectedEdgeId) ?? null,
    [edges, selectedEdgeId],
  )

  const connectedDevices = useMemo(() => {
    if (!selectedNode) {
      return []
    }

    return getConnectedDevices(selectedNode.id, nodes, edges)
  }, [edges, nodes, selectedNode])

  const selectedNodeConfig = useMemo(
    () => buildCurrentDeviceConfig(selectedNode, nodes, edges),
    [edges, nodes, selectedNode],
  )

  const configNode = useMemo(
    () => nodes.find((node) => node.id === configNodeId) ?? null,
    [configNodeId, nodes],
  )

  const configNodeConfig = useMemo(
    () => buildCurrentDeviceConfig(configNode, nodes, edges),
    [configNode, edges, nodes],
  )

  const selectedEdgeDetails = useMemo(() => {
    if (!selectedEdge) {
      return null
    }

    const sourceNode = nodes.find((node) => node.id === selectedEdge.source)
    const targetNode = nodes.find((node) => node.id === selectedEdge.target)

    return {
      sourceName: sourceNode?.data.name ?? 'Noma’lum qurilma',
      targetName: targetNode?.data.name ?? 'Noma’lum qurilma',
    }
  }, [nodes, selectedEdge])

  const activeLab = useMemo(
    () => (activeLabInfo ? getLabById(activeLabInfo.id) : null),
    [activeLabInfo],
  )

  const addDevice = (type) => {
    const device = deviceTypes[type]
    const nextNumber = deviceCounts[type] + 1
    const deviceName = `${device.namePrefix}${nextNumber}`
    const id = `${type}-${nextNumber}-${Date.now()}`

    const newNode = {
      id,
      type: 'device',
      position: getNextPosition(type, nextNumber),
      data: {
        name: deviceName,
        typeLabel: device.label,
        deviceType: device.type,
        icon: device.icon,
        config: createDefaultConfig(device.type),
      },
    }

    setNodes((currentNodes) => [...currentNodes, newNode])
    setDeviceCounts((currentCounts) => ({
      ...currentCounts,
      [type]: nextNumber,
    }))
    setSelectedNodeId(id)
    setSelectedEdgeId(null)
  }

  const connectDevices = (connection) => {
    const result = validateConnection(connection, nodes, edges)

    if (!result.valid) {
      window.alert(result.message)
      return
    }

    const sourceNode = nodes.find((node) => node.id === connection.source)
    const targetNode = nodes.find((node) => node.id === connection.target)
    const edgeId = `cable-${connection.source}-${connection.target}`

    setEdges((currentEdges) =>
      addEdge(
        {
          ...connection,
          id: edgeId,
          label: 'Kabel',
          type: 'smoothstep',
          data: {
            sourceName: sourceNode.data.name,
            targetName: targetNode.data.name,
          },
        },
        currentEdges,
      ),
    )
    setSelectedNodeId(null)
    setSelectedEdgeId(edgeId)
  }

  const selectNode = (nodeId) => {
    setSelectedNodeId(nodeId)
    if (nodeId) {
      setSelectedEdgeId(null)
    }
  }

  const selectEdge = (edgeId) => {
    setSelectedEdgeId(edgeId)
    if (edgeId) {
      setSelectedNodeId(null)
    }
  }

  const deleteSelectedDevice = () => {
    if (!selectedNodeId) {
      return
    }

    setNodes((currentNodes) => currentNodes.filter((node) => node.id !== selectedNodeId))
    setEdges((currentEdges) =>
      currentEdges.filter(
        (edge) => edge.source !== selectedNodeId && edge.target !== selectedNodeId,
      ),
    )
    setSelectedNodeId(null)
    setConfigNodeId((currentId) => (currentId === selectedNodeId ? null : currentId))
  }

  const deleteSelectedCable = () => {
    if (!selectedEdgeId) {
      return
    }

    setEdges((currentEdges) => currentEdges.filter((edge) => edge.id !== selectedEdgeId))
    setSelectedEdgeId(null)
  }

  const clearTopology = () => {
    if (nodes.length === 0 && edges.length === 0 && !hasSavedProject()) {
      return
    }

    const confirmed = window.confirm(
      'Haqiqatan ham maydonni tozalamoqchimisiz? Saqlangan loyiha ham o‘chadi.',
    )

    if (confirmed) {
      setNodes([])
      setEdges([])
      setSelectedNodeId(null)
      setSelectedEdgeId(null)
      setConfigNodeId(null)
      setDeviceCounts(initialDeviceCounts)
      setPingResetKey((current) => current + 1)
      setPingHistory([])
      setActiveLabInfo(null)
      setLabResult(null)
      clearActiveLab()
      clearSavedProject()
    }
  }

  const applyProject = (project) => {
    setNodes(project.nodes)
    setEdges(project.edges)
    setDeviceCounts(project.deviceCounts)
    setSelectedNodeId(null)
    setSelectedEdgeId(null)
    setConfigNodeId(null)
    setPingResetKey((current) => current + 1)
    setPingHistory([])
    setLabResult(null)
  }

  const addPingResult = (result) => {
    setPingHistory((current) => [result, ...current].slice(0, 5))
  }

  const clearPingHistory = () => {
    setPingHistory([])
  }

  const saveProject = () => {
    saveProjectToStorage(nodes, edges, deviceCounts)
    showStatus('Loyiha saqlandi')
  }

  const loadProject = () => {
    const project = loadProjectFromStorage()

    if (!project) {
      showStatus('Saqlangan loyiha topilmadi')
      return
    }

    applyProject(project)
    showStatus('Loyiha yuklandi')
  }

  const exportJson = () => {
    const snapshot = createProjectSnapshot(nodes, edges, deviceCounts)
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'tarmoq-topologiyasi.json'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    showStatus('JSON eksport qilindi')
  }

  const importJson = (file) => {
    const reader = new FileReader()

    reader.onload = () => {
      const project = parseProjectJson(String(reader.result ?? ''))

      if (!project) {
        showStatus('Xatolik: JSON fayl noto‘g‘ri')
        return
      }

      applyProject(project)
      saveProjectToStorage(project.nodes, project.edges, project.deviceCounts)
      showStatus('JSON import qilindi')
    }

    reader.onerror = () => {
      showStatus('JSON fayl noto‘g‘ri yoki loyiha formatiga mos emas')
    }

    reader.readAsText(file)
  }

  const exportPdfReport = () => {
    const opened = openPrintableReport({
      edges,
      labResults: getLabResults(),
      nodes,
      pingHistory,
    })

    showStatus(opened ? 'PDF hisobot tayyorlandi' : 'Xatolik: PDF oynasini ochib bo‘lmadi')
  }

  const checkActiveLab = () => {
    if (!activeLab) {
      return
    }

    const result = checkLab(activeLab, nodes, edges)
    const savedResult = saveLabResult({
      feedback: result.message,
      labId: activeLab.id,
      labTitle: activeLab.title,
      status: result.status,
    })

    setLabResult({
      ...result,
      savedAt: savedResult.dateTime,
    })
  }

  const finishActiveLab = () => {
    clearActiveLab()
    setActiveLabInfo(null)
    setLabResult(null)
    showStatus('Laboratoriya yakunlandi')
  }

  const saveDeviceConfig = (nextConfig) => {
    if (!configNodeId) {
      return
    }

    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === configNodeId
          ? {
              ...node,
              data: {
                ...node.data,
                config: nextConfig,
              },
            }
          : node,
      ),
    )
    setConfigNodeId(null)
  }

  return (
    <section className="page-section simulator-page">
      <div className="page-heading">
        <span className="eyebrow">Ish maydoni</span>
        <h1>Simulyator</h1>
        <p>
          Qurilmalarni maydonga qo‘shing, ularni joylashtiring va qurilma
          chetidagi nuqtalar orqali kabel bilan ulang.
        </p>
      </div>

      <div className="simulator-layout">
        <DevicePalette
          deviceCounts={deviceCounts}
          statusMessage={projectStatus}
          onAddDevice={addDevice}
          onClearTopology={clearTopology}
          onExportJson={exportJson}
          onExportPdf={exportPdfReport}
          onImportJson={importJson}
          onLoadProject={loadProject}
          onSaveProject={saveProject}
        />
        <TopologyCanvas
          edges={edges}
          nodes={nodes}
          onConnectDevices={connectDevices}
          onEdgesChange={setEdges}
          onNodesChange={setNodes}
          onSelectEdge={selectEdge}
          onSelectNode={selectNode}
        />
        <div className="right-panel-stack">
          <ActiveLabPanel
            lab={activeLab}
            result={labResult}
            onCheck={checkActiveLab}
            onFinish={finishActiveLab}
          />
          <InfoPanel
            connectedDevices={connectedDevices}
            deviceConfig={selectedNodeConfig}
            selectedEdgeDetails={selectedEdgeDetails}
            selectedNode={selectedNode}
            onDeleteSelectedEdge={deleteSelectedCable}
            onDeleteSelectedNode={deleteSelectedDevice}
            onOpenConfig={() => setConfigNodeId(selectedNode?.id ?? null)}
          />
          <PingPanel
            edges={edges}
            history={pingHistory}
            nodes={nodes}
            resetKey={pingResetKey}
            onClearHistory={clearPingHistory}
            onPingResult={addPingResult}
          />
        </div>
      </div>

      {configNode && configNodeConfig && (
        <ConfigModal
          config={configNodeConfig}
          node={configNode}
          onClose={() => setConfigNodeId(null)}
          onSave={saveDeviceConfig}
        />
      )}
    </section>
  )
}

export default SimulatorPage
