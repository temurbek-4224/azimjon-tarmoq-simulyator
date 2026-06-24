import { useState } from 'react'
import { validateOptionalIpv4 } from '../../utils/ipUtils.js'

function ConfigModal({ config, node, onClose, onSave }) {
  const [draftConfig, setDraftConfig] = useState(config)
  const [routeDraft, setRouteDraft] = useState({
    destination: '',
    subnetMask: '',
    nextHop: '',
  })
  const [errors, setErrors] = useState({})
  const deviceType = node.data.deviceType

  const updatePcField = (field, value) => {
    setDraftConfig((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const updateInterfaceField = (edgeId, field, value) => {
    setDraftConfig((current) => ({
      ...current,
      interfaces: current.interfaces.map((item) =>
        item.edgeId === edgeId ? { ...item, [field]: value } : item,
      ),
    }))
  }

  const addRoute = () => {
    const routeErrors = {
      routeDestination: validateOptionalIpv4(
        routeDraft.destination,
        'Destination network noto‘g‘ri formatda',
      ),
      routeSubnetMask: validateOptionalIpv4(
        routeDraft.subnetMask,
        'Subnet mask noto‘g‘ri formatda',
      ),
      routeNextHop: validateOptionalIpv4(routeDraft.nextHop, 'Next hop noto‘g‘ri formatda'),
    }

    if (Object.values(routeErrors).some(Boolean)) {
      setErrors(routeErrors)
      return
    }

    if (!routeDraft.destination && !routeDraft.subnetMask && !routeDraft.nextHop) {
      setErrors({ route: 'Route qo‘shish uchun kamida bitta maydonni kiriting.' })
      return
    }

    setDraftConfig((current) => ({
      ...current,
      staticRoutes: [
        ...current.staticRoutes,
        {
          id: `route-${Date.now()}`,
          ...routeDraft,
        },
      ],
    }))
    setRouteDraft({ destination: '', subnetMask: '', nextHop: '' })
    setErrors({})
  }

  const deleteRoute = (routeId) => {
    setDraftConfig((current) => ({
      ...current,
      staticRoutes: current.staticRoutes.filter((route) => route.id !== routeId),
    }))
  }

  const validateBeforeSave = () => {
    if (deviceType === 'pc') {
      const pcErrors = {
        ip: validateOptionalIpv4(draftConfig.ip, 'IP manzil noto‘g‘ri formatda'),
        subnetMask: validateOptionalIpv4(
          draftConfig.subnetMask,
          'Subnet mask noto‘g‘ri formatda',
        ),
        gateway: validateOptionalIpv4(draftConfig.gateway, 'Gateway noto‘g‘ri formatda'),
      }

      setErrors(pcErrors)
      return !Object.values(pcErrors).some(Boolean)
    }

    if (deviceType === 'router') {
      const routerErrors = {}

      draftConfig.interfaces.forEach((item) => {
        const ipError = validateOptionalIpv4(item.ip, 'IP manzil noto‘g‘ri formatda')
        const maskError = validateOptionalIpv4(
          item.subnetMask,
          'Subnet mask noto‘g‘ri formatda',
        )

        if (ipError) {
          routerErrors[`${item.edgeId}-ip`] = ipError
        }

        if (maskError) {
          routerErrors[`${item.edgeId}-subnetMask`] = maskError
        }
      })

      draftConfig.staticRoutes.forEach((route) => {
        const destinationError = validateOptionalIpv4(
          route.destination,
          'Destination network noto‘g‘ri formatda',
        )
        const maskError = validateOptionalIpv4(route.subnetMask, 'Subnet mask noto‘g‘ri formatda')
        const nextHopError = validateOptionalIpv4(route.nextHop, 'Next hop noto‘g‘ri formatda')

        if (destinationError) {
          routerErrors[`${route.id}-destination`] = destinationError
        }

        if (maskError) {
          routerErrors[`${route.id}-subnetMask`] = maskError
        }

        if (nextHopError) {
          routerErrors[`${route.id}-nextHop`] = nextHopError
        }
      })

      setErrors(routerErrors)
      return !Object.values(routerErrors).some(Boolean)
    }

    return true
  }

  const saveConfig = () => {
    if (!validateBeforeSave()) {
      return
    }

    if (
      deviceType === 'pc' &&
      (!draftConfig.ip || !draftConfig.subnetMask || !draftConfig.gateway)
    ) {
      window.alert('PC sozlamalari to‘liq emas. Bo‘sh maydonlar keyin to‘ldirilishi mumkin.')
    }

    onSave(draftConfig)
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="config-modal" role="dialog" aria-modal="true" aria-labelledby="config-title">
        <header className="modal-header">
          <div>
            <span className="eyebrow">Qurilma sozlamalari</span>
            <h2 id="config-title">{node.data.name} sozlamalari</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Yopish">
            ×
          </button>
        </header>

        <div className="modal-body">
          {deviceType === 'pc' && (
            <PcConfigForm config={draftConfig} errors={errors} onChange={updatePcField} />
          )}

          {deviceType === 'router' && (
            <RouterConfigForm
              config={draftConfig}
              errors={errors}
              routeDraft={routeDraft}
              onAddRoute={addRoute}
              onDeleteRoute={deleteRoute}
              onInterfaceChange={updateInterfaceField}
              onRouteDraftChange={setRouteDraft}
            />
          )}

          {deviceType === 'switch' && <SwitchConfigView config={draftConfig} />}
        </div>

        <footer className="modal-actions">
          <button className="secondary-button" type="button" onClick={onClose}>
            Bekor qilish
          </button>
          <button className="primary-button compact" type="button" onClick={saveConfig}>
            Saqlash
          </button>
        </footer>
      </section>
    </div>
  )
}

function Field({ error, label, onChange, placeholder, value }) {
  return (
    <label className="form-field">
      <span>{label}</span>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && <small className="field-error">{error}</small>}
    </label>
  )
}

function PcConfigForm({ config, errors, onChange }) {
  return (
    <div className="config-section">
      <h3>PC konfiguratsiyasi</h3>
      <div className="form-grid">
        <Field
          label="IP manzil"
          value={config.ip}
          placeholder="192.168.1.10"
          error={errors.ip}
          onChange={(value) => onChange('ip', value)}
        />
        <Field
          label="Subnet mask"
          value={config.subnetMask}
          placeholder="255.255.255.0"
          error={errors.subnetMask}
          onChange={(value) => onChange('subnetMask', value)}
        />
        <Field
          label="Gateway"
          value={config.gateway}
          placeholder="192.168.1.1"
          error={errors.gateway}
          onChange={(value) => onChange('gateway', value)}
        />
      </div>
    </div>
  )
}

function RouterConfigForm({
  config,
  errors,
  routeDraft,
  onAddRoute,
  onDeleteRoute,
  onInterfaceChange,
  onRouteDraftChange,
}) {
  return (
    <div className="config-stack">
      <section className="config-section">
        <h3>Interfeyslar</h3>
        {config.interfaces.length > 0 ? (
          <div className="interface-list">
            {config.interfaces.map((item) => (
              <article className="interface-card" key={item.edgeId}>
                <div className="interface-title">
                  <strong>{item.name}</strong>
                  <span>→ {item.connectedTo}</span>
                </div>
                <div className="form-grid two">
                  <Field
                    label="IP manzil"
                    value={item.ip}
                    placeholder="10.0.0.1"
                    error={errors[`${item.edgeId}-ip`]}
                    onChange={(value) => onInterfaceChange(item.edgeId, 'ip', value)}
                  />
                  <Field
                    label="Subnet mask"
                    value={item.subnetMask}
                    placeholder="255.255.255.252"
                    error={errors[`${item.edgeId}-subnetMask`]}
                    onChange={(value) => onInterfaceChange(item.edgeId, 'subnetMask', value)}
                  />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="muted-text">Router hali hech qaysi qurilmaga ulanmagan.</p>
        )}
      </section>

      <section className="config-section">
        <h3>Static route</h3>
        <div className="route-input-row">
          <Field
            label="Destination network"
            value={routeDraft.destination}
            placeholder="192.168.2.0"
            error={errors.routeDestination}
            onChange={(value) => onRouteDraftChange((current) => ({ ...current, destination: value }))}
          />
          <Field
            label="Subnet mask"
            value={routeDraft.subnetMask}
            placeholder="255.255.255.0"
            error={errors.routeSubnetMask}
            onChange={(value) => onRouteDraftChange((current) => ({ ...current, subnetMask: value }))}
          />
          <Field
            label="Next hop"
            value={routeDraft.nextHop}
            placeholder="10.0.0.2"
            error={errors.routeNextHop}
            onChange={(value) => onRouteDraftChange((current) => ({ ...current, nextHop: value }))}
          />
          <button className="secondary-button add-route-button" type="button" onClick={onAddRoute}>
            Route qo‘shish
          </button>
        </div>
        {errors.route && <small className="field-error">{errors.route}</small>}

        {config.staticRoutes.length > 0 ? (
          <div className="route-list">
            {config.staticRoutes.map((route) => (
              <article className="route-card" key={route.id}>
                <div>
                  <strong>{route.destination || 'Destination kiritilmagan'}</strong>
                  <span>{route.subnetMask || 'Subnet mask kiritilmagan'}</span>
                  <span>Next hop: {route.nextHop || 'kiritilmagan'}</span>
                </div>
                <button type="button" onClick={() => onDeleteRoute(route.id)}>
                  O‘chirish
                </button>
              </article>
            ))}
          </div>
        ) : (
          <p className="muted-text">Static route hali qo‘shilmagan.</p>
        )}
      </section>
    </div>
  )
}

function SwitchConfigView({ config }) {
  return (
    <div className="config-stack">
      <section className="config-section">
        <h3>Portlar</h3>
        {config.ports.length > 0 ? (
          <ul className="port-list">
            {config.ports.map((port) => (
              <li key={port.edgeId}>
                <strong>{port.name}</strong>
                <span>→ {port.connectedTo}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted-text">Switch hali hech qaysi qurilmaga ulanmagan.</p>
        )}
      </section>

      <section className="config-section">
        <h3>MAC jadval</h3>
        <p className="muted-text">MAC jadval keyingi bosqichda avtomatik shakllanadi</p>
      </section>
    </div>
  )
}

export default ConfigModal
