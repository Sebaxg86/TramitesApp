import { useRef, useState } from 'react';
import { Copy, MailPlus, ShieldCheck, UsersRound } from 'lucide-react';
import { Estado } from '../components/Estado.jsx';
import { useSesion } from '../components/Sesion.jsx';
import { api } from '../services/api.js';
import { useConsulta } from '../services/useConsulta.js';

// ========= GESTIONAR CUENTAS E INVITACIONES =========
export function Usuarios() {
  const { sesion, cerrar } = useSesion();
  const consulta = useConsulta('/usuarios', sesion.token);
  const campoCorreo = useRef(null);
  const campoEnlace = useRef(null);
  const [correo, setCorreo] = useState('');
  const [invitacion, setInvitacion] = useState(null);
  const [copiado, setCopiado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  async function invitar(evento) {
    evento.preventDefault();
    setError('');
    setInvitacion(null);
    setCopiado(false);
    setEnviando(true);
    try {
      const nueva = await api('/usuarios/invitaciones', { metodo: 'POST', datos: { correo }, token: sesion.token });
      setInvitacion(nueva);
      setCorreo('');
      consulta.reintentar();
    } catch (fallo) {
      if (fallo.estado === 401) cerrar();
      else setError(fallo.message);
    } finally {
      setEnviando(false);
    }
  }

  async function copiarEnlace() {
    try {
      await navigator.clipboard.writeText(invitacion.enlace);
      setCopiado(true);
    } catch {
      campoEnlace.current?.focus();
      campoEnlace.current?.select();
    }
  }

  function prepararReenvio(correoPendiente) {
    setCorreo(correoPendiente);
    campoCorreo.current?.focus();
  }

  return (
    <div className="contenedor pagina">
      <header className="encabezado-pagina">
        <div className="detalle-etiquetas">
          <span className="etiqueta etiqueta-admin"><ShieldCheck size={15} /> Administración</span>
        </div>
        <h1>Gestión de usuarios</h1>
        <p>Consulta las cuentas del directorio e invita a otros administradores.</p>
      </header>

      <section className="panel usuarios-panel">
        <h2><MailPlus size={21} aria-hidden="true" /> Invitar administrador</h2>
        <p>La persona elegirá su contraseña al abrir el enlace. La invitación dura 24 horas.</p>
        <form className="form-invitacion" onSubmit={invitar}>
          <label className="campo">
            Correo de la persona invitada
            <input ref={campoCorreo} type="email" maxLength={254} value={correo} onChange={(evento) => setCorreo(evento.target.value)} required />
          </label>
          <button className="boton boton-primario" type="submit" disabled={enviando}>
            {enviando ? 'Preparando…' : 'Generar invitación'}
          </button>
        </form>
        {error && <p className="aviso error" role="alert">{error}</p>}
        {invitacion?.entrega === 'correo' && <p className="aviso exito" role="status">Invitación enviada a {invitacion.correo}.</p>}
        {invitacion?.enlace && (
          <div className="invitacion-resultado">
            <p role="status">
              {invitacion.entrega === 'error'
                ? `Falló el envío a ${invitacion.correo}. Puedes compartir el enlace por privado.`
                : `Invitación lista para ${invitacion.correo}. Comparte el enlace por privado.`}
            </p>
            <div className="form-invitacion">
              <label className="campo">
                Enlace de activación
                <input ref={campoEnlace} value={invitacion.enlace} readOnly onFocus={(evento) => evento.target.select()} />
              </label>
              <button className="boton boton-borde" type="button" onClick={copiarEnlace}><Copy size={16} /> {copiado ? 'Enlace copiado' : 'Copiar enlace'}</button>
            </div>
          </div>
        )}
      </section>

      <section className="panel usuarios-panel" aria-labelledby="titulo-cuentas">
        <h2 id="titulo-cuentas"><UsersRound size={21} aria-hidden="true" /> Cuentas del directorio</h2>
        <Estado {...consulta} />
        {consulta.datos && <TablaUsuarios usuarios={consulta.datos.usuarios} prepararReenvio={prepararReenvio} />}
      </section>
    </div>
  );
}

function TablaUsuarios({ usuarios, prepararReenvio }) {
  const hoy = Date.now();

  return (
    <div className="tabla-contenedor">
      <table className="tabla-usuarios">
        <thead><tr><th scope="col">Correo</th><th scope="col">Rol</th><th scope="col">Invitación</th><th scope="col">Acción</th></tr></thead>
        <tbody>
          {usuarios.map(({ id, correo, rol, invitacionVence }) => (
            <tr key={id}>
              <td>{correo}</td>
              <td><span className={rol === 'admin' ? 'etiqueta etiqueta-admin' : 'etiqueta'}>{rol === 'admin' ? 'Administrador' : 'Usuario'}</span></td>
              <td>{invitacionVence ? (Date.parse(invitacionVence) > hoy ? 'Pendiente' : 'Vencida') : '—'}</td>
              <td>{invitacionVence && (
                <button className="boton boton-borde" type="button" onClick={() => prepararReenvio(correo)}>
                  Preparar otro enlace
                </button>
              )}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
// ====================================================
