import { Router } from 'express';
import { invitarAdmin, listarUsuarios } from '../controllers/usuarios.js';
import { autenticar, soloAdmin } from '../middleware/auth.js';

export const usuarios = Router();

usuarios.use(autenticar, soloAdmin);
usuarios.get('/', listarUsuarios);
usuarios.post('/invitaciones', invitarAdmin);
