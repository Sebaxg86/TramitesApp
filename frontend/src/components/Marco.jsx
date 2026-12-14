import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Landmark, LogIn, LogOut, Plus, ShieldCheck } from 'lucide-react';
import { useSesion } from './Sesion.jsx';

// ========= NAVEGACIÓN Y PIE DE PÁGINA =========
export function Marco({ children }) {
  const { sesion, cerrar } = useSesion();
  const admin = sesion?.usuario.rol === 'admin';
  const { pathname } = useLocation();
  const contenido = useRef(null);
  const rutaAnterior = useRef(pathname);

  useEffect(() => {
    if (rutaAnterior.current === pathname) return;
    rutaAnterior.current = pathname;
    window.scrollTo(0, 0);
    contenido.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      <a className="salto" href="#contenido">Saltar al contenido</a>
      <header className="cabecera">
        <div className="contenedor cabecera-interior">
          <Link className="marca" to="/" aria-label="Trámites municipales, inicio">
            <span className="marca-icono"><Landmark size={22} aria-hidden="true" /></span>
            <span>Trámites municipales<small>Comarca Lagunera</small></span>
          </Link>
          <nav className="navegacion" aria-label="Navegación principal">
            <NavLink to="/" end>Inicio</NavLink>
            <NavLink to="/tramites">Directorio</NavLink>
            {admin && <NavLink to="/usuarios">Usuarios</NavLink>}
          </nav>
          <div className="cabecera-acciones">
            {sesion ? (
              <>
                {admin && <span className="etiqueta etiqueta-admin"><ShieldCheck size={14} /> Admin</span>}
                <Link className="boton boton-primario" to="/tramites/nuevo"><Plus size={17} /> Nuevo trámite</Link>
                <button className="boton boton-icono" type="button" onClick={cerrar} aria-label="Cerrar sesión" title="Cerrar sesión">
                  <LogOut size={19} aria-hidden="true" />
                </button>
              </>
            ) : (
              <Link className="boton boton-borde" to="/login"><LogIn size={17} /> Iniciar sesión</Link>
            )}
          </div>
        </div>
      </header>
      <main className="principal" id="contenido" tabIndex={-1} ref={contenido}>
        <div className="entrada" key={pathname}>{children}</div>
      </main>
      <footer className="pie">
        <div className="contenedor pie-interior">
          <span><Landmark size={17} aria-hidden="true" /> Trámites municipales</span>
          <span>Proyecto académico · Full Stack I</span>
        </div>
      </footer>
    </>
  );
}
// ==============================================
