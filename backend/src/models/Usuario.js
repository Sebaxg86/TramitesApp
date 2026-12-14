import mongoose from 'mongoose';

const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const usuarioSchema = new mongoose.Schema({
  correo: { type: String, required: true, trim: true, lowercase: true, unique: true },
  passwordHash: { type: String, select: false },
  rol: { type: String, enum: ['usuario', 'admin'], default: 'usuario', required: true },
  invitacionHash: { type: String, select: false, unique: true, sparse: true },
  invitacionVence: Date,
  versionSesion: { type: Number, default: 0 },
}, { timestamps: true, versionKey: false });

export const Usuario = mongoose.model('Usuario', usuarioSchema);

// ========= VALIDAR CUENTAS =========
export function normalizarCorreo(correo) {
  if (typeof correo !== 'string') return null;

  const limpio = correo.trim().toLowerCase();
  return limpio.length <= 254 && formatoCorreo.test(limpio) ? limpio : null;
}

export function passwordValido(password) {
  return typeof password === 'string' && password.length >= 8 && Buffer.byteLength(password) <= 72;
}
// ====================================
