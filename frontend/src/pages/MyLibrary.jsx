import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'

const demoBookings = [
  { patron: 'No booking requests yet', title: 'Booking activity will appear here', status: 'Waiting for requests' },
]

export default function MyLibrary() {
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadReport = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setReport(await api('/api/inventory/report'))
    } catch (requestError) {
      setError(requestError.message || 'Unable to load your library details.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(loadReport, 0)
    return () => window.clearTimeout(timer)
  }, [loadReport])

  const summary = report?.summary || {}

  return (
    <main className='min-h-[calc(100vh-7rem)] bg-[#fff9f6] px-4 py-8 sm:px-8'>
      <div className='mx-auto max-w-6xl'>
        <header className='mb-7 flex flex-wrap items-end justify-between gap-4'>
          <div>
            <p className='text-xs font-bold uppercase tracking-[0.25em] text-[#a14a2b]'>Librarian workspace</p>
            <h1 className='mt-1 font-serif text-3xl font-bold text-[#2d2926]'>My library</h1>
            <p className='mt-2 text-sm text-slate-600'>Manage your collection, availability, and booking activity.</p>
          </div>
          <button type='button' className='rounded-lg border border-[#d9c9bf] bg-white px-4 py-2 text-sm font-semibold text-[#8c4a28] hover:bg-[#fff1e9]' onClick={loadReport} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh data'}
          </button>
        </header>

        {error && <p className='mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700' role='alert'>{error}</p>}

        <section className='mb-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#eaded7]'>
          <p className='text-xs font-bold uppercase tracking-[0.18em] text-[#9d4d2b]'>Library profile</p>
          <div className='mt-3 flex flex-wrap items-start justify-between gap-4'>
            <div>
              <h2 className='font-serif text-2xl font-bold text-[#2d2926]'>{report?.library?.name || 'Your library'}</h2>
              <p className='mt-1 text-sm text-slate-500'>Library ID: {report?.library?.id || '—'}</p>
            </div>
            <span className='rounded-full bg-[#dceede] px-3 py-1.5 text-xs font-semibold text-[#527257]'>Active library</span>
          </div>
        </section>

        <section className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4' aria-label='Library statistics'>
          <MetricCard label='Book titles' value={loading ? '...' : summary.total_titles ?? 0} detail='Unique books in your catalogue' />
          <MetricCard label='Total copies' value={loading ? '...' : summary.total_copies ?? 0} detail='Copies registered at this library' />
          <MetricCard label='Available now' value={loading ? '...' : summary.available_copies ?? 0} detail='Ready for readers' accent='green' />
          <MetricCard label='Unavailable' value={loading ? '...' : summary.unavailable_copies ?? 0} detail='Checked out or reserved' accent='orange' />
        </section>

        <section className='mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]'>
          <div className='rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#eaded7]'>
            <div className='flex items-center justify-between gap-3'>
              <div>
                <h2 className='font-serif text-xl font-bold text-[#2d2926]'>Collection overview</h2>
                <p className='mt-1 text-sm text-slate-500'>Books currently registered at your library.</p>
              </div>
              <span className='rounded-full bg-[#fff1e9] px-3 py-1 text-xs font-semibold text-[#8c4a28]'>{report?.items?.length || 0} titles</span>
            </div>
            <div className='mt-5 overflow-x-auto'>
              <table className='w-full min-w-[560px] text-left text-sm'>
                <thead className='border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500'>
                  <tr><th className='px-3 py-3'>Book</th><th className='px-3 py-3'>Genre</th><th className='px-3 py-3'>Copies</th><th className='px-3 py-3'>Available</th></tr>
                </thead>
                <tbody>
                  {report?.items?.length ? report.items.map((item) => (
                    <tr key={item.book_id} className='border-b border-slate-100 last:border-0'>
                      <td className='px-3 py-3'><p className='font-semibold text-slate-900'>{item.title}</p><p className='text-xs text-slate-500'>{item.author || 'Unknown author'}</p></td>
                      <td className='px-3 py-3 text-slate-600'>{item.genre || 'Uncategorized'}</td>
                      <td className='px-3 py-3 text-slate-600'>{item.total_copies}</td>
                      <td className='px-3 py-3 font-semibold text-[#527257]'>{item.available_copies}</td>
                    </tr>
                  )) : <tr><td className='px-3 py-8 text-center text-slate-500' colSpan='4'>{loading ? 'Loading collection...' : 'No books have been added yet.'}</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          <div className='rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#eaded7]'>
            <div className='flex items-center justify-between gap-3'>
              <div><h2 className='font-serif text-xl font-bold text-[#2d2926]'>Bookings</h2><p className='mt-1 text-sm text-slate-500'>Recent reader activity.</p></div>
              <span className='rounded-full bg-[#fff1e9] px-3 py-1 text-xs font-semibold text-[#8c4a28]'>0 pending</span>
            </div>
            <div className='mt-5 space-y-3'>
              {demoBookings.map((booking) => <div key={booking.patron} className='rounded-xl bg-[#fff9f6] p-4'><p className='font-semibold text-slate-800'>{booking.patron}</p><p className='mt-1 text-xs text-slate-500'>{booking.title}</p><span className='mt-3 inline-flex rounded-full bg-slate-100 px-2 py-1 text-[10px] text-slate-500'>{booking.status}</span></div>)}
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

function MetricCard({ label, value, detail, accent = 'brown' }) {
  const valueColor = accent === 'green' ? 'text-[#527257]' : accent === 'orange' ? 'text-[#b75c2b]' : 'text-[#9d4d2b]'
  return <article className='rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#eaded7]'><p className='text-xs font-bold uppercase tracking-wide text-slate-500'>{label}</p><p className={`mt-3 font-serif text-3xl font-bold ${valueColor}`}>{value}</p><p className='mt-1 text-xs text-slate-400'>{detail}</p></article>
}
