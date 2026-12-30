import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Minus, Plus } from 'lucide-react'
import Swarm from '../components/home/Swarm'
import { FEATURES, PLANS, billedAs, type Plan } from '../data/plans'
import { useAuthStore } from '../store/useAuthStore'
import type { Billing } from '../services/userPlan'
import './pricing.css'

const DOTS = { free: '#d62839', standard: '#ffffff', premium: '#f5b02e' }

const QUESTIONS = [
  { q: 'Do the plans include doctor visits?', a: 'No. Consultations are paid separately, at the fee shown on each doctor\'s page. You can book one on any plan.' },
  { q: 'Can I cancel anytime?', a: 'Yes. You keep access until the end of the period you have paid for.' },
  { q: 'Can I switch plans later?', a: 'Yes, up or down. The change takes effect at your next billing date.' },
  { q: 'Is there a free trial?', a: 'The Free plan has no time limit, so you can try MediMind before paying for anything.' },
  { q: 'How can I pay?', a: 'By card through Stripe, or with bKash, Nagad and more through SSLCommerz.' },
  { q: 'Is my health data private?', a: 'Yes. It is encrypted, never sold, and only you can see it.' },
]

function Value({ v }: { v: boolean | string }) {
  if (typeof v === 'string') return <b>{v}</b>
  return v
    ? <span className="cmp-yes"><Check aria-hidden="true" /><span className="sr-only">Included</span></span>
    : <span className="cmp-no"><Minus aria-hidden="true" /><span className="sr-only">Not included</span></span>
}

export default function Pricing() {
  const [billing, setBilling] = useState<Billing>('monthly')
  const { user } = useAuthStore()
  const navigate = useNavigate()

  const choose = (plan: Plan) => {
    if (!user) navigate('/login', { state: { planId: plan.id, billing } })
    else if (plan.id === 'free') navigate('/chat')
    else navigate('/checkout', { state: { planId: plan.id, billing } })
  }

  return (
    <div className="sheet pricing">
      <header className="price-head">
        <h1 className="big-title">Start free. Pay when it helps.</h1>
        <div className="switch" role="group" aria-label="Billing">
          <button aria-pressed={billing === 'monthly'} onClick={() => setBilling('monthly')}>Monthly</button>
          <button aria-pressed={billing === 'yearly'} onClick={() => setBilling('yearly')}>Yearly, save over 20%</button>
        </div>
      </header>

      <div className="slabs">
        {PLANS.map(plan => (
          <section key={plan.id} className={`slab slab-${plan.id}`} aria-labelledby={`plan-${plan.id}`}>
            <h2 id={`plan-${plan.id}`}>{plan.name}</h2>
            <Swarm shape={`text:$${plan.price[billing]}`} color={DOTS[plan.id]} />
            <p className="slab-price" aria-live="polite">
              <b>{plan.price.monthly ? `$${plan.price[billing]} a month` : '$0, for good'}</b>
              {billedAs(plan, billing)}
            </p>
            <p className="slab-line">{plan.line}</p>
            <button className={`btn ${plan.id === 'free' ? 'btn-ink' : 'btn-paper'}`} onClick={() => choose(plan)}>{plan.cta}</button>
          </section>
        ))}
      </div>

      <section className="cmp" aria-labelledby="cmp-h">
        <h2 id="cmp-h" className="big-title">What you get</h2>
        <table>
          <thead>
            <tr><td />{PLANS.map(p => <th key={p.id} scope="col">{p.name}</th>)}</tr>
          </thead>
          <tbody>
            {FEATURES.map(f => (
              <tr key={f.label}>
                <th scope="row">{f.label}</th>
                {f.values.map((v, i) => <td key={PLANS[i].id}><Value v={v} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
        <p>Need a doctor, not a plan? <Link to="/doctors">See doctors and their fees</Link></p>
      </section>

      <section className="faq" aria-labelledby="pfaq-h">
        <h2 id="pfaq-h" className="big-title">Before you pay</h2>
        <div>
          {QUESTIONS.map(f => (
            <details key={f.q} name="pricing-faq">
              <summary>{f.q}<Plus aria-hidden="true" /></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
