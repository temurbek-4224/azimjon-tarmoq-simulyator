import { useMemo, useState } from 'react'
import Layout from './components/Layout.jsx'
import AboutPage from './pages/AboutPage.jsx'
import GuidePage from './pages/GuidePage.jsx'
import HomePage from './pages/HomePage.jsx'
import LabsPage from './pages/LabsPage.jsx'
import ResultsPage from './pages/ResultsPage.jsx'
import SimulatorPage from './pages/SimulatorPage.jsx'
import TheoryPage from './pages/TheoryPage.jsx'
import './App.css'

const pages = {
  home: HomePage,
  simulator: SimulatorPage,
  labs: LabsPage,
  results: ResultsPage,
  theory: TheoryPage,
  guide: GuidePage,
  about: AboutPage,
}

function App() {
  const [activePage, setActivePage] = useState('home')
  const ActivePage = useMemo(() => pages[activePage] ?? HomePage, [activePage])

  const navigate = (pageId) => {
    setActivePage(pageId)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <Layout activePage={activePage} onNavigate={navigate}>
      <ActivePage onNavigate={navigate} />
    </Layout>
  )
}

export default App
