import React from 'react';

import BannerIMG from '../../IMG/Index/Banner.webp';
import Banner1280 from '../../IMG/Index/Banner-1280.webp';
import BannerMovil from '../../IMG/Index/Banner-movil.webp';

import './header.css';

function Header() {
    return (
        <section className='header'>
            {/* Cada pantalla descarga solo la versión de la foto que necesita */}
            <picture>
                <source media='(max-width: 767px)' srcSet={BannerMovil} width='720' height='1161' />
                <img
                    src={BannerIMG}
                    srcSet={`${Banner1280} 1280w, ${BannerIMG} 2000w`}
                    sizes='100vw'
                    width='2000'
                    height='924'
                    className='banner'
                    alt='Cantera de bentonita sódica en la Patagonia'
                    fetchpriority='high'
                />
            </picture>
            <div className='copia'>
                <h1 className='titulo'><span className='mascara'><span className='linea'>VULGEL DUO</span></span></h1>
                <h2 className='subitutlo'>Secuestrante de Micotoxinas y Aglutinante Natural de Alto Rendimiento para Bovinos y Otras Especies</h2>
                <p className='especies'>Bovinos · Aves · Cerdos · Equinos · Peces</p>
                <a href="#contacto" className='nav-link'><button type='button' className='button-compra-bentonita btn btn-secondary btn-lg'>
                    <span>CONSULTAR</span><span className='flechaBoton' aria-hidden='true'>→</span>
                </button></a>
            </div>
        </section>
    );
}

export default Header;
