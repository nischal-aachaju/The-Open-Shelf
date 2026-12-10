import React, { useState } from 'react'
import './Admin.css'

const initialSchedule = [
  { day: 'Monday', open: '09:00', close: '19:00', closed: false },
  { day: 'Tuesday', open: '09:00', close: '19:00', closed: false },
  { day: 'Wednesday', open: '09:00', close: '19:00', closed: false },
  { day: 'Thursday', open: '09:00', close: '19:00', closed: false },
  { day: 'Friday', open: '09:00', close: '19:00', closed: false },
  { day: 'Saturday', open: '10:00', close: '17:00', closed: false },
  { day: 'Sunday', open: '10:00', close: '16:00', closed: true },
]

function formatTime(value) {
  const [hour, minute] = value.split(':').map(Number)
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`
}

export default function Admin() {
  const [stored] = useState(() => {
    try { return JSON.parse(window.localStorage.getItem('open-shelf-branch-hours') || 'null') } catch { return null }
  })
  const [schedule, setSchedule] = useState(stored?.schedule || initialSchedule)
  const [notice, setNotice] = useState(stored?.notice || '')
  const [saved, setSaved] = useState(false)
  const todayIndex = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1
  const todayHours = schedule[todayIndex]

  function updateDay(index, field, value) {
    setSchedule((current) => current.map((entry, entryIndex) => (
      entryIndex === index ? { ...entry, [field]: value } : entry
    )))
    setSaved(false)
  }

  function saveConfiguration(event) {
    event.preventDefault()
    window.localStorage.setItem('open-shelf-branch-hours', JSON.stringify({ schedule, notice }))
    setSaved(true)
  }

  return (
    <main className="admin-page">
      <div className="admin-shell">
        <header className="admin-header">
          <a className="admin-brand" href="/">The Open Shelf <span>Community Library Network</span></a>
          <span className="admin-user">Ankit Sharma · Patan Branch ▾</span>
        </header>

        <section className="admin-branch-heading">
          <div><p className="admin-eyebrow">Operational unit · Terminal connected</p>
            <h1>Patan Central Community Library</h1>
            <p>Manage the hours visitors see for this branch.</p>
          </div>
        </section>

        <section className="admin-workflow" aria-label="Quick administrative workflows">
          <span>Quick Administrative Workflows</span>
          <strong>Update Branch Hours &amp; Notices</strong>
        </section>

        <div className="hours-admin-grid">
          <section className="schedule-panel" aria-labelledby="schedule-heading">
            <div className="panel-heading">
              <div><p className="admin-eyebrow">Branch configuration</p><h2 id="schedule-heading">Update Branch Hours &amp; Notices</h2></div>
              <span className="live-pill">● Open Now</span>
            </div>
            <p className="panel-intro">Set regular opening hours and add a visitor notice for this branch.</p>

            <form onSubmit={saveConfiguration}>
              <div className="schedule-table-head"><span>Day</span><span>Opens</span><span>Closes</span><span>Closed</span></div>
              <div className="schedule-rows">
                {schedule.map((entry, index) => (
                  <div className={`schedule-row${entry.closed ? ' is-closed' : ''}`} key={entry.day}>
                    <label className="schedule-day" htmlFor={`day-${index}`}>{entry.day}</label>
                    <input aria-label={`${entry.day} opening time`} type="time" value={entry.open} disabled={entry.closed} onChange={(event) => updateDay(index, 'open', event.target.value)} />
                    <input aria-label={`${entry.day} closing time`} type="time" value={entry.close} disabled={entry.closed} onChange={(event) => updateDay(index, 'close', event.target.value)} />
                    <label className="closed-toggle"><input id={`day-${index}`} type="checkbox" checked={entry.closed} onChange={(event) => updateDay(index, 'closed', event.target.checked)} /><span className="sr-only">Mark {entry.day} closed</span></label>
                  </div>
                ))}
              </div>

              <label className="notice-label" htmlFor="visitor-notice">Visitor notice <span>Optional</span></label>
              <textarea id="visitor-notice" rows="3" value={notice} onChange={(event) => { setNotice(event.target.value); setSaved(false) }} placeholder="Share a temporary change or helpful information with visitors…" />

              <div className="save-row">
                <p>{saved ? 'Configuration saved for this session.' : 'Changes will be reflected in the visitor hours view.'}</p>
                <button type="submit" className="save-button">{saved ? 'Saved ✓' : 'Save Configuration'}</button>
              </div>
            </form>
          </section>

          <aside className="operating-panel" aria-labelledby="operating-heading">
            <h2 id="operating-heading">Today’s Operating Hours</h2>
            <div className="operating-hours"><strong>{todayHours.closed ? 'Closed today' : `${formatTime(todayHours.open)} – ${formatTime(todayHours.close)}`}</strong><span>{todayHours.closed ? 'No service today' : 'Last entry 15 min early'}</span></div>
            <p>Regular schedule · Last entry 15 minutes before closing.</p>
            <div className="status-divider" />
            <p className="operating-subhead">Today’s status</p>
            <span className="live-pill">● Open Now</span>
            <div className="schedule-glance"><span>Schedule at a glance</span><span>Mon–Fri <b>9 AM – 7 PM</b></span><span>Saturday <b>10 AM – 5 PM</b></span><span>Sunday <b>Closed</b></span></div>
            <a href="/" className="reader-preview-link">View visitor hours →</a>
          </aside>
        </div>
      </div>
    </main>
  )
}
