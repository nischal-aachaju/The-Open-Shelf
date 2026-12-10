import React from 'react'
import Navbar from '../layout/Navbar'
import Footer from '../layout/Footer'
import Button from '../ui/Button'
import Container from '../layout/Container'

const Hero = () => {
    return (
        <div>
            <Container>
                <Navbar />
                hero section
                <Button as="a" href="#features" variant="outline">
                    See features
                </Button>
                <Footer />
            </Container>
        </div>
    )
}

export default Hero
