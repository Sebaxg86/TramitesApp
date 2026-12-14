import { Router } from 'express';
import { iniciarSesion, registrar } from '../controllers/auth.js';

export const auth = Router();

auth.post('/register', registrar);
auth.post('/login', iniciarSesion);
