import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const Contexto = createContext(null);
const clave = 'tramites.sesion';

// ========= MANTENER LA SESIÓN =========
function vencimiento(token) {
  const segmento = token.split('.')[1];
  const contenido = atob(segmento.replace(/-/g, '+').replace(/_/g, '/'));
  return JSON.parse(contenido).exp * 1000;
}

function leerSesion() {
  try {
    const guardada = JSON.parse(sessionStorage.getItem(clave));
    if (guardada?.usuario && vencimiento(guardada.token) > Date.now()) return guardada;
  } catch {
    // --- Una sesión mal guardada se descarta al abrir la aplicación. ---
  }

  return null;
}

export function Sesion({ children }) {
  const [sesion, setSesion] = useState(leerSesion);

  useEffect(() => {
    if (!sesion) {
      sessionStorage.removeItem(clave);
      return;
    }

    sessionStorage.setItem(clave, JSON.stringify(sesion));
    const temporizador = setTimeout(() => setSesion(null), vencimiento(sesion.token) - Date.now());
    return () => clearTimeout(temporizador);
  }, [sesion]);

  return (
    <Contexto.Provider value={{
      sesion,
      iniciar: setSesion,
      cerrar: () => setSesion(null),
    }}>
      {children}
    </Contexto.Provider>
  );
}

export function useSesion() {
  return useContext(Contexto);
}

export function RequiereSesion({ admin = false, children }) {
  const { sesion } = useSesion();
  const { pathname, search } = useLocation();

  if (!sesion) return <Navigate to="/login" replace state={{ volverA: pathname + search }} />;
  if (admin && sesion.usuario.rol !== 'admin') return <Navigate to="/tramites" replace />;

  return children;
}
// ======================================
