import { useState } from 'react'

const searchTypes = ['Omni', 'Title', 'Author', 'ISBN']
const trendingTags = ['Fiction', 'Philosophy & Essay', 'South Asian History', 'Science & Tech']

export default function Hero() {
  const [searchType, setSearchType] = useState('Title')
  const [query, setQuery] = useState('the')

  function handleSubmit(event) {
    event.preventDefault()
  }

  return (
    <main className="min-h-[calc(100vh-4.5rem)] bg-[#fff9f6] px-4 py-8 sm:px-8">
      <section className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-197.5 flex-col overflow-hidden rounded-b-xl bg-white shadow-[0_1px_12px_rgba(87,53,36,0.04)]">
        <div className="flex flex-1 flex-col items-center px-5 pb-14 pt-16 text-center sm:px-10 sm:pt-20">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f6e9e1] text-xl text-[#9d4d2b]" aria-hidden="true">♧</div>
          <h1 className="mt-5 max-w-140 font-serif text-4xl font-bold leading-[1.08] tracking-[-1.5px] text-[#211a16] sm:text-[38px]">
            Find Any Book in
            <br />
            Your Local Libraries
          </h1>
          <p className="mt-4 max-w-[470px] text-sm leading-6 text-[#63554e] sm:text-[13px]">
            Explore millions of physical books from partnered community libraries, university archives, and public reading rooms. Check real-time shelf status or reserve for pickup.
          </p>

          <form className="mt-7 w-full max-w-[460px]" onSubmit={handleSubmit}>
            <div className="rounded-[26px] bg-white p-2 shadow-[0_8px_18px_rgba(63,41,30,0.14)] ring-1 ring-[#f1ece8]">
              <div className="flex items-center gap-1 border-b border-[#f2ece9] px-2 pb-2 text-[10px] text-[#5f5149]">
                {searchTypes.map((type) => (
                  <button key={type} type="button" className={`rounded-full px-3 py-1.5 transition-colors ${searchType === type ? 'bg-[#9d4d2b] font-semibold text-white' : 'hover:bg-[#f8eee9]'}`} onClick={() => setSearchType(type)}>{type}</button>
                ))}
                <span className="ml-auto rounded-full bg-[#fff3eb] px-2.5 py-1.5 text-[9px] text-[#8c4a28]">⌖ Near Patan &amp; KTM (&lt;5km)</span>
              </div>
              <div className="flex items-center gap-2 px-2 py-1.5">
                <span className="text-base text-[#86766e]" aria-hidden="true">⌕</span>
                <input className="min-w-0 flex-1 border-0 bg-transparent text-sm text-[#30251f] outline-none placeholder:text-[#9b8d85]" aria-label={`Search by ${searchType}`} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search by ${searchType.toLowerCase()}`} />
                <button type="submit" className="rounded-lg bg-[#9d4d2b] px-5 py-2 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-[#843d21]">Search <span aria-hidden="true">→</span></button>
              </div>
            </div>
          </form>

          <div className="mt-4 flex w-full max-w-[460px] flex-wrap items-center justify-center gap-1.5 text-[9px] text-[#76675f]">
            <span className="mr-1 uppercase tracking-wide">Trending tags:</span>
            {trendingTags.map((tag) => (
              <button key={tag} type="button" className="rounded-md bg-[#fff1e9] px-2.5 py-1.5 text-[#5d4c43] hover:bg-[#f8e2d7]" onClick={() => setQuery(tag)}>{tag}</button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-1.5 text-[9px]">
            <span className="rounded-md bg-[#dceede] px-2.5 py-1.5 text-[#527257]">● Available Right Now</span>
            <span className="rounded-md bg-[#fff1e9] px-2.5 py-1.5 text-[#5d4c43]">Borrowable (Take Home)</span>
            <span className="rounded-md bg-[#fff1e9] px-2.5 py-1.5 text-[#5d4c43]">In-Library Reading Only</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-y-5 bg-[#fff0e8] px-5 py-5 text-center sm:grid-cols-4 sm:gap-0">
          <Stat value="142,850+" label="Catalogued physical volumes" />
          <Stat value="18" label="Active valley reading rooms" />
          <Stat value="96.4%" label="Same-day courier pickup" />
          <Stat value="Free" label="Patron access & discovery" />
        </div>
      </section>
    </main>
  )
}

function Stat({ value, label }) {
  return (
    <div className="px-2">
      <p className="font-serif text-xl font-bold text-[#9d4d2b]">{value}</p>
      <p className="mt-1 text-[8px] uppercase tracking-wide text-[#68584f]">{label}</p>
    </div>
  )
}
