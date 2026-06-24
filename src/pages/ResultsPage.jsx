import { useMemo, useState } from 'react'
import { labs } from '../data/labs.js'
import { clearLabResults, getLabResults } from '../utils/labResultStorage.js'

function formatDateTime(value) {
  if (!value) {
    return '-'
  }

  return new Intl.DateTimeFormat('uz-Latn-UZ', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function ResultsPage() {
  const [results, setResults] = useState(() => getLabResults())

  const summary = useMemo(() => {
    const resultList = labs.map((lab) => results[lab.id]).filter(Boolean)
    const completed = resultList.filter((result) => result.status === 'Bajarildi')
    const notCompleted = labs.length - completed.length
    const lastCompleted = [...completed].sort(
      (a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime(),
    )[0]

    return {
      completedCount: completed.length,
      lastCompleted,
      notCompletedCount: notCompleted,
      progress: Math.round((completed.length / labs.length) * 100),
      total: labs.length,
    }
  }, [results])

  const resetResults = () => {
    const confirmed = window.confirm('Natijalarni tozalashni tasdiqlaysizmi?')

    if (!confirmed) {
      return
    }

    clearLabResults()
    setResults({})
  }

  return (
    <section className="page-section">
      <div className="page-heading results-heading">
        <div>
          <span className="eyebrow">O‘quv progressi</span>
          <h1>Natijalar</h1>
          <p>Laboratoriya tekshiruvlari va umumiy bajarilish holati shu yerda saqlanadi.</p>
        </div>
        <button className="danger-button reset-results-button" type="button" onClick={resetResults}>
          Natijalarni tozalash
        </button>
      </div>

      <div className="results-summary-grid">
        <SummaryCard label="Jami laboratoriyalar" value={summary.total} />
        <SummaryCard label="Bajarilgan" value={summary.completedCount} />
        <SummaryCard label="Bajarilmagan" value={summary.notCompletedCount} />
        <SummaryCard label="Progress" value={`${summary.progress}%`} />
      </div>

      <div className="results-meta">
        <div>
          <strong>Oxirgi bajarilgan laboratoriya</strong>
          <span>{summary.lastCompleted?.labTitle ?? 'Hali bajarilmagan'}</span>
        </div>
        <div>
          <strong>Oxirgi natija sana/vaqti</strong>
          <span>{formatDateTime(summary.lastCompleted?.dateTime)}</span>
        </div>
      </div>

      <div className="results-table-card">
        <h2>Laboratoriya natijalari</h2>
        <div className="table-scroll">
          <table className="results-table">
            <thead>
              <tr>
                <th>№</th>
                <th>Laboratoriya nomi</th>
                <th>Holat</th>
                <th>Oxirgi natija</th>
                <th>Sana/vaqt</th>
                <th>Feedback</th>
              </tr>
            </thead>
            <tbody>
              {labs.map((lab, index) => {
                const result = results[lab.id]
                const status = result?.status ?? 'Hali bajarilmagan'

                return (
                  <tr key={lab.id}>
                    <td>{index + 1}</td>
                    <td>{lab.title}</td>
                    <td>
                      <span className={status === 'Bajarildi' ? 'status-pill success' : 'status-pill'}>
                        {status}
                      </span>
                    </td>
                    <td>{result?.status ?? '-'}</td>
                    <td>{formatDateTime(result?.dateTime)}</td>
                    <td>{result?.feedback ?? '-'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

function SummaryCard({ label, value }) {
  return (
    <article className="result-summary-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  )
}

export default ResultsPage
