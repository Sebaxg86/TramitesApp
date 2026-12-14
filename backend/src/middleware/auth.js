import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { Usuario } from '../models/Usuario.js';
import { ErrorHttp } from './errores.js';

// ========= PROTEGER RUTAS =========
export async function autenticar(req, _res, next) {
  const token = req.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) throw new ErrorHttp(401, 'Inicia sesión para continuar.');

  let datos;
  try {
    datos = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new ErrorHttp(401, 'La sesión expiró o no es válida.');
  }

  if (!mongoose.isObjectIdOrHexString(datos?.sub)) {
    throw new ErrorHttp(401, 'La sesión no es válida.');
  }

  // --- Consultar el rol vigente antes de autorizar la operación. ---
  const usuario = await Usuario.findById(datos.sub);
  if (!usuario || (datos.version ?? 0) !== usuario.versionSesion) {
    throw new ErrorHttp(401, 'La sesión no es válida.');
  }

  req.usuario = usuario;
  next();
}

export function soloAdmin(req, _res, next) {
  if (req.usuario.rol !== 'admin') {
    throw new ErrorHttp(403, 'Esta operación requiere una cuenta administradora.');
  }

  next();
}
// ===================================
