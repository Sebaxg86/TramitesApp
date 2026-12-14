// ========= RESPUESTAS DE ERROR =========
export class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

export function rutaNoEncontrada(_req, _res, next) {
  next(new ErrorHttp(404, 'Ruta no encontrada.'));
}

export function manejarError(error, _req, res, next) {
  if (res.headersSent) return next(error);

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'El cuerpo de la petición debe ser JSON válido.' });
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({ mensaje: 'El cuerpo de la petición es demasiado grande.' });
  }

  if (error.code === 11000) {
    return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese correo.' });
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({ mensaje: 'Revisa los datos del formulario.' });
  }

  if (error instanceof ErrorHttp) {
    return res.status(error.status).json({ mensaje: error.message });
  }

  console.error(error);
  return res.status(500).json({ mensaje: 'Ocurrió un error en el servidor.' });
}
// =======================================
