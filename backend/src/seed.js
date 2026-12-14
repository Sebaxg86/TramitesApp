import mongoose from 'mongoose';
import { Tramite } from './models/Tramite.js';

const descripcion = 'Ficha ficticia para la demostración escolar. Consulta los requisitos y tarifas vigentes con la dependencia.';

const tramites = [
  {
    _id: '161200000000000000000001',
    nombre: 'Pago de predial',
    municipio: 'Torreón',
    dependencia: 'Tesorería Municipal',
    requisitos: ['Clave catastral', 'Identificación oficial'],
    costo: 0,
  },
  {
    _id: '161200000000000000000002',
    nombre: 'Licencia de construcción menor',
    municipio: 'Torreón',
    dependencia: 'Desarrollo Urbano',
    requisitos: ['Identificación oficial', 'Croquis de la obra'],
    costo: 350,
  },
  {
    _id: '161200000000000000000003',
    nombre: 'Reporte de alumbrado público',
    municipio: 'Gómez Palacio',
    dependencia: 'Servicios Públicos',
    requisitos: ['Calle y número de referencia', 'Ubicación de la luminaria'],
    costo: 0,
  },
  {
    _id: '161200000000000000000004',
    nombre: 'Constancia de no adeudo predial',
    municipio: 'Gómez Palacio',
    dependencia: 'Tesorería Municipal',
    requisitos: ['Clave catastral', 'Recibo del último pago'],
    costo: 120,
  },
  {
    _id: '161200000000000000000005',
    nombre: 'Solicitud de recolección especial',
    municipio: 'Lerdo',
    dependencia: 'Servicios Públicos',
    requisitos: ['Comprobante de domicilio', 'Descripción de los residuos'],
    costo: 0,
  },
  {
    _id: '161200000000000000000006',
    nombre: 'Constancia de uso de suelo',
    municipio: 'Lerdo',
    dependencia: 'Desarrollo Urbano',
    requisitos: ['Identificación oficial', 'Croquis del predio'],
    costo: 280,
  },
];

// ========= CARGAR FICHAS DE EJEMPLO =========
async function insertarSiFalta(ficha) {
  const { _id, nombre, municipio, dependencia } = ficha;

  // --- El ID reconoce una ficha del seed incluso si después se edita. ---
  const existente = await Tramite.exists({ $or: [{ _id }, { nombre, municipio, dependencia }] });
  if (existente) return false;

  try {
    await Tramite.create({ ...ficha, descripcion });
    return true;
  } catch (error) {
    // --- Otra ejecución pudo insertar la misma ficha después de la consulta. ---
    if (error.code === 11000 && error.keyPattern?._id === 1) return false;
    throw error;
  }
}

async function cargarTramites() {
  const { MONGODB_URI } = process.env;
  if (!MONGODB_URI) throw new Error('Configura MONGODB_URI en el entorno.');

  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  let agregadas = 0;

  for (const ficha of tramites) {
    if (await insertarSiFalta(ficha)) agregadas += 1;
  }

  console.log(`Fichas agregadas: ${agregadas}. Ya existentes: ${tramites.length - agregadas}.`);
}

try {
  await cargarTramites();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
// =============================================
