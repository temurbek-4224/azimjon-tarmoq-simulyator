import { navigationItems } from '../data/navigation.js'

function Layout({ activePage, children, onNavigate }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <button
          className="brand"
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="Bosh sahifaga qaytish"
        >
          <span className="brand-mark">KT</span>
          <span>
            <strong>Tarmoq Simulyatori</strong>
            <small>Interaktiv o‘quv muhiti</small>
          </span>
        </button>

        <nav className="nav" aria-label="Asosiy bo‘limlar">
          {navigationItems.map((item) => (
            <button
              className={item.id === activePage ? 'nav-link active' : 'nav-link'}
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="main-content">{children}</main>
    </div>
  )
}

export default Layout
