import mongoose from 'mongoose';

export const municipios = ['Torreón', 'Gómez Palacio', 'Lerdo'];
export const dependencias = ['Tesorería Municipal', 'Desarrollo Urbano', 'Servicios Públicos'];

const tramiteSchema = new mongoose.Schema({
  nombre: { type: String, trim: true, required: true, maxlength: 120 },
  municipio: { type: String, required: true, enum: municipios },
  dependencia: { type: String, required: true, enum: dependencias },
  requisitos: {
    type: [{ type: String, trim: true, required: true, maxlength: 240 }],
    validate: (requisitos) => requisitos.length >= 1 && requisitos.length <= 30,
  },
  costo: { type: Number, required: true, min: 0, validate: Number.isFinite },
  descripcion: { type: String, trim: true, maxlength: 1000, default: '' },
}, { timestamps: true, versionKey: false });

export const Tramite = mongoose.model('Tramite', tramiteSchema);
