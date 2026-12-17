import { useRef, useState } from 'react';
import Logo from '../../IMG/Index/Logo.webp';

import './navBar.css';

const enlaces = [
  { href: '#adsorbente', texto: 'Adsorbente' },
  { href: '#evidencia', texto: 'Evidencia' },
  { href: '#calidad', texto: 'Calidad' },
  { href: '#marcas', texto: 'Marcas' },
  { href: '#contacto', texto: 'Contacto', boton: true },
];

const DURACION = 350; // la misma transición de apertura que usa Bootstrap

// Menú con las clases de Bootstrap, sin la librería react-bootstrap: abre y cierra el menú en celulares
function NavBar() {
  const [abierto, setAbierto] = useState(false);
  const panel = useRef(null);
  const animando = useRef(false);

  const alternar = () => {
    const el = panel.current;
    if (!el || animando.current) return;
    animando.current = true;
    const abrir = !abierto;
    setAbierto(abrir);

    if (abrir) {
      el.classList.remove('collapse');
      el.classList.add('collapsing');
      el.style.height = '0px';
      requestAnimationFrame(() => { el.style.height = `${el.scrollHeight}px`; });
    } else {
      el.style.height = `${el.getBoundingClientRect().height}px`;
      void el.offsetHeight; // fuerza el cálculo antes de animar
      el.classList.add('collapsing');
      el.classList.remove('collapse', 'show');
      requestAnimationFrame(() => { el.style.height = '0px'; });
    }

    setTimeout(() => {
      el.classList.remove('collapsing');
      el.classList.add('collapse');
      if (abrir) el.classList.add('show');
      el.style.height = '';
      animando.current = false;
    }, DURACION);
  };

  return (
    <nav className="navBar navbar navbar-expand-lg navbar-light sticky-top">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} className="container">
        {/* Logo a la izquierda */}
        <a href="#home" style={{ flexShrink: 0 }} className="navbar-brand">
          <img src={Logo} className="logo" alt="VULGEL DUO" />
        </a>

        <button
          aria-controls="basic-navbar-nav"
          aria-expanded={abierto}
          type="button"
          aria-label="Abrir o cerrar el menú"
          className={`navbar-toggler${abierto ? '' : ' collapsed'}`}
          onClick={alternar}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="navbar-collapse collapse" id="basic-navbar-nav" ref={panel}>
          <div className="d-flex w-100 justify-content-lg-end navbar-nav">
            {enlaces.map(({ href, texto, boton }) => (
              <a key={href} href={href} className={`link${boton ? ' botonNav' : ''} nav-link`}>{texto}</a>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default NavBar;
