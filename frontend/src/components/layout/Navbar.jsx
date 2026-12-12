import React from 'react'
import Container from './Container'
import Button from '../ui/Button'

const Navbar = () => {
  const mbl_navbar=()=>{
    
  }
  return (
    <div className='h-14 w-full px-5 py-2 bg-navbar flex flex-row justify-between' >
      <img className='h-12 ' src="https://res.cloudinary.com/csazkg1q/image/upload/f_auto,q_auto/theopenshelflogo.png" alt="The Open shelf" />
      <div className=' flex gap-3'>
        <Button variant='light' children={"Sign Up"} />
        <button className='h-12' onClick={mbl_navbar}>
          <img className='h-8' src="src\assets\menu.png" alt="menu" />
        </button>
      </div>
    </div>
  )
}

export default Navbar
