import { useEffect, useState } from 'react';
import { api } from './api.js';

// ========= CONSULTAR CON CANCELACIÓN =========
export function useConsulta(ruta) {
  const [intento, setIntento] = useState(0);
  const [respuesta, setRespuesta] = useState(null);
  const vigente = respuesta?.ruta === ruta && respuesta.intento === intento;

  useEffect(() => {
    if (!ruta) return;

    const controlador = new AbortController();
    api(ruta, { signal: controlador.signal })
      .then((datos) => setRespuesta({ ruta, intento, datos }))
      .catch((error) => {
        if (!controlador.signal.aborted) setRespuesta({ ruta, intento, error });
      });

    return () => controlador.abort();
  }, [ruta, intento]);

  return {
    datos: vigente ? respuesta.datos : null,
    error: vigente ? respuesta.error : null,
    cargando: Boolean(ruta) && !vigente,
    reintentar: () => setIntento((actual) => actual + 1),
  };
}
// =============================================
