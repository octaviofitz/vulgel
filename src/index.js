import 'bootstrap/dist/css/bootstrap.min.css';
import '@fontsource/saira-condensed/700.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const contenedor = document.getElementById('root');
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Si el HTML ya viene prerenderizado (build de producción), React lo reutiliza en lugar de dibujarlo de cero
if (contenedor.hasChildNodes()) {
  ReactDOM.hydrateRoot(contenedor, app);
} else {
  ReactDOM.createRoot(contenedor).render(app);
}
