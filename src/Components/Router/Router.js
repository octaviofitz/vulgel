import React from 'react';

import NavBar from '../../Components/NavBar/NavBar';
import Footer from '../../Components/Footer/Footer';
import Home from '../../Components/Home/Home';
import WhatsappBoton from '../../Components/Utilidades/WhatsappBoton/WhatsappBoton';

import './router.css';

// El sitio es una sola página: no hace falta un router
function Router() {
    return (
        <>
            <NavBar />
            <div className='body'>
            <Home />
            <Footer />
            <WhatsappBoton />
            </div>
        </>
    );
}

export default Router;
