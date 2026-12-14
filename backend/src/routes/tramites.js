import { Router } from 'express';
import { consultarCatalogos, consultarTramite, listarTramites } from '../controllers/tramites.js';

export const tramites = Router();

tramites.get('/', listarTramites);
tramites.get('/catalogos', consultarCatalogos);
tramites.get('/:id', consultarTramite);
