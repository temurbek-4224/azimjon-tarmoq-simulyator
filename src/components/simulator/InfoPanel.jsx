function InfoPanel({
  connectedDevices,
  deviceConfig,
  selectedEdgeDetails,
  selectedNode,
  onDeleteSelectedEdge,
  onDeleteSelectedNode,
  onOpenConfig,
}) {
  if (selectedEdgeDetails) {
    return (
      <aside className="sim-panel info-panel">
        <h2>Kabel tanlandi</h2>
        <p>Tanlangan kabel ikki qurilma orasidagi mantiqiy ulanishni bildiradi.</p>

        <dl>
          <div>
            <dt>Manba</dt>
            <dd>{selectedEdgeDetails.sourceName}</dd>
          </div>
          <div>
            <dt>Qabul qiluvchi</dt>
            <dd>{selectedEdgeDetails.targetName}</dd>
          </div>
          <div>
            <dt>Turi</dt>
            <dd>Kabel</dd>
          </div>
        </dl>

        <button className="danger-button" type="button" onClick={onDeleteSelectedEdge}>
          Kabelni o‘chirish
        </button>
      </aside>
    )
  }

  if (!selectedNode) {
    return (
      <aside className="sim-panel info-panel">
        <h2>Ma’lumot</h2>
        <p>
          Qurilma qo‘shing va uni tanlang. Bu panelda tanlangan qurilma yoki
          kabel haqida ma’lumot ko‘rinadi.
        </p>
        <div className="instruction-box">
          <strong>Maslahat</strong>
          <span>Avval qurilmalarni ulang, keyin IP va route sozlamalarini kiriting.</span>
        </div>
      </aside>
    )
  }

  const deviceType = selectedNode.data.deviceType

  return (
    <aside className="sim-panel info-panel">
      <h2>Tanlangan qurilma</h2>
      <dl>
        <div>
          <dt>Nomi</dt>
          <dd>{selectedNode.data.name}</dd>
        </div>
        <div>
          <dt>Turi</dt>
          <dd>{selectedNode.data.typeLabel}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>Tanlandi</dd>
        </div>
        <div>
          <dt>Ulanishlar</dt>
          <dd>{connectedDevices.length}</dd>
        </div>
      </dl>

      <ConfigSummary config={deviceConfig} deviceType={deviceType} />

      <div className="connected-list">
        <strong>Ulangan qurilmalar</strong>
        {connectedDevices.length > 0 ? (
          <ul>
            {connectedDevices.map((device) => (
              <li key={device.id}>
                {device.data.name} <span>{device.data.typeLabel}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>Hali kabel ulanmagan.</p>
        )}
      </div>

      <button className="secondary-button full-width-button" type="button" onClick={onOpenConfig}>
        Sozlash
      </button>
      <button className="danger-button" type="button" onClick={onDeleteSelectedNode}>
        Tanlangan qurilmani o‘chirish
      </button>
    </aside>
  )
}

function ConfigSummary({ config, deviceType }) {
  if (!config) {
    return null
  }

  if (deviceType === 'pc') {
    return (
      <div className="config-summary">
        <strong>IP sozlamalar</strong>
        <dl>
          <div>
            <dt>IP</dt>
            <dd>{config.ip || 'Kiritilmagan'}</dd>
          </div>
          <div>
            <dt>Subnet mask</dt>
            <dd>{config.subnetMask || 'Kiritilmagan'}</dd>
          </div>
          <div>
            <dt>Gateway</dt>
            <dd>{config.gateway || 'Kiritilmagan'}</dd>
          </div>
        </dl>
      </div>
    )
  }

  if (deviceType === 'router') {
    const configuredInterfaces = config.interfaces.filter(
      (item) => item.ip && item.subnetMask,
    ).length

    return (
      <div className="config-summary">
        <strong>Router sozlamalari</strong>
        <dl>
          <div>
            <dt>Interfeyslar</dt>
            <dd>{configuredInterfaces}/{config.interfaces.length}</dd>
          </div>
          <div>
            <dt>Static route</dt>
            <dd>{config.staticRoutes.length}</dd>
          </div>
        </dl>
      </div>
    )
  }

  return (
    <div className="config-summary">
      <strong>Switch sozlamalari</strong>
      <dl>
        <div>
          <dt>Portlar</dt>
          <dd>{config.ports.length}</dd>
        </div>
        <div>
          <dt>MAC jadval</dt>
          <dd>Keyingi bosqichda</dd>
        </div>
      </dl>
    </div>
  )
}

export default InfoPanel
