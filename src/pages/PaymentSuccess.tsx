import { useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle, ArrowRight } from 'lucide-react'

export default function PaymentSuccess() {
  const [params]  = useSearchParams()
  const navigate  = useNavigate()
  const planId    = params.get('plan')    ?? 'standard'
  const billing   = params.get('billing') ?? 'monthly'
  const tranId    = params.get('tran_id') ?? ''

  useEffect(() => {
    // Auto-redirect to dashboard after 5 s
    const t = setTimeout(() => navigate('/'), 5000)
    return () => clearTimeout(t)
  }, [navigate])

  return (
    <div style={{ minHeight: '100vh', background: '#faf0ee', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1] }}
        style={{ maxWidth: '480px', width: '100%', textAlign: 'center', padding: '3rem 2rem', borderRadius: '2rem', background: '#ffffff', border: '1px solid rgba(31,111,92,0.3)', boxShadow: '0 0 60px rgba(31,111,92,0.1)' }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 220, delay: 0.15 }}
          style={{ width: '5.5rem', height: '5.5rem', borderRadius: '50%', background: 'rgba(31,111,92,0.12)', border: '2px solid rgba(31,111,92,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.75rem' }}
        >
          <CheckCircle style={{ width: '2.75rem', height: '2.75rem', color: '#1f6f5c' }} />
        </motion.div>

        <h1 className="page-title">
          Payment Successful! 🎉
        </h1>
        <p style={{ color: '#6e5a5d', fontSize: '0.95rem', lineHeight: 1.65, marginBottom: '0.5rem' }}>
          You're now on the{' '}
          <span style={{ color: '#1f6f5c', fontWeight: 600, textTransform: 'capitalize' }}>
            {planId} ({billing})
          </span>{' '}
          plan.
        </p>
        {tranId && (
          <p style={{ fontSize: '0.82rem', color: '#766265', marginBottom: '2rem', fontFamily: 'monospace' }}>
            Transaction ID: {tranId}
          </p>
        )}
        {!tranId && <div style={{ marginBottom: '2rem' }} />}

        <p style={{ fontSize: '0.8rem', color: '#766265', marginBottom: '2rem' }}>
          A confirmation has been sent to your email. Redirecting to dashboard in 5 s…
        </p>

        <button
          onClick={() => navigate('/')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.875rem 2rem', borderRadius: '0.875rem', background: '#d62839', color: '#fff', fontWeight: 600, fontSize: '0.9rem', border: 'none', cursor: 'pointer', boxShadow: '0 8px 24px rgba(214,40,57,0.3)' }}
        >
          Go to Dashboard <ArrowRight style={{ width: '0.9rem', height: '0.9rem' }} />
        </button>
      </motion.div>
    </div>
  )
}
