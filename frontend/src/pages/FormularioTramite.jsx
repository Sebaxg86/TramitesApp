import { useState } from 'react';
import { ArrowLeft, Check, LoaderCircle } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Estado } from '../components/Estado.jsx';
import { useSesion } from '../components/Sesion.jsx';
import { api } from '../services/api.js';
import { useConsulta } from '../services/useConsulta.js';
import { NoEncontrado } from './NoEncontrado.jsx';

const camposVacios = { nombre: '', municipio: '', dependencia: '', requisitos: '', costo: '', descripcion: '' };

// ========= DAR DE ALTA O EDITAR UNA FICHA =========
export function FormularioTramite() {
  const { id } = useParams();
  const catalogos = useConsulta('/tramites/catalogos');
  const ficha = useConsulta(id ? `/tramites/${id}` : null);

  if (ficha.error?.estado === 404 || ficha.error?.estado === 400) return <NoEncontrado ficha />;

  return (
    <div className="contenedor pagina pagina-formulario">
      <Link className="regresar" to={id ? `/tramites/${id}` : '/tramites'}><ArrowLeft size={17} /> {id ? 'Volver a la ficha' : 'Volver al directorio'}</Link>
      <div className="encabezado-pagina">
        <h1>{id ? 'Editar trámite' : 'Nuevo trámite'}</h1>
        <p>Completa los datos que se mostrarán en el directorio.</p>
      </div>
      <Estado {...catalogos} />
      <Estado {...ficha} />
      {catalogos.datos && (!id || ficha.datos) && <CamposTramite id={id} catalogos={catalogos.datos} tramite={ficha.datos} />}
    </div>
  );
}

function CamposTramite({ id, catalogos, tramite }) {
  const { sesion } = useSesion();
  const navegar = useNavigate();
  const [valores, setValores] = useState(() => tramite ? {
    nombre: tramite.nombre,
    municipio: tramite.municipio,
    dependencia: tramite.dependencia,
    requisitos: tramite.requisitos.join('\n'),
    costo: String(tramite.costo),
    descripcion: tramite.descripcion ?? '',
  } : camposVacios);
  const [error, setError] = useState('');
  const [pendiente, setPendiente] = useState(false);

  function cambiar(evento) {
    const { name, value } = evento.target;
    setValores((actuales) => ({ ...actuales, [name]: value }));
  }

  async function enviar(evento) {
    evento.preventDefault();
    setError('');
    const nombre = valores.nombre.trim();
    const requisitos = valores.requisitos.split('\n').map((linea) => linea.trim()).filter(Boolean);
    const costo = Number(valores.costo);

    if (!nombre || requisitos.length < 1 || requisitos.length > 30 ||
      requisitos.some((linea) => linea.length > 240) || valores.costo === '' || !Number.isFinite(costo) || costo < 0) {
      setError('Revisa el nombre, el costo y los requisitos. Puedes escribir hasta 30 requisitos de 240 caracteres cada uno.');
      return;
    }

    setPendiente(true);
    try {
      const guardado = await api(id ? `/tramites/${id}` : '/tramites', {
        metodo: id ? 'PUT' : 'POST',
        datos: { ...valores, nombre, requisitos, costo },
        token: sesion.token,
      });
      navegar(`/tramites/${guardado._id}`, {
        replace: true,
        state: { mensaje: id ? 'Cambios guardados.' : 'Trámite registrado.' },
      });
    } catch (fallo) {
      setError(fallo.message);
      setPendiente(false);
    }
  }

  return (
    <form className="panel formulario-tramite" onSubmit={enviar}>
      <div className="campos-rejilla">
        <label className="campo campo-ancho">
          Nombre del trámite
          <input name="nombre" value={valores.nombre} onChange={cambiar} maxLength={120} required />
        </label>
        <label className="campo">
          Municipio
          <select name="municipio" value={valores.municipio} onChange={cambiar} required>
            <option value="">Selecciona un municipio</option>
            {catalogos.municipios.map((nombre) => <option key={nombre}>{nombre}</option>)}
          </select>
        </label>
        <label className="campo">
          Dependencia
          <select name="dependencia" value={valores.dependencia} onChange={cambiar} required>
            <option value="">Selecciona una dependencia</option>
            {catalogos.dependencias.map((nombre) => <option key={nombre}>{nombre}</option>)}
          </select>
        </label>
        <label className="campo">
          Costo en MXN
          <input type="number" name="costo" min="0" step="any" value={valores.costo} onChange={cambiar} required />
          <small className="ayuda">Escribe 0 si es gratuito.</small>
        </label>
        <label className="campo campo-ancho">
          Requisitos
          <textarea name="requisitos" rows={4} value={valores.requisitos} onChange={cambiar} required />
          <small className="ayuda">Escribe un requisito por línea.</small>
        </label>
        <label className="campo campo-ancho">
          <span>Descripción <small className="ayuda">(opcional)</small></span>
          <textarea name="descripcion" rows={3} value={valores.descripcion} onChange={cambiar} maxLength={1000} />
        </label>
      </div>
      {error && <p className="aviso error" role="alert">{error}</p>}
      <div className="formulario-acciones">
        <Link className="boton boton-borde" to={id ? `/tramites/${id}` : '/tramites'}>Cancelar</Link>
        <button className="boton boton-primario" type="submit" disabled={pendiente}>
          {pendiente ? <LoaderCircle className="giro" size={18} /> : <Check size={18} />}
          {pendiente ? 'Guardando…' : id ? 'Guardar cambios' : 'Registrar trámite'}
        </button>
      </div>
    </form>
  );
}
// =================================================
