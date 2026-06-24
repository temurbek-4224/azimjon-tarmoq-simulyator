function HomePage({ onNavigate }) {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <span className="eyebrow">Universitet diploma loyihasi</span>
        <h1>Kompyuter tarmoqlarini boshqarishni o‘rgatuvchi interaktiv simulyator</h1>
        <p>
          Ushbu offline web ilova talabalar uchun IP sozlash, qurilmalarni ulash,
          marshrutlash va ping tekshiruvlarini bosqichma-bosqich o‘rganishga
          mo‘ljallangan.
        </p>
        <button className="primary-button" type="button" onClick={() => onNavigate('simulator')}>
          Simulyatorni boshlash
        </button>
      </div>

      <div className="hero-panel" aria-label="Simulyator imkoniyatlari">
        <div className="network-preview">
          <span className="device-node pc">PC</span>
          <span className="connection-line line-one" />
          <span className="device-node switch">SW</span>
          <span className="connection-line line-two" />
          <span className="device-node router">RT</span>
        </div>
        <div className="metric-grid">
          <div>
            <strong>6</strong>
            <span>bo‘lim</span>
          </div>
          <div>
            <strong>5</strong>
            <span>lab topshiriq</span>
          </div>
          <div>
            <strong>100%</strong>
            <span>offline</span>
          </div>
        </div>
        <div className="feature-card-grid">
          <article>
            <strong>Topologiya yaratish</strong>
            <span>PC, Switch va Router qurilmalarini kabel bilan ulang.</span>
          </article>
          <article>
            <strong>Ping diagnostika</strong>
            <span>IP sozlamalar asosida mantiqiy aloqa holatini tekshiring.</span>
          </article>
          <article>
            <strong>Laboratoriya baholash</strong>
            <span>5 ta amaliy topshiriq avtomatik tekshiruv bilan baholanadi.</span>
          </article>
          <article>
            <strong>Offline ishlash</strong>
            <span>Loyiha, natija va hisobotlar brauzerda lokal saqlanadi.</span>
          </article>
        </div>
      </div>
    </section>
  )
}

export default HomePage
