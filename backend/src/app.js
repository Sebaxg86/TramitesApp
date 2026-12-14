import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import { manejarError, rutaNoEncontrada } from './middleware/errores.js';
import { auth } from './routes/auth.js';
import { tramites } from './routes/tramites.js';
import { usuarios } from './routes/usuarios.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 'loopback');
app.use(morgan('tiny'));
app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json({ limit: '32kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', auth);
app.use('/api/tramites', tramites);
app.use('/api/usuarios', usuarios);
app.use(rutaNoEncontrada);
app.use(manejarError);

export { app };
