import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcrypt';
import { ErrorHttp } from '../middleware/errores.js';
import { Usuario, normalizarCorreo, passwordValido } from '../models/Usuario.js';
import { enviarInvitacion } from '../services/correo.js';

const formatoCodigo = /^[a-f0-9]{64}$/;
const vigencia = 24 * 60 * 60 * 1000;

// ========= ADMINISTRAR USUARIOS =========
export async function listarUsuarios(_req, res) {
  const usuarios = await Usuario.find().select('correo rol invitacionVence').sort({ correo: 1 });

  res.set('Cache-Control', 'no-store').json({
    usuarios: usuarios.map(({ id, correo, rol, invitacionVence }) => ({
      id, correo, rol, invitacionVence,
    })),
  });
}

export async function invitarAdmin(req, res) {
  const base = origenInvitacion(req);
  const correo = normalizarCorreo(req.body?.correo);
  if (!correo) throw new ErrorHttp(400, 'Ingresa un correo válido.');

  const codigo = randomBytes(32).toString('hex');
  const invitacionVence = new Date(Date.now() + vigencia);
  const datos = { invitacionHash: huella(codigo), invitacionVence };

  const cuenta = await Usuario.findOneAndUpdate({ correo, rol: 'usuario' }, { $set: datos });
  if (!cuenta) {
    try {
      await Usuario.create({ correo, ...datos });
    } catch (error) {
      if (error.code !== 11000) throw error;
      throw new ErrorHttp(409, 'El correo ya es administrador o se acaba de registrar. Actualiza la lista.');
    }
  }

  // --- El fragmento no viaja en la petición que abre la página. ---
  const enlace = new URL('/activar-cuenta', base);
  enlace.hash = new URLSearchParams({ codigo }).toString();
  const entrega = await enviarInvitacion(correo, enlace.href);

  res.set('Cache-Control', 'no-store').status(201).json({
    correo, invitacionVence, entrega,
    ...(entrega === 'correo' ? {} : { enlace: enlace.href }),
  });
}
// ========================================

// ========= ACTIVAR UNA CUENTA =========
function origenInvitacion(req) {
  const origen = process.env.APP_URL || process.env.CORS_ORIGIN || 'http://localhost:5173';
  const base = URL.parse(origen);
  const esLocal = ['localhost', '127.0.0.1', '[::1]'].includes(base?.hostname);

  if (!base || !(base.protocol === 'https:' || (base.protocol === 'http:' && esLocal))) {
    throw new ErrorHttp(503, 'Configura una URL HTTPS para habilitar las invitaciones.');
  }
  if (base.protocol === 'https:' && !req.secure) {
    throw new ErrorHttp(403, 'Abre la página por HTTPS para continuar.');
  }

  return base;
}

function huella(codigo) {
  return createHash('sha256').update(codigo).digest('hex');
}

export async function activarCuenta(req, res) {
  origenInvitacion(req);
  const { codigo, password } = req.body ?? {};
  const mensaje = 'El enlace es inválido o venció. Pide una nueva invitación.';

  if (typeof codigo !== 'string' || !formatoCodigo.test(codigo)) throw new ErrorHttp(400, mensaje);
  if (!passwordValido(password)) {
    throw new ErrorHttp(400, 'La contraseña debe tener al menos 8 caracteres y máximo 72 bytes.');
  }

  const invitacion = { invitacionHash: huella(codigo), rol: 'usuario', invitacionVence: { $gt: new Date() } };
  if (!(await Usuario.exists(invitacion))) throw new ErrorHttp(400, mensaje);

  const passwordHash = await bcrypt.hash(password, 12);
  invitacion.invitacionVence.$gt = new Date();

  // --- Cambiar el rol, invalidar sesiones y consumir el enlace en una sola escritura. ---
  const cuenta = await Usuario.findOneAndUpdate(invitacion, {
    $set: { rol: 'admin', passwordHash },
    $unset: { invitacionHash: '', invitacionVence: '' },
    $inc: { versionSesion: 1 },
  });
  if (!cuenta) throw new ErrorHttp(400, mensaje);

  res.set('Cache-Control', 'no-store').status(204).end();
}
// ======================================
