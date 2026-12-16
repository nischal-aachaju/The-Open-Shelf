import React from 'react'
import Navbar from '../layout/Navbar'
import Footer from '../layout/Footer'
import Button from '../ui/Button'
import Container from '../layout/Container'
import Dashboard from '../../pages/Dashboard'

const Hero = () => {
    return (
        <div>
                <Navbar />
                <Dashboard/>
        </div>
    )
}

export default Hero
