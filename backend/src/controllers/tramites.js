import mongoose from 'mongoose';
import { Tramite, dependencias, municipios } from '../models/Tramite.js';
import { ErrorHttp } from '../middleware/errores.js';

// ========= CONSULTAR TRÁMITES =========
export function consultarCatalogos(_req, res) {
  res.json({ municipios, dependencias });
}

export async function listarTramites(req, res) {
  const filtros = {};
  const { municipio, dependencia } = req.query;

  if (municipio !== undefined) {
    if (!municipios.includes(municipio)) throw new ErrorHttp(400, 'Municipio inválido.');
    filtros.municipio = municipio;
  }

  if (dependencia !== undefined) {
    if (!dependencias.includes(dependencia)) throw new ErrorHttp(400, 'Dependencia inválida.');
    filtros.dependencia = dependencia;
  }

  const tramites = await Tramite.find(filtros).sort({ nombre: 1, _id: 1 });
  res.json(tramites);
}

function validarId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new ErrorHttp(400, 'Identificador de trámite inválido.');
  }
}

export async function consultarTramite(req, res) {
  const { id } = req.params;
  validarId(id);

  const tramite = await Tramite.findById(id);
  if (!tramite) throw new ErrorHttp(404, 'Trámite no encontrado.');

  res.json(tramite);
}
// =======================================
