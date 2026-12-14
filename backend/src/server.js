import mongoose from 'mongoose';
import { app } from './app.js';
import { Usuario } from './models/Usuario.js';

// ========= INICIAR LA API =========
async function iniciarServidor() {
  const { MONGODB_URI, JWT_SECRET, HOST = '127.0.0.1', PORT = '3000' } = process.env;

  if (!MONGODB_URI) throw new Error('Configura MONGODB_URI en el entorno.');
  if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET) < 32) {
    throw new Error('Configura JWT_SECRET con al menos 32 bytes.');
  }

  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  await Usuario.init();

  const servidor = app.listen(Number(PORT), HOST, () => {
    console.log(`API disponible en http://${HOST}:${servidor.address().port}`);
  });
  servidor.on('error', detenerConError);
}

async function detenerConError(error) {
  console.error(error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
}

iniciarServidor().catch(detenerConError);
// =======================================
