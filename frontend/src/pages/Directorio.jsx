import { Building2, ListFilter, MapPin } from 'lucide-react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Estado } from '../components/Estado.jsx';
import { Ficha } from '../components/Ficha.jsx';
import { useConsulta } from '../services/useConsulta.js';

// ========= FILTRAR Y MOSTRAR EL DIRECTORIO =========
export function Directorio() {
  const [filtros, setFiltros] = useSearchParams();
  const { state } = useLocation();
  const catalogos = useConsulta('/tramites/catalogos');
  const municipio = filtros.get('municipio') ?? '';
  const dependencia = filtros.get('dependencia') ?? '';
  const parametros = new URLSearchParams();
  if (municipio) parametros.set('municipio', municipio);
  if (dependencia) parametros.set('dependencia', dependencia);
  const listado = useConsulta(parametros.size ? `/tramites?${parametros}` : '/tramites');

  function cambiarFiltro(campo, valor) {
    setFiltros((actuales) => {
      const nuevos = new URLSearchParams(actuales);
      if (valor) nuevos.set(campo, valor);
      else nuevos.delete(campo);
      return nuevos;
    });
  }

  return (
    <div className="contenedor pagina">
      <div className="encabezado-pagina">
        <h1>Directorio de trámites</h1>
        <p>Elige un municipio o una dependencia para encontrar la ficha que necesitas.</p>
      </div>
      {state?.mensaje && <p className="aviso exito" role="status">{state.mensaje}</p>}
      <section className="filtros panel" aria-label="Filtros del directorio">
        <div className="filtros-titulo"><ListFilter size={20} aria-hidden="true" /> Filtrar trámites</div>
        <label className="campo">
          <span><MapPin size={15} /> Municipio</span>
          <select value={municipio} onChange={(evento) => cambiarFiltro('municipio', evento.target.value)} disabled={!catalogos.datos}>
            <option value="">Todos los municipios</option>
            {!catalogos.datos?.municipios.includes(municipio) && municipio && <option value={municipio}>{municipio}</option>}
            {catalogos.datos?.municipios.map((nombre) => <option key={nombre}>{nombre}</option>)}
          </select>
        </label>
        <label className="campo">
          <span><Building2 size={15} /> Dependencia</span>
          <select value={dependencia} onChange={(evento) => cambiarFiltro('dependencia', evento.target.value)} disabled={!catalogos.datos}>
            <option value="">Todas las dependencias</option>
            {!catalogos.datos?.dependencias.includes(dependencia) && dependencia && <option value={dependencia}>{dependencia}</option>}
            {catalogos.datos?.dependencias.map((nombre) => <option key={nombre}>{nombre}</option>)}
          </select>
        </label>
        <button className="boton boton-borde" type="button" disabled={!municipio && !dependencia} onClick={() => setFiltros({})}>
          Limpiar filtros
        </button>
      </section>
      {catalogos.error && <Estado error={catalogos.error} reintentar={catalogos.reintentar} />}
      {listado.datos && (
        <p className="total" role="status">{listado.datos.length} {listado.datos.length === 1 ? 'trámite' : 'trámites'}</p>
      )}
      <Estado {...listado} vacio={listado.datos?.length === 0 ? 'No hay trámites con estos filtros' : null} />
      {listado.datos?.length > 0 && (
        <div className="fichas">
          {listado.datos.map((tramite) => <Ficha key={tramite._id} tramite={tramite} />)}
        </div>
      )}
    </div>
  );
}
// ==================================================
