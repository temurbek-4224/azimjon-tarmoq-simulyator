import {
  Background,
  Controls,
  ReactFlow,
  applyEdgeChanges,
  applyNodeChanges,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import DeviceNode from './DeviceNode.jsx'

const nodeTypes = {
  device: DeviceNode,
}

const canvasExtent = [
  [0, 0],
  [1400, 900],
]

const defaultEdgeOptions = {
  type: 'smoothstep',
  label: 'Kabel',
  style: {
    stroke: '#334155',
    strokeWidth: 3,
  },
  labelStyle: {
    fill: '#0f172a',
    fontWeight: 800,
  },
  labelBgStyle: {
    fill: '#ffffff',
    fillOpacity: 0.9,
  },
}

function TopologyCanvas({
  edges,
  nodes,
  onConnectDevices,
  onEdgesChange,
  onNodesChange,
  onSelectEdge,
  onSelectNode,
}) {
  const handleNodesChange = (changes) => {
    const removedNodeIds = changes
      .filter((change) => change.type === 'remove')
      .map((change) => change.id)

    onNodesChange((currentNodes) => applyNodeChanges(changes, currentNodes))

    if (removedNodeIds.length > 0) {
      onEdgesChange((currentEdges) =>
        currentEdges.filter(
          (edge) => !removedNodeIds.includes(edge.source) && !removedNodeIds.includes(edge.target),
        ),
      )
    }
  }

  const handleEdgesChange = (changes) => {
    onEdgesChange((currentEdges) => applyEdgeChanges(changes, currentEdges))
  }

  return (
    <div className="workspace topology-workspace">
      {nodes.length === 0 && (
        <div className="canvas-empty-state">
          <strong>Ish maydoni bo‘sh</strong>
          <span>Chap paneldan qurilma qo‘shing va topologiyani yig‘ishni boshlang.</span>
        </div>
      )}

      <div className="canvas-hint">
        Kabel ulash uchun qurilma chetidagi nuqtadan boshqa qurilmaga torting.
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        onConnect={onConnectDevices}
        onEdgesChange={handleEdgesChange}
        onNodesChange={handleNodesChange}
        onEdgeClick={(_, edge) => onSelectEdge(edge.id)}
        onNodeClick={(_, node) => onSelectNode(node.id)}
        onPaneClick={() => {
          onSelectNode(null)
          onSelectEdge(null)
        }}
        onSelectionChange={({ edges: selectedEdges, nodes: selectedNodes }) => {
          onSelectNode(selectedNodes[0]?.id ?? null)
          onSelectEdge(selectedEdges[0]?.id ?? null)
        }}
        deleteKeyCode={['Backspace', 'Delete']}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        nodeExtent={canvasExtent}
        translateExtent={canvasExtent}
        minZoom={0.45}
        maxZoom={1.7}
      >
        <Background color="#94a3b8" gap={24} size={1.2} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  )
}

export default TopologyCanvas
