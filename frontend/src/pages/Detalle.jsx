import { useRef, useState } from 'react';
import { ArrowLeft, Building2, Check, FileCheck, MapPin, Pencil, Trash2 } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Estado } from '../components/Estado.jsx';
import { mostrarCosto } from '../components/Ficha.jsx';
import { useSesion } from '../components/Sesion.jsx';
import { api } from '../services/api.js';
import { useConsulta } from '../services/useConsulta.js';
import { NoEncontrado } from './NoEncontrado.jsx';

// ========= CONSULTAR Y ELIMINAR UNA FICHA =========
export function Detalle() {
  const { id } = useParams();
  const { state } = useLocation();
  const { sesion } = useSesion();
  const navegar = useNavigate();
  const consulta = useConsulta(`/tramites/${id}`);
  const dialogo = useRef(null);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState('');

  async function eliminar() {
    setError('');
    setEliminando(true);
    try {
      await api(`/tramites/${id}`, { metodo: 'DELETE', token: sesion.token });
      navegar('/tramites', { replace: true, state: { mensaje: 'Trámite eliminado.' } });
    } catch (fallo) {
      setError(fallo.message);
      setEliminando(false);
    }
  }

  if (consulta.error?.estado === 404 || consulta.error?.estado === 400) return <NoEncontrado ficha />;

  const tramite = consulta.datos;
  const admin = sesion?.usuario.rol === 'admin';

  return (
    <div className="contenedor pagina">
      <Link className="regresar" to="/tramites"><ArrowLeft size={17} /> Volver al directorio</Link>
      {state?.mensaje && <p className="aviso exito" role="status">{state.mensaje}</p>}
      <Estado {...consulta} />
      {tramite && (
        <>
          <div className="encabezado-pagina">
            <div className="detalle-etiquetas">
              <span className="etiqueta"><MapPin size={15} /> {tramite.municipio}</span>
              <span className="etiqueta etiqueta-neutra"><Building2 size={15} /> {tramite.dependencia}</span>
            </div>
            <h1>{tramite.nombre}</h1>
            {tramite.descripcion && <p>{tramite.descripcion}</p>}
          </div>
          <div className="detalle-rejilla">
            <section className="panel detalle-requisitos">
              <h2><FileCheck size={24} aria-hidden="true" /> Requisitos</h2>
              <ul>
                {tramite.requisitos.map((requisito, indice) => (
                  <li key={indice}><Check size={19} aria-hidden="true" /><span>{requisito}</span></li>
                ))}
              </ul>
            </section>
            <aside className="panel detalle-costo">
              <h2>Costo</h2>
              <p>{mostrarCosto(tramite.costo)}</p>
              {admin && (
                <div className="detalle-acciones">
                  <Link className="boton boton-borde" to={`/tramites/${id}/editar`}><Pencil size={16} /> Editar ficha</Link>
                  <button className="boton boton-peligro" type="button" onClick={() => { setError(''); dialogo.current.showModal(); }}>
                    <Trash2 size={17} /> Eliminar
                  </button>
                </div>
              )}
            </aside>
          </div>
          {admin && (
            <dialog className="dialogo" ref={dialogo} aria-labelledby="titulo-eliminar"
              onCancel={(evento) => { if (eliminando) evento.preventDefault(); }}>
              <h2 id="titulo-eliminar">¿Eliminar esta ficha?</h2>
              <p>«{tramite.nombre}» dejará de aparecer en el directorio.</p>
              {error && <p className="aviso error" role="alert">{error}</p>}
              <div className="dialogo-acciones">
                <button className="boton boton-borde" type="button" autoFocus disabled={eliminando} onClick={() => dialogo.current.close()}>Cancelar</button>
                <button className="boton boton-primario" type="button" disabled={eliminando} onClick={eliminar}>
                  {eliminando ? 'Eliminando…' : 'Eliminar ficha'}
                </button>
              </div>
            </dialog>
          )}
        </>
      )}
    </div>
  );
}
// =================================================
