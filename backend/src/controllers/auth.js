import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Usuario, normalizarCorreo, passwordValido } from '../models/Usuario.js';
import { ErrorHttp } from '../middleware/errores.js';

// ========= REGISTRAR E INICIAR SESIÓN =========
function datosPublicos({ id, correo, rol }) {
  return { id, correo, rol };
}

export async function registrar(req, res) {
  const { correo, password } = req.body ?? {};
  const correoNormalizado = normalizarCorreo(correo);

  if (!correoNormalizado) throw new ErrorHttp(400, 'Ingresa un correo válido.');
  if (!passwordValido(password)) {
    throw new ErrorHttp(400, 'La contraseña debe tener al menos 8 caracteres y máximo 72 bytes.');
  }

  // --- El registro público siempre crea una cuenta de usuario. ---
  const passwordHash = await bcrypt.hash(password, 12);
  const usuario = await Usuario.create({ correo: correoNormalizado, passwordHash });
  res.status(201).json({ usuario: datosPublicos(usuario) });
}

export async function iniciarSesion(req, res) {
  const { correo, password } = req.body ?? {};
  const correoNormalizado = normalizarCorreo(correo);

  if (!correoNormalizado || !passwordValido(password)) {
    throw new ErrorHttp(401, 'Correo o contraseña incorrectos.');
  }

  const usuario = await Usuario.findOne({ correo: correoNormalizado }).select('+passwordHash');
  if (!usuario?.passwordHash || !(await bcrypt.compare(password, usuario.passwordHash))) {
    throw new ErrorHttp(401, 'Correo o contraseña incorrectos.');
  }

  const token = jwt.sign({ version: usuario.versionSesion }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    subject: usuario.id,
    expiresIn: '2h',
  });

  res.json({ token, usuario: datosPublicos(usuario) });
}
// =============================================
