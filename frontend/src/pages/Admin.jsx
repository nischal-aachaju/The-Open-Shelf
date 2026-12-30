import React, { useState } from 'react'
import './Admin.css'

const initialSchedule = [
  { dayOfWeek: 'Monday', openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 'Tuesday', openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 'Wednesday', openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 'Thursday', openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 'Friday', openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 'Saturday', openTime: '10:00', closeTime: '17:00', isClosed: false },
  { dayOfWeek: 'Sunday', openTime: '10:00', closeTime: '16:00', isClosed: true },
]

function normalizeSchedule(savedSchedule) {
  if (!Array.isArray(savedSchedule)) return initialSchedule

  return savedSchedule.map((entry) => ({
    dayOfWeek: entry.dayOfWeek || entry.day,
    openTime: entry.openTime || entry.open,
    closeTime: entry.closeTime || entry.close,
    isClosed: typeof entry.isClosed === 'boolean' ? entry.isClosed : Boolean(entry.closed),
  }))
}

function timeToMinutes(value) {
  const [hour, minute] = value.split(':').map(Number)
  return hour * 60 + minute
}

function formatTime(value) {
  const [hour, minute] = value.split(':').map(Number)
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`
}

export default function Admin() {
  const [stored] = useState(() => {
    try { return JSON.parse(window.localStorage.getItem('open-shelf-branch-hours') || 'null') } catch { return null }
  })
  const [schedule, setSchedule] = useState(() => normalizeSchedule(stored?.schedule))
  const [notice, setNotice] = useState(stored?.notice || '')
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState('')
  const todayIndex = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1
  const todayHours = schedule[todayIndex]
  const now = new Date()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const isOpenNow = !todayHours.isClosed
    && timeToMinutes(todayHours.openTime) <= currentMinutes
    && currentMinutes < timeToMinutes(todayHours.closeTime)

  function updateDay(index, field, value) {
    setSchedule((current) => current.map((entry, entryIndex) => (
      entryIndex === index ? { ...entry, [field]: value } : entry
    )))
    setSaved(false)
    setSaveError('')
  }

  function saveConfiguration(event) {
    event.preventDefault()
    const invalidOpenDay = schedule.find(entry => {
      if (entry.isClosed) return false
      return !/^([01]\d|2[0-3]):[0-5]\d$/.test(entry.openTime)
        || !/^([01]\d|2[0-3]):[0-5]\d$/.test(entry.closeTime)
        || timeToMinutes(entry.openTime) >= timeToMinutes(entry.closeTime)
    })

    if (invalidOpenDay) {
      setSaveError(`Enter a valid opening and closing time for ${invalidOpenDay.dayOfWeek}.`)
      return
    }

    setSaveError('')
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
              <span className="live-pill">{isOpenNow ? '● Open Now' : '● Closed Now'}</span>
            </div>
            <p className="panel-intro">Set regular opening hours and add a visitor notice for this branch.</p>

            <form onSubmit={saveConfiguration}>
              <div className="schedule-table-head"><span>Day</span><span>Opens</span><span>Closes</span><span>Closed</span></div>
              <div className="schedule-rows">
                {schedule.map((entry, index) => (
                  <div className={`schedule-row${entry.isClosed ? ' is-closed' : ''}`} key={entry.dayOfWeek}>
                    <label className="schedule-day" htmlFor={`day-${index}`}>{entry.dayOfWeek}</label>
                    <input aria-label={`${entry.dayOfWeek} opening time`} type="time" value={entry.openTime} disabled={entry.isClosed} onChange={(event) => updateDay(index, 'openTime', event.target.value)} />
                    <input aria-label={`${entry.dayOfWeek} closing time`} type="time" value={entry.closeTime} disabled={entry.isClosed} onChange={(event) => updateDay(index, 'closeTime', event.target.value)} />
                    <label className="closed-toggle"><input id={`day-${index}`} type="checkbox" checked={entry.isClosed} onChange={(event) => updateDay(index, 'isClosed', event.target.checked)} /><span className="sr-only">Mark {entry.dayOfWeek} closed</span></label>
                  </div>
                ))}
              </div>

              <label className="notice-label" htmlFor="visitor-notice">Visitor notice <span>Optional</span></label>
              <textarea id="visitor-notice" rows="3" value={notice} onChange={(event) => { setNotice(event.target.value); setSaved(false) }} placeholder="Share a temporary change or helpful information with visitors…" />

              <div className="save-row">
                <p>{saved ? 'Configuration saved for this session.' : 'Changes will be reflected in the visitor hours view.'}</p>
                {saveError && <p className="save-error">{saveError}</p>}
                <button type="submit" className="save-button">{saved ? 'Saved ✓' : 'Save Configuration'}</button>
              </div>
            </form>
          </section>

          <aside className="operating-panel" aria-labelledby="operating-heading">
            <h2 id="operating-heading">Today’s Operating Hours</h2>
            <div className="operating-hours"><strong>{todayHours.isClosed ? 'Closed today' : `${formatTime(todayHours.openTime)} – ${formatTime(todayHours.closeTime)}`}</strong><span>{todayHours.isClosed ? 'No service today' : 'Last entry 15 min early'}</span></div>
            <p>Regular schedule · Last entry 15 minutes before closing.</p>
            <div className="status-divider" />
            <p className="operating-subhead">Today’s status</p>
            <span className="live-pill">{isOpenNow ? '● Open Now' : '● Closed Now'}</span>
            <div className="schedule-glance"><span>Schedule at a glance</span><span>Mon–Fri <b>9 AM – 7 PM</b></span><span>Saturday <b>10 AM – 5 PM</b></span><span>Sunday <b>Closed</b></span></div>
            <a href="/" className="reader-preview-link">View visitor hours →</a>
          </aside>
        </div>
      </div>
    </main>
  )
}
