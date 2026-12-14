import { Link } from 'react-router-dom';
import { ArrowUpRight, FileText, MapPin } from 'lucide-react';

const moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

// ========= PRESENTAR UNA FICHA =========
export function mostrarCosto(costo) {
  return costo === 0 ? 'Gratuito' : `${moneda.format(costo)} MXN`;
}

export function Ficha({ tramite }) {
  const { _id, nombre, municipio, dependencia, costo } = tramite;

  return (
    <article className="ficha">
      <div className="ficha-superior">
        <span className="icono-seccion"><FileText size={21} aria-hidden="true" /></span>
        <span className="etiqueta"><MapPin size={14} aria-hidden="true" /> {municipio}</span>
      </div>
      <p className="dependencia">{dependencia}</p>
      <h2><Link className="ficha-enlace" to={`/tramites/${_id}`}>{nombre}</Link></h2>
      <div className="ficha-pie">
        <span>{mostrarCosto(costo)}</span>
        <ArrowUpRight size={20} aria-hidden="true" />
      </div>
    </article>
  );
}
// =======================================
