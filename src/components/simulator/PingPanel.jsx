import { useEffect, useMemo, useState } from 'react'
import { simulatePing } from '../../logic/pingEngine.js'

const pingTypes = new Set(['pc', 'router'])

function PingPanel({ edges, history, nodes, onClearHistory, onPingResult, resetKey }) {
  const devices = useMemo(
    () => nodes.filter((node) => pingTypes.has(node.data.deviceType)),
    [nodes],
  )
  const [sourceId, setSourceId] = useState('')
  const [targetId, setTargetId] = useState('')

  useEffect(() => {
    setSourceId('')
    setTargetId('')
  }, [resetKey])

  const normalizedSourceId = devices.some((device) => device.id === sourceId) ? sourceId : ''
  const normalizedTargetId = devices.some((device) => device.id === targetId) ? targetId : ''
  const isSameDevice =
    Boolean(normalizedSourceId) &&
    Boolean(normalizedTargetId) &&
    normalizedSourceId === normalizedTargetId
  const canPing =
    devices.length >= 2 &&
    normalizedSourceId &&
    normalizedTargetId &&
    !isSameDevice
  const latestResult = history[0] ?? null
  const previousResults = history.slice(1, 5)

  const sendPing = () => {
    if (!canPing) {
      return
    }

    const result = simulatePing(normalizedSourceId, normalizedTargetId, nodes, edges)
    const sourceName = devices.find((device) => device.id === normalizedSourceId)?.data.name
    const targetName = devices.find((device) => device.id === normalizedTargetId)?.data.name

    onPingResult({
      id: `ping-${Date.now()}`,
      sourceName,
      targetName,
      ...result,
    })
  }

  if (devices.length === 0) {
    return (
      <aside className="sim-panel ping-panel">
        <h2>Ping testi</h2>
        <p>Ping testi uchun avval qurilmalar qo‘shing.</p>
      </aside>
    )
  }

  if (devices.length === 1) {
    return (
      <aside className="sim-panel ping-panel">
        <h2>Ping testi</h2>
        <p>Ping uchun kamida 2 ta qurilma kerak.</p>
      </aside>
    )
  }

  return (
    <aside className="sim-panel ping-panel">
      <h2>Ping testi</h2>

      <div className="ping-controls">
        <label className="form-field">
          <span>Manba qurilma</span>
          <select value={normalizedSourceId} onChange={(event) => setSourceId(event.target.value)}>
            <option value="">Tanlang</option>
            {devices.map((device) => (
              <option key={device.id} value={device.id}>
                {device.data.name}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span>Qabul qiluvchi</span>
          <select value={normalizedTargetId} onChange={(event) => setTargetId(event.target.value)}>
            <option value="">Tanlang</option>
            {devices.map((device) => (
              <option key={device.id} value={device.id}>
                {device.data.name}
              </option>
            ))}
          </select>
        </label>

        <button className="primary-button compact full-width-button" type="button" disabled={!canPing} onClick={sendPing}>
          Ping yuborish
        </button>
      </div>

      {isSameDevice && (
        <small className="field-error">Manba va qabul qiluvchi bir xil bo‘lmasligi kerak</small>
      )}

      <div className="latest-ping-result">
        <strong>Oxirgi natija</strong>
        {latestResult ? (
          <PingResultCard item={latestResult} featured />
        ) : (
          <p>Hali ping yuborilmagan.</p>
        )}
      </div>

      <details className="ping-history">
        <summary>Natijalar tarixi</summary>
        {previousResults.length > 0 ? (
          <ul>
            {previousResults.map((item) => (
              <PingResultCard item={item} key={item.id} />
            ))}
          </ul>
        ) : (
          <p>Oldingi natijalar yo‘q.</p>
        )}
        {history.length > 0 && (
          <button className="secondary-button clear-history-button" type="button" onClick={onClearHistory}>
            Tarixni tozalash
          </button>
        )}
      </details>
    </aside>
  )
}

function PingResultCard({ featured = false, item }) {
  const Tag = featured ? 'article' : 'li'

  return (
    <Tag className={`${item.success ? 'success' : 'fail'} ${featured ? 'featured' : ''}`}>
      <span>{item.success ? 'Muvaffaqiyatli' : 'Xatolik'}</span>
      <p>{item.message}</p>
      <small>
        {item.sourceName || '-'} → {item.targetName || '-'}
      </small>
    </Tag>
  )
}

export default PingPanel
