import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'
import { signOut } from 'firebase/auth'
import { auth } from '../services/firebase'
import { useAuthStore } from '../store/useAuthStore'
import { useUserPlan } from '../hooks/useUserPlan'
import Logo from './Logo'

const NAV = [
  { path: '/doctors', label: 'Doctors' },
  { path: '/symptoms', label: 'Symptom checker' },
  { path: '/chat', label: 'AI chat' },
  { path: '/pricing', label: 'Pricing' },
]

const PLAN_LABEL = { premium: 'Premium', standard: 'Standard', free: 'Free' } as const

export default function Navbar() {
  const { pathname } = useLocation()
  const { user, logout } = useAuthStore()
  const { plan } = useUserPlan()
  // Menus remember the page they were opened on, so moving to another page closes them
  const [menuOn, setMenuOn] = useState<string | null>(null)
  const [accountOn, setAccountOn] = useState<string | null>(null)
  const menuOpen = menuOn === pathname
  const accountOpen = accountOn === pathname
  const accountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!accountRef.current?.contains(e.target as Node)) setAccountOn(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setAccountOn(null); setMenuOn(null) }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  const handleLogout = async () => {
    await signOut(auth)
    logout()
    setAccountOn(null)
    setMenuOn(null)
  }

  const name = user?.displayName?.split(' ')[0] ?? user?.email?.split('@')[0]
  const initials = user?.displayName
    ? user.displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0].toUpperCase() ?? '?'
  const current = (path: string) => (pathname === path || pathname.startsWith(path + '/') ? 'page' as const : undefined)

  const avatar = user?.photoURL
    ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="nav-avatar" />
    : <span className="nav-avatar">{initials}</span>

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="nav">
        <div className="nav-bar">
          <Link to="/" className="nav-brand" aria-label="MediMind home">
            <Logo />
            MediMind
          </Link>

          <nav aria-label="Main" className="nav-links">
            {NAV.map(({ path, label }) => <Link key={path} to={path} aria-current={current(path)}>{label}</Link>)}
          </nav>

          {user ? (
            <div className="nav-account" ref={accountRef}>
              <button onClick={() => setAccountOn(accountOpen ? null : pathname)} aria-expanded={accountOpen} aria-haspopup="true">
                {avatar}
                <span>{name}</span>
              </button>
              {accountOpen && (
                <div className="nav-pop">
                  <p><b>{user.displayName ?? 'MediMind user'}</b>{user.email}<br />{PLAN_LABEL[plan.planId]} plan</p>
                  <Link to="/my-dashboard">My dashboard</Link>
                  <button onClick={handleLogout}><LogOut size={16} /> Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="nav-cta">Sign in</Link>
          )}

          <button className="nav-toggle" onClick={() => setMenuOn(menuOpen ? null : pathname)} aria-expanded={menuOpen} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {menuOpen && (
          <nav aria-label="Mobile" className="nav-sheet">
            {NAV.map(({ path, label }) => <Link key={path} to={path} aria-current={current(path)}>{label}</Link>)}
            {user
              ? <><Link to="/my-dashboard" aria-current={current('/my-dashboard')}>My dashboard</Link><button onClick={handleLogout}>Sign out</button></>
              : <Link to="/login">Sign in</Link>}
          </nav>
        )}
      </header>
    </>
  )
}
