import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import '@fontsource-variable/montserrat';
import './estilos.css';
import { Marco } from './components/Marco.jsx';
import { RequiereSesion, Sesion } from './components/Sesion.jsx';
import { Inicio } from './pages/Inicio.jsx';
import { Directorio } from './pages/Directorio.jsx';
import { Detalle } from './pages/Detalle.jsx';
import { FormularioTramite } from './pages/FormularioTramite.jsx';
import { Cuenta } from './pages/Cuenta.jsx';
import { NoEncontrado } from './pages/NoEncontrado.jsx';
import { Usuarios } from './pages/Usuarios.jsx';
import { ActivarCuenta } from './pages/ActivarCuenta.jsx';

// ========= RUTAS DE LA APLICACIÓN =========
function Aplicacion() {
  return (
    <BrowserRouter>
      <Sesion>
        <Marco>
          <Routes>
            <Route index element={<Inicio />} />
            <Route path="tramites" element={<Directorio />} />
            <Route path="tramites/nuevo" element={<RequiereSesion><FormularioTramite /></RequiereSesion>} />
            <Route path="tramites/:id" element={<Detalle />} />
            <Route path="tramites/:id/editar" element={<RequiereSesion admin><FormularioTramite /></RequiereSesion>} />
            <Route path="login" element={<Cuenta />} />
            <Route path="registro" element={<Cuenta registro />} />
            <Route path="usuarios" element={<RequiereSesion admin><Usuarios /></RequiereSesion>} />
            <Route path="activar-cuenta" element={<ActivarCuenta />} />
            <Route path="*" element={<NoEncontrado />} />
          </Routes>
        </Marco>
      </Sesion>
    </BrowserRouter>
  );
}
// ==========================================

createRoot(document.getElementById('root')).render(<StrictMode><Aplicacion /></StrictMode>);
