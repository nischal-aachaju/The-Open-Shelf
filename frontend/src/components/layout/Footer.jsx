const Footer = () => {
  const year = new Date().getFullYear()

  return (
    <footer className='border-t border-[#eaded7] bg-[#fffaf7] px-5 py-7 text-[#6b5c54] sm:px-8'>
      <div className='mx-auto flex max-w-6xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <p className='font-serif text-base font-bold text-[#211a16]'>The Open Shelf</p>
          <p className='mt-1 text-xs'>Community library network for curious readers.</p>
        </div>
        <nav className='flex flex-wrap gap-x-5 gap-y-2 text-xs' aria-label='Footer navigation'>
          <a className='hover:text-[#9d4d2b]' href='#about'>About</a>
          <a className='hover:text-[#9d4d2b]' href='#libraries'>Libraries</a>
          <a className='hover:text-[#9d4d2b]' href='#help'>Help &amp; support</a>
          <a className='hover:text-[#9d4d2b]' href='#privacy'>Privacy</a>
        </nav>
        <p className='text-xs sm:text-right'>© {year} The Open Shelf</p>
      </div>
    </footer>
  )
}

export default Footer
