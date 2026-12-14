import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Landmark } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useSesion } from '../components/Sesion.jsx';
import { api } from '../services/api.js';

// ========= REGISTRARSE E INICIAR SESIÓN =========
export function Cuenta({ registro = false }) {
  const { sesion, iniciar } = useSesion();
  const { state } = useLocation();
  const navegar = useNavigate();
  const [correo, setCorreo] = useState(state?.correo ?? '');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [pendiente, setPendiente] = useState(false);
  const [error, setError] = useState('');
  const destino = state?.volverA ?? '/tramites';
  const titulo = registro ? 'Crear cuenta' : 'Iniciar sesión';

  if (sesion) return <Navigate to={destino} replace />;

  async function enviar(evento) {
    evento.preventDefault();
    setError('');
    if (new TextEncoder().encode(password).length > 72) {
      setError('La contraseña es demasiado larga.');
      return;
    }

    setPendiente(true);
    try {
      if (registro) {
        await api('/auth/register', { metodo: 'POST', datos: { correo, password } });
        navegar('/login', { replace: true, state: { volverA: destino, correo, mensaje: 'Tu cuenta está lista. Inicia sesión para continuar.' } });
      } else {
        iniciar(await api('/auth/login', { metodo: 'POST', datos: { correo, password } }));
        navegar(destino, { replace: true });
      }
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setPendiente(false);
    }
  }

  return (
    <div className="contenedor pagina cuenta">
      <section className="panel cuenta-panel">
        <span className="icono-seccion"><Landmark size={24} aria-hidden="true" /></span>
        <h1>{titulo}</h1>
        <p className="cuenta-texto">{registro ? 'Regístrate para dar de alta fichas en el directorio.' : 'Accede a tu cuenta para gestionar fichas de trámites.'}</p>
        {state?.mensaje && <p className="aviso exito" role="status">{state.mensaje}</p>}
        <form className="cuenta-formulario" onSubmit={enviar}>
          <label className="campo">
            Correo electrónico
            <input type="email" value={correo}
              onChange={(evento) => setCorreo(evento.target.value)} autoComplete="email" maxLength={254} required />
          </label>
          <label className="campo">
            Contraseña
            <span className="entrada-clave">
              <input type={visible ? 'text' : 'password'} value={password}
                onChange={(evento) => setPassword(evento.target.value)} minLength={8}
                autoComplete={registro ? 'new-password' : 'current-password'} required />
              <button type="button" aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setVisible(!visible)}>
                {visible ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </span>
          </label>
          {registro && <p className="ayuda">Usa al menos 8 caracteres.</p>}
          {error && <p className="aviso error" role="alert">{error}</p>}
          <button className="boton boton-primario" type="submit" disabled={pendiente}>
            {pendiente ? 'Enviando…' : titulo} <ArrowRight size={18} />
          </button>
        </form>
        <p className="cuenta-alternativa">
          {registro ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
          <Link to={registro ? '/login' : '/registro'} state={{ volverA: destino }}>{registro ? 'Inicia sesión' : 'Regístrate'}</Link>
        </p>
      </section>
    </div>
  );
}
// ================================================
