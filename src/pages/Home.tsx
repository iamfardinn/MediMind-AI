import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Plus } from 'lucide-react'
import Swarm from '../components/home/Swarm'
import type { ShapeId } from '../components/home/shapes'
import { FAQ } from '../data/faq'
import { SPECIALTY_INFO, bySlug, doctorsIn, lowestFee } from '../data/specialties'
import './home.css'

const ORGANS: { id: ShapeId; label: string; slug: string }[] = [
  { id: 'heart', label: 'Heart', slug: 'cardiologist' },
  { id: 'brain', label: 'Brain', slug: 'neurologist' },
  { id: 'bones', label: 'Bones', slug: 'orthopedic' },
  { id: 'eyes', label: 'Eyes', slug: 'ophthalmologist' },
  { id: 'ears', label: 'Ears', slug: 'ent-specialist' },
  { id: 'kids', label: 'Kids', slug: 'pediatrician' },
]

function Hero() {
  const [organ, setOrgan] = useState(ORGANS[0])
  const info = bySlug(organ.slug)!
  const doctor = doctorsIn(info.name)[0]

  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>
          <span><i>See a doctor.</i></span>{' '}
          <span><i>Skip the</i></span>{' '}
          <span><i>waiting room.</i></span>
        </h1>
        <p>Book a specialist by video or in person, and know the fee before you do. Not sure who to see? Ask the AI first, free.</p>
        <div className="hero-cta">
          <Link to="/doctors" className="btn btn-ink">Find a doctor</Link>
          <Link to="/chat" className="btn btn-line">Ask the AI</Link>
        </div>
      </div>

      <div className="hero-stage">
        <span className="hero-word" key={organ.id} aria-hidden="true">{organ.label}</span>
        <Swarm shape={organ.id} label={`${organ.label}, drawn in moving halftone dots`} />
        <div className="hero-pick" role="group" aria-label="What needs looking at?">
          {ORGANS.map(o => (
            <button key={o.id} aria-pressed={o.id === organ.id} onClick={() => setOrgan(o)}>{o.label}</button>
          ))}
        </div>
      </div>

      <Link to={`/doctors/${organ.slug}`} className="hero-doc" aria-live="polite">
        <span className="hero-doc-who">
          <b>{doctor.name}</b>
          {info.name}, {doctor.experience} years' experience
        </span>
        <span className="hero-doc-how">{doctor.online ? 'Video or in person' : 'In person'}</span>
        <span className="hero-doc-fee">${doctor.consultationFee}</span>
        <ArrowRight aria-hidden="true" />
      </Link>
    </section>
  )
}

function Specialists() {
  return (
    <section className="spec" aria-labelledby="spec-h">
      <div className="spec-head">
        <h2 id="spec-h">Who do you need?</h2>
        <p>Start with what is bothering you. Every fee is shown before you book.</p>
      </div>
      <ul>
        {SPECIALTY_INFO.map(s => (
          <li key={s.slug}>
            <Link to={`/doctors/${s.slug}`}>
              <span className="spec-name">{s.plural}</span>
              <span className="spec-for">For {s.treats}</span>
              <span className="spec-fee">from ${lowestFee(s.name)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Tools() {
  return (
    <section className="tools" aria-label="Before you book">
      <article className="tool tool-chat">
        <div>
          <h2>Ask at 2am</h2>
          <p>The AI chat answers health questions in plain language and says when it is time to see someone. 20 messages a day are free.</p>
          <Link to="/chat" className="btn btn-ink">Ask a question</Link>
        </div>
        <figure>
          <p className="bub bub-me">I've had a headache for two days. Should I worry?</p>
          <p className="bub">Most headaches pass with rest and water. Get help now if it came on suddenly and severely, or with a fever and stiff neck, confusion or weakness.</p>
          <p className="bub">Do you have any of those?</p>
          <figcaption>Example conversation</figcaption>
        </figure>
      </article>

      <article className="tool tool-check">
        <h2>Is it urgent?</h2>
        <p>Describe what you feel. The symptom checker gives you one of three answers, with next steps.</p>
        <ul>
          <li className="lvl lvl-1">Routine care</li>
          <li className="lvl lvl-2">See a doctor soon</li>
          <li className="lvl lvl-3">Get care now</li>
        </ul>
        <Link to="/symptoms" className="btn btn-paper">Check symptoms</Link>
        <small>Included with Standard and Premium</small>
      </article>
    </section>
  )
}

function Plans() {
  return (
    <section className="plans" aria-labelledby="plans-h">
      <h2 id="plans-h">Start free. Pay when it helps.</h2>
      <dl>
        <div><dt>Free</dt><dd><b>$0</b>20 AI messages a day and your health dashboard</dd></div>
        <div><dt>Standard</dt><dd><b>$9</b>a month, with unlimited chat and the symptom checker</dd></div>
        <div><dt>Premium</dt><dd><b>$19</b>a month, adding detailed health reports and data export</dd></div>
      </dl>
      <p>Doctor consultations are paid separately, at the doctor's own fee. <Link to="/pricing">Compare plans</Link></p>
    </section>
  )
}

function Questions() {
  return (
    <section className="faq" aria-labelledby="faq-h">
      <h2 id="faq-h">Good questions</h2>
      <div>
        {FAQ.map(f => (
          <details key={f.q} name="faq">
            <summary>{f.q}<Plus aria-hidden="true" /></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <div className="home">
      <Hero />
      <Specialists />
      <Tools />
      <Plans />
      <Questions />
    </div>
  )
}
