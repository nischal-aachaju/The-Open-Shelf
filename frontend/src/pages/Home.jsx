import React from 'react'
import './Home.css'

const defaultPatanWeek = [
  { dayOfWeek: 'Monday', openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 'Tuesday', openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 'Wednesday', openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 'Thursday', openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 'Friday', openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 'Saturday', openTime: '10:00', closeTime: '17:00', isClosed: false },
  { dayOfWeek: 'Sunday', openTime: '10:00', closeTime: '16:00', isClosed: true },
]

function normalizeSchedule(savedSchedule) {
  if (!Array.isArray(savedSchedule)) return defaultPatanWeek

  return savedSchedule.map((entry) => ({
    dayOfWeek: entry.dayOfWeek || entry.day,
    openTime: entry.openTime || entry.open,
    closeTime: entry.closeTime || entry.close,
    isClosed: typeof entry.isClosed === 'boolean' ? entry.isClosed : Boolean(entry.closed),
  }))
}

function getPatanWeek() {
  try {
    const saved = JSON.parse(window.localStorage.getItem('open-shelf-branch-hours') || 'null')
    return normalizeSchedule(saved?.schedule)
  } catch {
    return defaultPatanWeek
  }
}

function formatTime(value) {
  const [hour, minute] = value.split(':').map(Number)
  const suffix = hour >= 12 ? 'PM' : 'AM'
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${suffix}`
}

const branches = [
  {
    name: 'Patan Central Reading Room',
    address: 'Pim Bahal Pond, Lalitpur Ward 14',
    distance: '1.2 km away',
    status: 'Open until 7:00 PM',
    statusType: 'open',
    image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Reading tables and bookshelves in a historic library',
    collectionLabel: 'Desk Seats',
    collectionValue: '28,400 Books',
    secondLabel: 'Desk Seats',
    secondValue: '14 Available Now',
    description: 'Quiet historical building featuring Newar architecture, free high-speed scholarly Wi-Fi, and…',
    today: '9:00 AM – 7:00 PM',
    weekly: 'Mon–Fri 9:00 AM – 7:00 PM · Sat 10:00 AM – 5:00 PM · Sun Closed',
  },
  {
    name: 'Kaiser Archival Study Commons',
    address: 'Kanti Path, Keshar Mahal Compound',
    distance: '2.8 km away',
    status: 'Open until 8:30 PM',
    statusType: 'open',
    image: 'https://images.unsplash.com/photo-1508921912186-1d1a45ebb3c1?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Long reading tables inside a library archive',
    collectionLabel: 'Collection',
    collectionValue: '56,120 Books',
    secondLabel: 'Microfilm Station',
    secondValue: 'Operational',
    description: 'Extensive rare Himalayan manuscripts, natural history folios, and quiet air-conditioned individual carrels.',
    today: '9:00 AM – 8:30 PM',
    weekly: 'Mon–Fri 9:00 AM – 8:30 PM · Sat 10:00 AM – 6:00 PM · Sun Closed',
  },
  {
    name: 'Jhamsikhel Public Reading Hub',
    address: 'Sanepa Crossway, Lalitpur',
    distance: '3.4 km away',
    status: 'Closing Soon (6:00 PM)',
    statusType: 'closing',
    image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Bright community library with shelves and reading area',
    collectionLabel: 'Collection',
    collectionValue: '11,900 Books',
    secondLabel: 'Book Drop',
    secondValue: '24/7 Automated',
    description: 'Youth literature lounge, bilingual translated poetry archive, and shaded outdoor garden benches.',
    today: '9:00 AM – 6:00 PM',
    weekly: 'Mon–Fri 9:00 AM – 6:00 PM · Sat 10:00 AM – 4:00 PM · Sun Closed',
  },
]

function BranchCard({ branch }) {
  return (
    <article className="branch-card">
      <div className="branch-photo">
        <img src={branch.image} alt={branch.imageAlt} />
        <span className="branch-distance">{branch.distance}</span>
        <span className={`branch-status branch-status--${branch.statusType}`}>
          <span className="status-dot" aria-hidden="true" />
          {branch.status}
        </span>
      </div>

      <div className="branch-body">
        <h2>{branch.name}</h2>
        <p className="branch-address"><span aria-hidden="true">♧</span>{branch.address}</p>
        <div className="branch-facts">
          <div><span>Collection</span><strong>{branch.collectionValue}</strong></div>
          <div><span>{branch.secondLabel}</span><strong>{branch.secondValue}</strong></div>
        </div>
        <p className="branch-description">{branch.description}</p>
        <details className="today-hours">
          <summary>Today’s hours</summary>
          <p>Today <strong>{branch.today}</strong></p>
          {branch.week ? branch.week.map(({ dayOfWeek, openTime, closeTime, isClosed }) => (
            <p key={dayOfWeek}>{dayOfWeek} <strong>{isClosed ? 'Closed' : `${formatTime(openTime)} – ${formatTime(closeTime)}`}</strong></p>
          )) : <p className="weekly-note">Weekly hours · {branch.weekly}</p>}
          <p className="weekly-note">Hours may change on public holidays.</p>
        </details>
      </div>

      <footer className="branch-actions">
        <a className="shelf-link" href="#branch-directory">Browse branch shelf <span aria-hidden="true">›</span></a>
        <a className="directions-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.address + ', Nepal')}`} target="_blank" rel="noreferrer">Directions</a>
      </footer>
    </article>
  )
}

export default function Home() {
  const patanWeek = getPatanWeek()
  const patanToday = patanWeek[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]
  const now = new Date()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const timeToMinutes = (value) => {
    const [hour, minute] = value.split(':').map(Number)
    return hour * 60 + minute
  }
  const isOpenNow = !patanToday.isClosed
    && timeToMinutes(patanToday.openTime) <= currentMinutes
    && currentMinutes < timeToMinutes(patanToday.closeTime)
  const patanStatus = patanToday.isClosed
    ? 'Closed today'
    : isOpenNow
      ? `Open until ${formatTime(patanToday.closeTime)}`
      : 'Closed now'
  const patanBranch = {
    ...branches[0],
    status: patanStatus,
    statusType: patanToday.isClosed || !isOpenNow ? 'closing' : 'open',
    today: patanToday.isClosed ? 'Closed' : `${formatTime(patanToday.openTime)} – ${formatTime(patanToday.closeTime)}`,
    week: patanWeek,
  }
  const visibleBranches = [patanBranch, ...branches.slice(1)]

  return (
    <main className="reader-page">
      <div className="reader-shell">
        <header className="reader-header">
          <div className="reader-title">
            <p className="eyebrow"><span aria-hidden="true" />Neighborhood Network</p>
            <h1>Nearby Libraries Open Today</h1>
          </div>
          <div className="reader-tools">
            <span>Showing closest to your coordinates</span>
            <button type="button" className="filter-button"><span aria-hidden="true">☷</span> Filter Branches</button>
          </div>
        </header>

        <section className="branch-grid" aria-label="Nearby libraries open today">
          {visibleBranches.map((branch) => <BranchCard key={branch.name} branch={branch} />)}
        </section>
      </div>
    </main>
  )
}
