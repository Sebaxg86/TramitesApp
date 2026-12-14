import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { Usuario, normalizarCorreo, passwordValido } from './models/Usuario.js';

// ========= CREAR CUENTA ADMINISTRADORA =========
async function crearAdmin() {
  const { ADMIN_CORREO, ADMIN_PASSWORD, MONGODB_URI } = process.env;
  const correo = normalizarCorreo(ADMIN_CORREO);

  if (!MONGODB_URI) throw new Error('Configura MONGODB_URI en el entorno.');
  if (!correo || !passwordValido(ADMIN_PASSWORD)) {
    throw new Error('Configura ADMIN_CORREO y ADMIN_PASSWORD con datos válidos.');
  }

  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  await Usuario.init();

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await Usuario.create({ correo, passwordHash, rol: 'admin' });
  console.log(`Cuenta administradora creada: ${correo}`);
}

try {
  await crearAdmin();
} catch (error) {
  console.error(error.code === 11000 ? 'Ya existe una cuenta con ese correo.' : error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
// ==============================================
