import { matchPath } from 'react-router-dom'
import { page } from './pageLoader'

const ROUTES = {
  '/': page(() => import('./pages/Home')),
  '/doctors': page(() => import('./pages/Doctors')),
  '/doctors/:specialty': page(() => import('./pages/Doctors')),
  '/chat': page(() => import('./pages/Chat')),
  '/symptoms': page(() => import('./pages/SymptomChecker')),
  '/pricing': page(() => import('./pages/Pricing')),
  '/my-dashboard': page(() => import('./pages/MyDashboard')),
  '/checkout': page(() => import('./pages/Checkout')),
  '/payment/success': page(() => import('./pages/PaymentSuccess')),
  '/payment/fail': page(() => import('./pages/PaymentFail')),
  '/payment/cancel': page(() => import('./pages/PaymentCancel')),
  '/login': page(() => import('./pages/Login')),
  '*': page(() => import('./pages/NotFound')),
}

export const PAGE_LIST = Object.entries(ROUTES).map(([path, { Page }]) => ({ path, Page }))

export function preload(pathname: string) {
  const hit = Object.entries(ROUTES).find(([path]) => path !== '*' && matchPath(path, pathname))
  return (hit?.[1] ?? ROUTES['*']).preload()
}
