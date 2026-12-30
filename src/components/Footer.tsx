import { Link } from 'react-router-dom'
import { SPECIALTY_INFO } from '../data/specialties'

export default function Footer() {
  return (
    <footer className="foot">
      <div className="foot-in">
        <p className="foot-alert">
          <strong>In an emergency, call your local emergency number.</strong> MediMind does not provide emergency care, and its AI does not replace a doctor.
        </p>
        <nav aria-label="Specialties">
          <h2>See a specialist</h2>
          <ul className="foot-two">
            {SPECIALTY_INFO.map(s => <li key={s.slug}><Link to={`/doctors/${s.slug}`}>{s.plural}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label="Footer">
          <h2>MediMind</h2>
          <ul>
            <li><Link to="/doctors">All doctors</Link></li>
            <li><Link to="/symptoms">Symptom checker</Link></li>
            <li><Link to="/chat">AI health chat</Link></li>
            <li><Link to="/pricing">Pricing</Link></li>
          </ul>
        </nav>
      </div>
      <p className="foot-word" aria-hidden="true">MediMind</p>
    </footer>
  )
}
