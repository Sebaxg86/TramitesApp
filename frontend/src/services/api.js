const apiUrl = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

// ========= CONSUMIR LA API =========
export async function api(ruta, { metodo = 'GET', datos, token, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (datos !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(`${apiUrl}${ruta}`, {
      method: metodo,
      headers,
      body: datos === undefined ? undefined : JSON.stringify(datos),
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('No se pudo conectar con el servidor.');
  }

  if (respuesta.status === 204) return null;
  const cuerpo = await respuesta.json().catch(() => null);

  if (!respuesta.ok || cuerpo === null) {
    const error = new Error(cuerpo?.mensaje ?? 'El servidor no pudo completar la solicitud.');
    error.estado = respuesta.status;
    throw error;
  }

  return cuerpo;
}
// ===================================
