import { labs } from '../data/labs.js'
import { getLabResults } from '../utils/labResultStorage.js'
import { saveActiveLab, saveProjectToStorage } from '../utils/storageUtils.js'

function LabsPage({ onNavigate }) {
  const labResults = getLabResults()

  const startLab = (lab) => {
    saveProjectToStorage(
      lab.initialTopology.nodes,
      lab.initialTopology.edges,
      lab.initialTopology.deviceCounts,
    )
    saveActiveLab({
      id: lab.id,
      startedAt: new Date().toISOString(),
    })
    onNavigate('simulator')
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <span className="eyebrow">Amaliy topshiriqlar</span>
        <h1>Laboratoriyalar</h1>
        <p>
          Talaba tarmoq boshqaruvining asosiy jarayonlarini amaliy ssenariylar
          orqali bajaradi va avtomatik tekshiruvdan o‘tkazadi.
        </p>
      </div>

      <div className="lab-list">
        {labs.map((lab, index) => (
          <article className="lab-card detailed" key={lab.id}>
            <span className="lab-number">{index + 1}</span>
            <div>
              <div className="lab-card-heading">
                <h2>{lab.title}</h2>
                <div className="lab-badges">
                  <span>{lab.difficulty}</span>
                  <span className={labResults[lab.id]?.status === 'Bajarildi' ? 'completed' : ''}>
                    {labResults[lab.id]?.status === 'Bajarildi' ? 'Bajarilgan' : 'Boshlanmagan'}
                  </span>
                </div>
              </div>
              <p>{lab.description}</p>
              <strong>Maqsad</strong>
              <p>{lab.goal}</p>
              <button className="primary-button compact" type="button" onClick={() => startLab(lab)}>
                Boshlash
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default LabsPage
