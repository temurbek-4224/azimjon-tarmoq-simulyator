function ActiveLabPanel({ lab, result, onCheck, onFinish }) {
  if (!lab) {
    return null
  }

  return (
    <aside className="sim-panel active-lab-panel">
      <div>
        <span className="eyebrow">Faol laboratoriya</span>
        <h2>{lab.title}</h2>
        <p>{lab.description}</p>
      </div>

      <details className="lab-hints">
        <summary>Yordam</summary>
        <ul>
          {lab.hints.map((hint) => (
            <li key={hint}>{hint}</li>
          ))}
        </ul>
      </details>

      <div className="lab-actions">
        <button className="primary-button compact" type="button" onClick={onCheck}>
          Tekshirish
        </button>
        <button className="secondary-button" type="button" onClick={onFinish}>
          Laboratoriyani yakunlash
        </button>
      </div>

      {result && (
        <div className={result.success ? 'lab-result success' : 'lab-result fail'}>
          <strong>{result.status}</strong>
          <p>{result.message}</p>
        </div>
      )}
    </aside>
  )
}

export default ActiveLabPanel
