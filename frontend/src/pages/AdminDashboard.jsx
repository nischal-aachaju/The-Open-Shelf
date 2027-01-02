import { useCallback, useEffect, useState } from 'react'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import { api } from '../api/client'

export default function AdminDashboard() {
  const [libraries, setLibraries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [processingId, setProcessingId] = useState(null)
  const [pendingReview, setPendingReview] = useState(null)

  const loadPendingLibraries = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api('/api/admin/libraries?status=pending')
      setLibraries(data.libraries || [])
    } catch (requestError) {
      setError(requestError.message || 'Unable to load library requests.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadPendingLibraries()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadPendingLibraries])

  async function reviewLibrary(library, action) {
    const actionLabel = action === 'approve' ? 'approve' : 'reject'
    setProcessingId(library.id)
    setError('')
    setNotice('')
    try {
      const data = await api(`/api/admin/libraries/${library.id}/${action}`, { method: 'PATCH' })
      setNotice(data.message || `Library ${actionLabel}d successfully.`)
      await loadPendingLibraries()
    } catch (requestError) {
      setError(requestError.message || `Unable to ${actionLabel} the library.`)
    } finally {
      setProcessingId(null)
    }
  }

  function requestReview(library, action) {
    setPendingReview({ library, action })
  }

  function confirmReview() {
    if (!pendingReview) return
    const { library, action } = pendingReview
    setPendingReview(null)
    reviewLibrary(library, action)
  }

  return (
    <div className="min-h-screen bg-[#f7f4ef] text-slate-800">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <header className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a14a2b]">The Open Shelf</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#2d2926]">Admin dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">Review library registration requests.</p>
        </header>

        {notice && <p className="mb-4 rounded border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800" role="status">{notice}</p>}
        {error && <p className="mb-4 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-bold text-[#2d2926]">Library requests for approval</h2>
            <button type="button" className="rounded border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50" onClick={loadPendingLibraries} disabled={loading}>
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          {loading ? (
            <p className="py-10 text-center text-slate-500">Loading library requests...</p>
          ) : libraries.length === 0 ? (
            <p className="rounded-lg bg-slate-50 px-4 py-10 text-center text-slate-500">There are no pending library requests.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-3 py-3">Library</th>
                    <th className="px-3 py-3">Registration number</th>
                    <th className="px-3 py-3">Librarian</th>
                    <th className="px-3 py-3">Contact</th>
                    <th className="px-3 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {libraries.map((library) => (
                    <tr key={library.id} className="border-b border-slate-100 align-top last:border-0">
                      <td className="px-3 py-4">
                        <p className="font-semibold text-slate-900">{library.name}</p>
                        <p className="mt-1 text-xs text-slate-500">{library.address || 'No address provided'}</p>
                      </td>
                      <td className="px-3 py-4 text-slate-600">{library.registration_number || '—'}</td>
                      <td className="px-3 py-4">
                        <p className="text-slate-900">{library.contact_person || '—'}</p>
                        <p className="mt-1 text-xs text-slate-500">{library.email || 'No email provided'}</p>
                      </td>
                      <td className="px-3 py-4 text-slate-600">{library.phone || '—'}</td>
                      <td className="px-3 py-4">
                        <div className="flex justify-end gap-2">
                          <button type="button" className="rounded bg-green-700 px-3 py-2 text-xs font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50" onClick={() => requestReview(library, 'approve')} disabled={processingId === library.id}>
                            Approve
                          </button>
                          <button type="button" className="rounded bg-red-700 px-3 py-2 text-xs font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50" onClick={() => requestReview(library, 'reject')} disabled={processingId === library.id}>
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
      <Footer />

      {pendingReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4" role="presentation">
          <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="review-dialog-title" aria-describedby="review-dialog-description">
            <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-full text-lg font-bold ${pendingReview.action === 'approve' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {pendingReview.action === 'approve' ? '✓' : '!'}
            </div>
            <h2 id="review-dialog-title" className="font-serif text-2xl font-bold text-slate-900">
              {pendingReview.action === 'approve' ? 'Approve library request?' : 'Reject library request?'}
            </h2>
            <p id="review-dialog-description" className="mt-2 text-sm leading-6 text-slate-600">
              {pendingReview.action === 'approve'
                ? `Approving ${pendingReview.library.name} will activate its library account.`
                : `Rejecting ${pendingReview.library.name} will suspend its library account.`}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50" onClick={() => setPendingReview(null)}>
                Cancel
              </button>
              <button type="button" className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${pendingReview.action === 'approve' ? 'bg-green-700 hover:bg-green-800' : 'bg-red-700 hover:bg-red-800'}`} onClick={confirmReview}>
                {pendingReview.action === 'approve' ? 'Approve request' : 'Reject request'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
