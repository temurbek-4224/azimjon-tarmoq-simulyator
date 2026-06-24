import { deviceTypeList } from '../../data/deviceTypes.js'
import ProjectControls from './ProjectControls.jsx'

function DevicePalette({
  deviceCounts,
  onAddDevice,
  onClearTopology,
  onExportJson,
  onExportPdf,
  onImportJson,
  onLoadProject,
  onSaveProject,
  statusMessage,
}) {
  return (
    <aside className="sim-panel device-panel">
      <div className="panel-heading">
        <h2>Qurilmalar</h2>
        <p>Qurilmani maydonga qo‘shish uchun tugmani bosing.</p>
      </div>

      <div className="palette-list">
        {deviceTypeList.map((device) => (
          <button
            className="palette-button"
            key={device.type}
            type="button"
            onClick={() => onAddDevice(device.type)}
          >
            <span className={`palette-icon ${device.type}`}>{device.icon}</span>
            <span>
              <strong>{device.label}</strong>
              <small>Keyingi: {device.namePrefix}{deviceCounts[device.type] + 1}</small>
            </span>
          </button>
        ))}
      </div>

      <ProjectControls
        statusMessage={statusMessage}
        onExportJson={onExportJson}
        onExportPdf={onExportPdf}
        onImportJson={onImportJson}
        onLoadProject={onLoadProject}
        onSaveProject={onSaveProject}
      />

      <button className="secondary-button clear-button" type="button" onClick={onClearTopology}>
        Maydonni tozalash
      </button>
    </aside>
  )
}

export default DevicePalette
