import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import torreon from '../assets/torreon.jpg';

const municipios = [
  { nombre: 'Torreón', estado: 'Coahuila' },
  { nombre: 'Gómez Palacio', estado: 'Durango' },
  { nombre: 'Lerdo', estado: 'Durango' },
];

// ========= PORTADA DEL DIRECTORIO =========
export function Inicio() {
  return (
    <>
      <section className="portada">
        <img className="portada-foto" src={torreon} alt="" fetchPriority="high" />
        <div className="contenedor portada-interior">
          <div className="portada-texto">
            <p className="region"><MapPin size={17} aria-hidden="true" /> Comarca Lagunera</p>
            <h1>Guía de trámites<br />municipales</h1>
            <p>Consulta los requisitos, costos y dependencias de los trámites de tu municipio antes de hacer la visita.</p>
            <Link className="boton boton-dorado" to="/tramites">Consultar directorio <ArrowRight size={19} /></Link>
          </div>
          <a className="credito-foto" href="https://commons.wikimedia.org/wiki/File:Panorama_of_Torre%C3%B3n.jpg">
            Torreón · Foto de Codas
          </a>
        </div>
      </section>
      <section className="contenedor municipios">
        <h2>Explora por municipio</h2>
        <div className="municipios-rejilla">
          {municipios.map(({ nombre, estado }) => (
            <Link key={nombre} className="municipio" to={`/tramites?${new URLSearchParams({ municipio: nombre })}`}>
              <span className="icono-seccion"><MapPin size={22} aria-hidden="true" /></span>
              <span><strong>{nombre}</strong><small>{estado}</small></span>
              <ArrowUpRight className="municipio-flecha" size={20} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
// ==========================================
