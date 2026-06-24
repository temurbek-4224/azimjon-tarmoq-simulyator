import { Handle, Position } from '@xyflow/react'

function DeviceNode({ data, selected }) {
  return (
    <div className={selected ? 'device-flow-node selected' : 'device-flow-node'}>
      <Handle className="node-handle top-handle" type="target" position={Position.Top} />
      <Handle className="node-handle left-handle" type="target" position={Position.Left} />
      <div className={`node-icon ${data.deviceType}`}>{data.icon}</div>
      <div className="node-text">
        <strong>{data.name}</strong>
        <span>{data.typeLabel}</span>
      </div>
      <Handle className="node-handle right-handle" type="source" position={Position.Right} />
      <Handle className="node-handle bottom-handle" type="source" position={Position.Bottom} />
    </div>
  )
}

export default DeviceNode
