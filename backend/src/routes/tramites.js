import { Router } from 'express';
import {
  consultarCatalogos,
  consultarTramite,
  crearTramite,
  editarTramite,
  eliminarTramite,
  listarTramites,
} from '../controllers/tramites.js';
import { autenticar, soloAdmin } from '../middleware/auth.js';

export const tramites = Router();

tramites.get('/', listarTramites);
tramites.get('/catalogos', consultarCatalogos);
tramites.get('/:id', consultarTramite);
tramites.post('/', autenticar, crearTramite);
tramites.put('/:id', autenticar, soloAdmin, editarTramite);
tramites.delete('/:id', autenticar, soloAdmin, eliminarTramite);
