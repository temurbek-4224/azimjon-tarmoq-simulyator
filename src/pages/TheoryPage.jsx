import { theoryCards } from '../data/content.js'

function TheoryPage() {
  return (
    <section className="page-section">
      <div className="page-heading">
        <span className="eyebrow">Qisqa nazariy ma’lumot</span>
        <h1>Nazariya</h1>
        <p>Simulyatorda uchraydigan asosiy tarmoq tushunchalari.</p>
      </div>

      <div className="theory-grid">
        {theoryCards.map((card) => (
          <article className="info-card" key={card.title}>
            <span className="card-icon">{card.icon}</span>
            <h2>{card.title}</h2>
            <p>{card.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default TheoryPage
