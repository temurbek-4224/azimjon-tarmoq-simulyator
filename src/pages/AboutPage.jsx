function AboutPage() {
  return (
    <section className="page-section">
      <div className="page-heading">
        <span className="eyebrow">Diploma ishi</span>
        <h1>Loyiha haqida</h1>
        <p>Interaktiv simulyator kompyuter tarmoqlarini boshqarish mavzusini ko‘rgazmali o‘rgatadi.</p>
      </div>

      <div className="about-grid">
        <article className="info-card wide">
          <h2>Loyiha maqsadi</h2>
          <p>
            Talabalarga tarmoq qurilmalarini mantiqiy ulash, IP manzil berish,
            gateway va route sozlash, hamda aloqa holatini tekshirish jarayonlarini
            tushunarli va interaktiv shaklda o‘rgatish.
          </p>
        </article>

        <article className="info-card">
          <h2>Ishlatilgan texnologiyalar</h2>
          <ul className="plain-list">
            <li>React</li>
            <li>Vite</li>
            <li>JavaScript</li>
            <li>CSS</li>
            <li>LocalStorage</li>
          </ul>
        </article>

        <article className="info-card">
          <h2>Cheklovlar</h2>
          <p>
            Bu dastur real paket darajasidagi tarmoq emulyatori emas. U mantiqiy
            o‘quv simulyatsiyasi bo‘lib, konfiguratsiya natijalarini ta’limiy model
            asosida ko‘rsatadi.
          </p>
        </article>

        <article className="info-card developer-card">
          <h2>Dasturchi haqida</h2>
          <dl>
            <div>
              <dt>Dasturchi</dt>
              <dd>Iminjonov Azimjon</dd>
            </div>
            <div>
              <dt>Murojaat uchun</dt>
              <dd>Telegram</dd>
            </div>
          </dl>
          <a
            className="contact-button"
            href="https://t.me/AZIMJON7878"
            target="_blank"
            rel="noopener noreferrer"
          >
            Telegram orqali bog‘lanish
          </a>
        </article>
      </div>
    </section>
  )
}

export default AboutPage
