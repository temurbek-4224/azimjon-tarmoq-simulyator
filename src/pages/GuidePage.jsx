import { guideSteps } from '../data/content.js'

function GuidePage() {
  return (
    <section className="page-section">
      <div className="page-heading">
        <span className="eyebrow">Foydalanish tartibi</span>
        <h1>Qo‘llanma</h1>
        <p>Kelgusi simulyator funksiyalari talabaga quyidagi ketma-ketlikda ishlash imkonini beradi.</p>
      </div>

      <div className="steps">
        {guideSteps.map((step, index) => (
          <article className="step-card" key={step}>
            <span>{index + 1}</span>
            <p>{step}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default GuidePage
