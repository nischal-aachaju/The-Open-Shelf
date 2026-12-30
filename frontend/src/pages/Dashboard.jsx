import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import { api } from '../api/client'

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

  const [stats, setStats] = useState(null)
  const [statsError, setStatsError] = useState('')
  const [requests, setRequests] = useState([])
  const [requestMeta, setRequestMeta] = useState({ page: 1, pages: 1 })
  const [requestFilters, setRequestFilters] = useState({ search: '', status: '', type: '', page: 1 })
  const [requestError, setRequestError] = useState('')
  const [notice, setNotice] = useState('')
  const [branchId, setBranchId] = useState('1')
  const [configuration, setConfiguration] = useState({
    openingTime: '09:00', closingTime: '17:00', operatingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    inLibraryReading: true, homeBorrowing: true, interBranchTransit: true, holdPickupGracePeriod: 3
  })
  const [staffCode, setStaffCode] = useState('')
  const [staff, setStaff] = useState(null)
  const [staffError, setStaffError] = useState('')
  const [audit, setAudit] = useState([])

  const loadStats = async () => {
    setStatsError('')
    try { setStats(await api('/api/admin/dashboard/stats')) } catch (error) { setStatsError(error.message) }
  }

  const loadRequests = async (filters = requestFilters) => {
    setRequestError('')
    try {
      const query = new URLSearchParams({ page: filters.page, limit: 10 })
      if (filters.search) query.set('search', filters.search)
      if (filters.status) query.set('status', filters.status)
      if (filters.type) query.set('type', filters.type)
      const data = await api(`/api/admin/dashboard/requests?${query}`)
      setRequests(data.requests)
      setRequestMeta({ page: data.page, pages: data.pages })
    } catch (error) { setRequestError(error.message) }
  }

  const loadConfiguration = async (id = branchId) => {
    try {
      const data = await api(`/api/admin/dashboard/branches/${id}/configuration`)
      const c = data.configuration
      setConfiguration({
        openingTime: (c.opening_time || '09:00').slice(0, 5),
        closingTime: (c.closing_time || '17:00').slice(0, 5),
        operatingDays: (c.operating_days || '').split(',').filter(Boolean),
        inLibraryReading: c.in_library_reading,
        homeBorrowing: c.home_borrowing,
        interBranchTransit: c.inter_branch_transit,
        holdPickupGracePeriod: c.hold_pickup_grace_period
      })
    } catch (error) { setNotice(error.message) }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadStats()
      loadRequests()
      loadConfiguration('1')
      api('/api/admin/dashboard/audit').then((data) => setAudit(data.records)).catch(() => {})
    }, 0)
    return () => window.clearTimeout(timer)
    // Initial dashboard loading; filter/configuration functions are recreated on render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const actionRequest = async (request, action) => {
    if (!window.confirm(`Are you sure you want to ${action} this request?`)) return
    try {
      await api(`/api/admin/dashboard/requests/${request.id}/${action}`, { method: 'PATCH' })
      setNotice(`Request ${action}ed successfully`)
      loadStats()
      loadRequests()
    } catch (error) { setNotice(error.message) }
  }

  const saveConfiguration = async (event) => {
    event.preventDefault()
    try {
      await api(`/api/admin/dashboard/branches/${branchId}/configuration`, { method: 'PUT', body: {
        openingTime: configuration.openingTime, closingTime: configuration.closingTime,
        operatingDays: configuration.operatingDays, inLibraryReading: configuration.inLibraryReading,
        homeBorrowing: configuration.homeBorrowing, interBranchTransit: configuration.interBranchTransit,
        holdPickupGracePeriod: configuration.holdPickupGracePeriod
      } })
      setNotice('Branch configuration saved')
    } catch (error) { setNotice(error.message) }
  }

  const locateStaff = async (event) => {
    event.preventDefault()
    setStaff(null); setStaffError('')
    try { setStaff((await api(`/api/admin/dashboard/staff/${encodeURIComponent(staffCode)}`)).staff) }
    catch (error) { setStaffError(error.message) }
  }

  const exportAudit = async () => {
    const response = await fetch(`${API_URL}/api/admin/dashboard/audit/export`, { credentials: 'include' })
    if (!response.ok) { setNotice('Unable to export audit records'); return }
    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url; link.download = 'audit.csv'; link.click()
    URL.revokeObjectURL(url)
  }

  const statCards = [
    ['Physical Holdings', stats?.physicalHoldings, 'Available catalogue items'],
    ['Holds Ready for Pickup', stats?.holdsReady, 'Approved reservations'],
    ['New Borrow Requests', stats?.newBorrowRequests, 'Pending borrowing requests'],
    ['Checked Out Today', stats?.checkedOutToday, 'Successful checkouts']
  ]

  return (
    <div className="min-h-screen bg-[#f7f4ef] text-slate-800">
      <Navbar />
      <main className="mx-auto max-w-[1180px] px-4 py-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#a14a2b]">The Open Shelf</p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-[#2d2926]">Patan Central Community Library</h1>
            <p className="text-sm text-slate-500">Administration dashboard</p>
          </div>
        </div>
        {notice && <div className="mb-4 rounded border border-amber-200 bg-amber-50 px-4 py-2 text-sm">{notice}</div>}
        {statsError && <div className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{statsError}</div>}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map(([label, value, detail]) => (
            <div key={label} className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
              <p className="mt-3 text-3xl font-bold text-[#9d4528]">{stats ? value : '—'}</p>
              <p className="mt-1 text-xs text-slate-400">{detail}</p>
            </div>
          ))}
        </section>

        <section className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <div className="rounded-lg border border-stone-200 bg-white p-5">
            <h2 className="font-serif text-xl font-bold">Borrowing &amp; Hold Requests</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              <input aria-label="Search requests" className="rounded border border-stone-300 px-3 py-2 text-sm" placeholder="Patron or book" value={requestFilters.search} onChange={(e) => setRequestFilters({...requestFilters, search: e.target.value})} />
              <select aria-label="Status" className="rounded border border-stone-300 px-3 py-2 text-sm" value={requestFilters.status} onChange={(e) => setRequestFilters({...requestFilters, status: e.target.value, page: 1})}>
                <option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="collected">Collected</option>
              </select>
              <select aria-label="Request type" className="rounded border border-stone-300 px-3 py-2 text-sm" value={requestFilters.type} onChange={(e) => setRequestFilters({...requestFilters, type: e.target.value, page: 1})}>
                <option value="">All types</option><option value="borrow">Borrow</option><option value="reservation">Reservation</option>
              </select>
              <button className="rounded bg-[#9d4528] px-4 py-2 text-sm text-white" onClick={() => {const filters={...requestFilters,page:1}; setRequestFilters(filters); loadRequests(filters)}}>Search</button>
            </div>
            {requestError && <p className="mt-3 text-sm text-red-700">{requestError}</p>}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs uppercase text-slate-500"><tr><th className="py-2">Patron</th><th>Book</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {requests.map((request) => (
                    <tr key={request.id} className="border-b">
                      <td className="py-3">{request.patron_name || 'Unknown patron'}</td>
                      <td>{request.book_title || `Book #${request.book_identifier}`}<div className="text-xs text-slate-400">ID {request.book_identifier}</div></td>
                      <td className="capitalize">{request.request_type}</td>
                      <td><span className="rounded-full bg-stone-100 px-2 py-1 text-xs capitalize">{request.status}</span></td>
                      <td className="space-x-1 py-3">
                        {request.status === 'pending' && <><button className="rounded bg-green-700 px-2 py-1 text-xs text-white" onClick={() => actionRequest(request, 'approve')}>Approve</button><button className="rounded bg-red-700 px-2 py-1 text-xs text-white" onClick={() => actionRequest(request, 'reject')}>Reject</button></>}
                        {request.status === 'approved' && request.request_type === 'reservation' && <button className="rounded bg-blue-700 px-2 py-1 text-xs text-white" onClick={() => actionRequest(request, 'collect')}>Collected</button>}
                      </td>
                    </tr>
                  ))}
                  {!requests.length && <tr><td colSpan="5" className="py-8 text-center text-slate-400">No requests found</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button disabled={requestMeta.page <= 1} onClick={() => {const f={...requestFilters,page:requestMeta.page-1}; setRequestFilters(f); loadRequests(f)}} className="rounded border px-3 py-1 text-sm disabled:opacity-40">Previous</button>
              <span className="py-1 text-sm">{requestMeta.page} / {requestMeta.pages}</span>
              <button disabled={requestMeta.page >= requestMeta.pages} onClick={() => {const f={...requestFilters,page:requestMeta.page+1}; setRequestFilters(f); loadRequests(f)}} className="rounded border px-3 py-1 text-sm disabled:opacity-40">Next</button>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-lg border border-stone-200 bg-white p-5">
              <h2 className="font-serif text-xl font-bold">Branch Controls</h2>
              <form onSubmit={saveConfiguration} className="mt-4 space-y-3">
                <label className="block text-sm">Branch ID<input type="number" min="1" className="mt-1 w-full rounded border px-3 py-2" value={branchId} onChange={(e) => setBranchId(e.target.value)} onBlur={() => loadConfiguration(branchId)} /></label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-sm">Opens<input type="time" className="mt-1 w-full rounded border px-2 py-2" value={configuration.openingTime} onChange={(e) => setConfiguration({...configuration, openingTime:e.target.value})} /></label>
                  <label className="text-sm">Closes<input type="time" className="mt-1 w-full rounded border px-2 py-2" value={configuration.closingTime} onChange={(e) => setConfiguration({...configuration, closingTime:e.target.value})} /></label>
                </div>
                <fieldset><legend className="text-sm font-semibold">Operating days</legend><div className="mt-2 grid grid-cols-2 gap-1">{days.map(day => <label key={day} className="text-xs"><input type="checkbox" checked={configuration.operatingDays.includes(day)} onChange={(e) => setConfiguration({...configuration, operatingDays:e.target.checked ? [...configuration.operatingDays,day] : configuration.operatingDays.filter(d=>d!==day)})} /> {day}</label>)}</div></fieldset>
                {[['inLibraryReading','In-library reading'],['homeBorrowing','Home borrowing'],['interBranchTransit','Inter-branch transit']].map(([key,label]) => (
                  <label key={key} className="flex items-center justify-between text-sm">{label}<input type="checkbox" checked={configuration[key]} onChange={(e)=>setConfiguration({...configuration,[key]:e.target.checked})}/></label>
                ))}
                <label className="block text-sm">Hold pickup grace (days)<input type="number" min="1" max="30" className="mt-1 w-full rounded border px-3 py-2" value={configuration.holdPickupGracePeriod} onChange={(e)=>setConfiguration({...configuration,holdPickupGracePeriod:Number(e.target.value)})}/></label>
                <button className="w-full rounded bg-[#9d4528] px-4 py-2 text-sm text-white">Save Configuration</button>
              </form>
            </div>
            <div className="rounded-lg border border-stone-200 bg-white p-5">
              <h2 className="font-serif text-xl font-bold">Staff Locator</h2>
              <form onSubmit={locateStaff} className="mt-3 flex gap-2"><input required className="min-w-0 flex-1 rounded border px-3 py-2 text-sm" placeholder="Staff ID or email" value={staffCode} onChange={(e)=>setStaffCode(e.target.value)} /><button className="rounded border px-3 text-sm">Locate</button></form>
              {staffError && <p className="mt-2 text-sm text-red-700">{staffError}</p>}
              {staff && <div className="mt-3 rounded bg-stone-50 p-3 text-sm"><b>{staff.name}</b><div>{staff.email}</div><div className="text-xs capitalize text-slate-500">{staff.role}</div></div>}
            </div>
            <div className="rounded-lg border border-stone-200 bg-white p-5">
              <h2 className="font-serif text-xl font-bold">Audit Export</h2>
              <p className="mt-2 text-sm text-slate-500">{audit.length} records available</p>
              <button onClick={exportAudit} className="mt-3 w-full rounded border px-3 py-2 text-sm">Export CSV</button>
            </div>
          </aside>
        </section>
      </main>
      <Footer />
    </div>
  )
}

  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError("");
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      setLogoutError(error.message || "Unable to log out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-3.5rem)] bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div>
            <p className="text-sm font-medium text-slate-500">The Open Shelf</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              Welcome{user?.name ? `, ${user.name}` : " back"}
            </h1>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Logging out..." : "Log out"}
          </Button>
        </header>

        {logoutError && (
          <p className="mt-4 text-sm text-red-600" role="alert">
            {logoutError}
          </p>
        )}

        <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">Your dashboard</h2>
          <p className="mt-2 text-slate-600">
            Your Open Shelf account is ready.
          </p>
        </section>
      </div>
    </main>
  );


export default Dashboard;
