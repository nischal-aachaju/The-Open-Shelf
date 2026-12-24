import Button from '../ui/Button'
import { Link } from 'react-router-dom'

const Navbar = () => {
  const mbl_navbar=()=>{
    
  }
  return (
    <div className='h-14 w-full px-5 py-2 bg-navbar flex flex-row justify-between' >
      <img className='h-12 ' src="https://res.cloudinary.com/csazkg1q/image/upload/f_auto,q_auto/theopenshelflogo.png" alt="The Open shelf" />
      <div className=' flex gap-3'>
        <Button as={Link} to="/login" variant='light'>Log in</Button>
        <Button as={Link} to="/register" variant='light'>Sign up</Button>
        <button className='h-12' onClick={mbl_navbar}>
          <img className='h-8' src="src\assets\menu.png" alt="menu" />
        </button>
      </div>
    </div>
  )
}

export default Navbar
