import { Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuthStore } from './store/useAuthStore'
import { useAuthListener } from './hooks/useAuthListener'
import { useSeo } from './seo/useSeo'
import { PAGE_LIST } from './routes'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

/** These need to know who is signed in before they can show anything */
const NEEDS_SESSION = ['/my-dashboard', '/checkout', '/login']

function App() {
  useAuthListener()
  useSeo()
  const { user, loading } = useAuthStore()
  const { pathname } = useLocation()
  const waiting = loading && NEEDS_SESSION.includes(pathname)

  return (
    <>
      <Navbar />
      <main id="main" className="min-h-[70vh]">
        {waiting ? (
          <p role="status" className="py-32 text-center text-muted">Loading your account…</p>
        ) : (
          <Suspense fallback={null}>
            <Routes>
              {PAGE_LIST.map(({ path, Page }) => (
                <Route key={path} path={path} element={path === '/login' && user ? <Navigate to="/" replace /> : <Page />} />
              ))}
            </Routes>
          </Suspense>
        )}
      </main>
      {pathname !== '/chat' && <Footer />}
    </>
  )
}

export default App
