import { useMemo, useState } from 'react'
import { Avatar, Sheet, useToast } from '../../components/ui'
import { useSquad } from '../../data/SquadContext'
import { leaderboardOrder, members } from '../../data/squad'
import { ProgressSegments } from '../../components/Progress'

const pct = (plan) => {
  const done = plan.actions.filter((a) => a.done).length
  return { done, total: plan.actions.length, value: plan.actions.length ? done / plan.actions.length : 0 }
}

// One leaderboard row; tap to see that member's own plan
function Row({ id, rank, plan, cheered, onCheer, expanded, onToggle, replay }) {
  const mine = id === 'me'
  const { done, total, value } = pct(plan)
  const percent = Math.round(value * 100)
  return (
    <li className={`board-row ${mine ? 'board-row-me' : ''} ${expanded ? 'board-row-open' : ''}`}>
      <div className="board-main">
        <span className="board-rank">#{rank}</span>
        <button type="button" className="board-person" onClick={onToggle} aria-expanded={expanded}>
          <Avatar id={id} size={40} board />
          <span className="board-content">
            <span className="board-name-row">
              <span className="board-name">{members[id].name}</span>
              {plan.tag && <span className="board-tag">{plan.tag}</span>}
            </span>
            <span className="board-meta">
              Week {plan.week} · {done} of {total} actions
            </span>
            <span className="progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
              <span key={replay} className={`progress-fill bar-fill ${value === 1 ? 'progress-full' : ''}`} style={{ width: `${percent}%` }} />
            </span>
          </span>
        </button>
        {mine ? (
          <span className="board-me-pill">{percent}%</span>
        ) : (
          <button type="button" className={`cheer ${cheered ? 'cheer-sent' : ''}`} onClick={onCheer} aria-pressed={cheered}>
            <span className="cheer-labels">
              <span className={cheered ? 'cheer-hidden' : ''}>👏 Cheer</span>
              <span className={cheered ? '' : 'cheer-hidden'}>👏 Sent</span>
            </span>
          </button>
        )}
      </div>
      {expanded && (
        <ul className="board-plan">
          {plan.actions.map((a, i) => (
            <li key={a.id || i} className={a.done ? 'done' : ''}>
              <span className="plan-check" aria-hidden="true">
                {a.done ? '✓' : ''}
              </span>
              {a.label}
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

// My own plan with editable actions
function PlanSheet({ open, onClose }) {
  const { plans, toggleAction, addAction } = useSquad()
  const [label, setLabel] = useState('')
  const actions = plans.me.actions
  const nextId = actions.find((a) => !a.done)?.id

  const add = (e) => {
    e.preventDefault()
    if (!label.trim()) return
    addAction(label.trim())
    setLabel('')
  }

  return (
    <Sheet open={open} onClose={onClose} title={`Your plan · Week ${plans.me.week}`}>
      <ul className="my-plan">
        {actions.map((a) => (
          <li key={a.id}>
            <label className={`plan-item ${a.done ? 'done' : ''} ${a.id === nextId ? 'next' : ''}`}>
              <input type="checkbox" checked={a.done} onChange={() => toggleAction(a.id)} />
              <span className="plan-box" aria-hidden="true">
                {a.done ? '✓' : ''}
              </span>
              <span className="plan-label">{a.label}</span>
              {a.id === nextId && <span className="plan-next">Next</span>}
            </label>
          </li>
        ))}
      </ul>
      <form className="plan-add" onSubmit={add}>
        <input className="text-input" placeholder="Add your own action" value={label} onChange={(e) => setLabel(e.target.value)} />
        <button type="submit" className="pill-btn pill-dark">
          Add
        </button>
      </form>
    </Sheet>
  )
}

export default function SquadGoals() {
  const { plans, cheers, cheer } = useSquad()
  const toast = useToast()
  const [planOpen, setPlanOpen] = useState(false)
  const [replay, setReplay] = useState(0)
  const [expanded, setExpanded] = useState(null)

  const me = pct(plans.me)
  const myPercent = Math.round(me.value * 100)

  // Rank by share of own plan completed, never by weight
  const ranked = useMemo(
    () =>
      leaderboardOrder
        .map((id, order) => ({ id, order, value: pct(plans[id]).value }))
        .sort((a, b) => b.value - a.value || a.order - b.order),
    [plans],
  )

  const complete = ranked.filter((r) => r.value === 1)
  const onTheirWay = ranked.filter((r) => r.value < 1)

  const renderRows = (rows) =>
    rows.map((r) => (
      <Row
        key={r.id}
        id={r.id}
        rank={ranked.indexOf(r) + 1}
        plan={plans[r.id]}
        cheered={!!cheers[r.id]}
        replay={r.id === 'me' ? replay : 0}
        expanded={expanded === r.id}
        onToggle={() => setExpanded((e) => (e === r.id ? null : r.id))}
        onCheer={() => {
          if (!cheers[r.id]) toast(`👏 Cheer sent to ${members[r.id].name}`)
          cheer(r.id)
        }}
      />
    ))

  return (
    <>
      <section className="your-week">
        <div className="your-week-head">
          <Avatar id="me" size={48} />
          <div className="your-week-text">
            <h2>Your week</h2>
            <p>
              Week {plans.me.week} of {plans.me.of} · {me.done} of {me.total} actions done
            </p>
          </div>
          <span className="your-week-pct">{myPercent}%</span>
        </div>
        <ProgressSegments key={replay} items={plans.me.actions.map((a, i) => ({ id: a.id || i, on: a.done }))} className="week-bar" />
        <div className="week-chips">
          <span>🔥 3-week streak</span>
          <span>+2 actions vs last week</span>
        </div>
        <button type="button" className="pill-btn pill-dark week-cta" onClick={() => setPlanOpen(true)}>
          {me.done === me.total ? 'Review my plan' : 'Do my next action'}
        </button>
      </section>

      <section className="board">
        <div className="board-intro">
          <h2>This week’s progress board</h2>
          <p>Ranked by how much of their own plan each member completed.</p>
        </div>
        {complete.length > 0 && (
          <div className="tier">
            <h3>Week complete 🎉</h3>
            <ul className="board-list">{renderRows(complete)}</ul>
          </div>
        )}
        {onTheirWay.length > 0 && (
          <div className="tier">
            <h3>On their way</h3>
            <ul className="board-list">{renderRows(onTheirWay)}</ul>
          </div>
        )}
      </section>

      <PlanSheet
        open={planOpen}
        onClose={() => {
          setPlanOpen(false)
          setReplay((n) => n + 1)
        }}
      />
    </>
  )
}
