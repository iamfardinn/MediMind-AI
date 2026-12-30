import { useState } from 'react'
import { CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { VitalEntry } from '../store/useChatStore'

type Series = { key: keyof VitalEntry; name: string; color: string }

const RED = '#d62839'
const INK = '#1f1214'

const METRICS: { label: string; unit: string; series: Series[] }[] = [
  { label: 'Heart rate', unit: 'bpm', series: [{ key: 'heartRate', name: 'Heart rate', color: RED }] },
  { label: 'Blood pressure', unit: 'mmHg', series: [{ key: 'bloodPressureSys', name: 'Systolic', color: RED }, { key: 'bloodPressureDia', name: 'Diastolic', color: INK }] },
  { label: 'Temperature', unit: '°F', series: [{ key: 'temperature', name: 'Temperature', color: RED }] },
  { label: 'Blood oxygen', unit: '%', series: [{ key: 'oxygenSat', name: 'Blood oxygen', color: RED }] },
]

/** Synced readings carry their source in brackets, like "Dec (Fit)". The rest are starter examples. */
const isSample = (v: VitalEntry) => !v.date.includes('(Fit)')

function Tip({ active, payload, label, unit }: { active?: boolean; payload?: readonly { value: number; name: string; color: string }[]; label?: string | number; unit: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="vital-tip">
      <p>{label}</p>
      {payload.map(p => <p key={p.name}><i style={{ background: p.color }} />{p.name} <b>{p.value} {unit}</b></p>)}
    </div>
  )
}

export default function TrendPanel({ vitals }: { vitals: VitalEntry[] }) {
  const [at, setAt] = useState(0)
  if (!vitals.length) return null
  const { label, unit, series } = METRICS[at]
  const last = vitals[vitals.length - 1]
  const tick = { fill: '#6e5a5d', fontSize: 13 }

  return (
    <section className="vitals" aria-labelledby="vitals-h">
      <div className="vitals-head">
        <h2 id="vitals-h" className="big-title">Your vitals</h2>
        {vitals.some(isSample) && <p><b>Includes sample readings.</b> They show how this looks and are not about your health.</p>}
      </div>
      <div className="vital-pick" role="group" aria-label="Reading to chart">
        {METRICS.map((m, i) => (
          <button key={m.label} aria-pressed={i === at} onClick={() => setAt(i)}>
            {m.label}
            <b>{m.series.map(s => last[s.key]).join('/')}</b>
            <span>{m.unit}, {last.date}</span>
          </button>
        ))}
      </div>
      <div className="vital-chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={vitals} margin={{ top: 16, right: series.length > 1 ? 84 : 48, left: -8, bottom: 0 }} accessibilityLayer>
            <CartesianGrid stroke="#e8d6d3" vertical={false} />
            <XAxis dataKey="date" tick={tick} axisLine={false} tickLine={false} tickMargin={10} />
            <YAxis tick={tick} axisLine={false} tickLine={false} width={52} domain={['dataMin - 2', 'dataMax + 2']} tickCount={4} tickFormatter={v => String(Math.round(v * 10) / 10)} />
            <Tooltip content={props => <Tip {...props} unit={unit} />} cursor={{ stroke: INK, strokeWidth: 1 }} />
            {series.map(s => (
              <Line key={s.key} type="linear" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2.5} animationDuration={500}
                dot={{ r: 5, fill: s.color, stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 7, fill: s.color, stroke: '#fff', strokeWidth: 2 }}>
                <LabelList dataKey={s.key} content={({ x, y, value, index }) => index === vitals.length - 1
                  ? <text x={Number(x) + 13} y={Number(y) + 5} fill={INK} fontSize={14} fontWeight={700}>{series.length > 1 ? s.name : value}</text>
                  : null} />
              </Line>
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <details className="vital-table">
        <summary>Show {label.toLowerCase()} as a table</summary>
        <table>
          <thead><tr><th scope="col">Date</th>{series.map(s => <th key={s.key} scope="col">{s.name} ({unit})</th>)}</tr></thead>
          <tbody>{vitals.map((v, i) => <tr key={i}><th scope="row">{v.date}</th>{series.map(s => <td key={s.key}>{v[s.key]}</td>)}</tr>)}</tbody>
        </table>
      </details>
    </section>
  )
}
