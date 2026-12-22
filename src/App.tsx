import { useEffect, useState } from 'react'
import { CatalogHome } from './components/CatalogHome'
import { Navbar } from './components/Navbar'
import { SiteDetailView } from './components/SiteDetailView'
import { getSiteBySlug } from './data/registry'

interface RouteState {
  page: 'home' | 'site'
  slug?: string
  datasetId?: string
}

function parseHash(): RouteState {
  const hash = window.location.hash.replace(/^#\/?/, '')
  if (!hash) return { page: 'home' }
  const parts = hash.split('/').filter(Boolean)
  if (parts[0] === 'site' && parts[1]) {
    return {
      page: 'site',
      slug: decodeURIComponent(parts[1]),
      datasetId: parts[2] ? decodeURIComponent(parts[2]) : undefined,
    }
  }
  return { page: 'home' }
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseHash())
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = window.localStorage.getItem('sample-atlas-theme')
    return saved === 'light' ? 'light' : 'dark'
  })

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    window.localStorage.setItem('sample-atlas-theme', theme)
  }, [theme])

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash())
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const goHome = () => {
    window.location.hash = '#/'
    setRoute({ page: 'home' })
  }

  const selectSite = (slug: string, datasetId?: string) => {
    const nextHash = datasetId
      ? `#/site/${encodeURIComponent(slug)}/${encodeURIComponent(datasetId)}`
      : `#/site/${encodeURIComponent(slug)}`
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash
    }
    setRoute({ page: 'site', slug, datasetId })
  }

  const activeSite = route.page === 'site' && route.slug ? getSiteBySlug(route.slug) : undefined

  return (
    <div className="min-h-screen bg-[#fafaf9] text-zinc-900 transition-colors dark:bg-[#0c0c0e] dark:text-zinc-100">
      <Navbar
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onGoHome={goHome}
        activeSiteName={activeSite?.name}
      />

      {activeSite ? (
        <SiteDetailView
          site={activeSite}
          initialDatasetId={route.datasetId}
          onBackHome={goHome}
          onSelectSite={selectSite}
        />
      ) : (
        <CatalogHome onSelectSite={selectSite} />
      )}
    </div>
  )
}
