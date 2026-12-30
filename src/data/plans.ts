import type { Billing, PlanId } from '../services/userPlan'

/** What each plan costs and includes, for the pricing page and the dashboard. */
export interface Plan {
  id: PlanId
  name: string
  /** Dollars per month, on each billing cycle */
  price: Record<Billing, number>
  line: string
  cta: string
}

export const PLANS: Plan[] = [
  { id: 'free', name: 'Free', price: { monthly: 0, yearly: 0 }, line: 'Ask the AI up to 20 questions a day and keep your health dashboard.', cta: 'Start free' },
  { id: 'standard', name: 'Standard', price: { monthly: 9, yearly: 7 }, line: 'Ask as much as you like, and check symptoms to see how urgent they are.', cta: 'Choose Standard' },
  { id: 'premium', name: 'Premium', price: { monthly: 19, yearly: 15 }, line: 'Everything in Standard, with detailed reports you can download.', cta: 'Choose Premium' },
]

/** Values follow the order of PLANS */
export const FEATURES: { label: string; values: [boolean | string, boolean | string, boolean | string] }[] = [
  { label: 'AI health chat', values: ['20 a day', 'Unlimited', 'Unlimited'] },
  { label: 'Health dashboard', values: [true, true, true] },
  { label: 'Health tips', values: [true, true, true] },
  { label: 'Symptom checker', values: [false, true, true] },
  { label: 'Email support', values: [false, true, true] },
  { label: 'Priority AI replies', values: [false, false, true] },
  { label: 'Detailed health reports', values: [false, false, true] },
  { label: 'PDF and CSV export', values: [false, false, true] },
  { label: 'Dedicated support', values: [false, false, true] },
]

export const planById = (id: PlanId) => PLANS.find(p => p.id === id) ?? PLANS[0]

export function billedAs(plan: Plan, billing: Billing) {
  if (!plan.price.monthly) return 'No card needed'
  if (billing === 'monthly') return 'Billed monthly'
  return `Billed $${plan.price.yearly * 12} a year, saving $${(plan.price.monthly - plan.price.yearly) * 12}`
}
