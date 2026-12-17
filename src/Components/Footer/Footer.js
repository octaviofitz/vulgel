import React from 'react';

import logo from '../../IMG/Index/Isologo.webp';

import './footer.css';

function Footer() {
    return (
        <footer className='footer'>
          
            <div className='containerImg'>
                <img src={logo} className='logo' alt='VULGEL DUO' />
                     </div>

                <div className='containerTexto'>
                <a className="link nav-link" href="/#adsorbente">Adsorbente</a>
                <a className="link nav-link" href="/#evidencia">Evidencia</a>
                <a className="link nav-link" href="/#calidad">Calidad</a>
                <a className="link nav-link" href="/#marcas">Marcas</a>
                <a className="link nav-link" href="/#contacto">Contacto</a>
            </div>

            <p className='copy'>© <span suppressHydrationWarning>{new Date().getFullYear()}</span> MPSA · VULGEL DUO</p>

           {/*  <div className='galide'>
            <p className='texto'>Desarrollado por <a href='https://www.galide.com.ar' target='__blank' className='bold'>Galidé</a></p>
            </div> */}
           
        </footer>
    );
}

export default Footer;