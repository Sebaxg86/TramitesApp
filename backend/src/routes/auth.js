import { Router } from 'express';
import { iniciarSesion, registrar } from '../controllers/auth.js';
import { activarCuenta } from '../controllers/usuarios.js';

export const auth = Router();

auth.post('/register', registrar);
auth.post('/login', iniciarSesion);
auth.post('/activar', activarCuenta);
