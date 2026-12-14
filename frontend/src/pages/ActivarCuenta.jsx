import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSesion } from '../components/Sesion.jsx';
import { api } from '../services/api.js';

// ========= ELEGIR LA CONTRASEÑA DE ADMIN =========
export function ActivarCuenta() {
  const { hash } = useLocation();
  const { cerrar } = useSesion();
  const navegar = useNavigate();
  const codigo = new URLSearchParams(hash.slice(1)).get('codigo');
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [pendiente, setPendiente] = useState(false);
  const [error, setError] = useState('');

  async function activar(evento) {
    evento.preventDefault();
    setError('');
    if (password !== confirmacion) {
      setError('Las contraseñas deben coincidir.');
      return;
    }
    if (new TextEncoder().encode(password).length > 72) {
      setError('La contraseña es demasiado larga.');
      return;
    }

    setPendiente(true);
    try {
      await api('/auth/activar', { metodo: 'POST', datos: { codigo, password } });
      cerrar();
      navegar('/login', { replace: true, state: { mensaje: 'Tu cuenta administradora está lista. Inicia sesión con tu nueva contraseña.' } });
    } catch (fallo) {
      setError(fallo.message);
      setPendiente(false);
    }
  }

  return (
    <div className="contenedor pagina cuenta">
      <section className="panel cuenta-panel">
        <span className="icono-seccion"><ShieldCheck size={24} aria-hidden="true" /></span>
        <h1>Activar cuenta administradora</h1>
        {/^[a-f0-9]{64}$/.test(codigo ?? '') ? (
          <>
            <p className="cuenta-texto">Elige una contraseña de al menos 8 caracteres para iniciar sesión.</p>
            <form className="cuenta-formulario" onSubmit={activar}>
              <label className="campo">
                Nueva contraseña
                <input type="password" minLength={8} autoComplete="new-password" value={password} onChange={(evento) => setPassword(evento.target.value)} required />
              </label>
              <label className="campo">
                Confirmar contraseña
                <input type="password" minLength={8} autoComplete="new-password" value={confirmacion} onChange={(evento) => setConfirmacion(evento.target.value)} required />
              </label>
              {error && <p className="aviso error" role="alert">{error}</p>}
              <button className="boton boton-primario" type="submit" disabled={pendiente}>
                {pendiente ? 'Activando…' : 'Activar cuenta'}
              </button>
            </form>
          </>
        ) : <p className="aviso error" role="alert">Abre el enlace que te compartió un administrador para continuar.</p>}
        <p className="cuenta-alternativa"><Link to="/login">Volver a iniciar sesión</Link></p>
      </section>
    </div>
  );
}
// ================================================
