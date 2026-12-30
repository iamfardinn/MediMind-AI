import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-20">
      <h1 className="page-title">This page isn't here</h1>
      <p className="mb-8 text-lg">The link may be old or mistyped. You can still find a doctor or go back to the start.</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/doctors" className="btn btn-ink">Find a doctor</Link>
        <Link to="/" className="btn btn-line">Go home</Link>
      </div>
    </div>
  )
}
