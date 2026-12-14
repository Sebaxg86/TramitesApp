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

// ========= DAR DE ALTA Y EDITAR TRÁMITES =========
function leerFicha(body = {}) {
  const { nombre, municipio, dependencia, requisitos, costo, descripcion = '' } = body ?? {};

  if (typeof nombre !== 'string' || !nombre.trim() || nombre.trim().length > 120) {
    throw new ErrorHttp(400, 'Ingresa un nombre de hasta 120 caracteres.');
  }

  if (!municipios.includes(municipio)) throw new ErrorHttp(400, 'Selecciona un municipio válido.');
  if (!dependencias.includes(dependencia)) {
    throw new ErrorHttp(400, 'Selecciona una dependencia válida.');
  }

  if (!Array.isArray(requisitos) || requisitos.length < 1 || requisitos.length > 30 ||
      requisitos.some((texto) => typeof texto !== 'string' || !texto.trim() || texto.trim().length > 240)) {
    throw new ErrorHttp(400, 'Ingresa de 1 a 30 requisitos de hasta 240 caracteres cada uno.');
  }

  if (!Number.isFinite(costo) || costo < 0) {
    throw new ErrorHttp(400, 'Ingresa un costo numérico mayor o igual a cero.');
  }

  if (typeof descripcion !== 'string' || descripcion.trim().length > 1000) {
    throw new ErrorHttp(400, 'La descripción debe tener hasta 1000 caracteres.');
  }

  return { nombre, municipio, dependencia, requisitos, costo, descripcion };
}

export async function crearTramite(req, res) {
  const tramite = await Tramite.create(leerFicha(req.body));
  res.status(201).location(`/api/tramites/${tramite.id}`).json(tramite);
}

export async function editarTramite(req, res) {
  const { id } = req.params;
  validarId(id);

  const tramite = await Tramite.findByIdAndUpdate(id, leerFicha(req.body), {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!tramite) throw new ErrorHttp(404, 'Trámite no encontrado.');

  res.json(tramite);
}
// ================================================

// ========= ELIMINAR TRÁMITES =========
export async function eliminarTramite(req, res) {
  const { id } = req.params;
  validarId(id);

  const tramite = await Tramite.findByIdAndDelete(id);
  if (!tramite) throw new ErrorHttp(404, 'Trámite no encontrado.');

  res.sendStatus(204);
}
// =====================================
