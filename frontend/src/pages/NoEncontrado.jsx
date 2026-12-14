import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

// ========= MOSTRAR UNA PÁGINA INEXISTENTE =========
export function NoEncontrado({ ficha = false }) {
  return (
    <div className="contenedor pagina">
      <section className="panel error-pagina">
        <span className="error-codigo">404</span>
        <h1>{ficha ? 'Trámite no encontrado' : 'Página no encontrada'}</h1>
        <Link className="boton boton-primario" to="/tramites"><ArrowLeft size={18} /> Volver al directorio</Link>
      </section>
    </div>
  );
}
// =================================================
