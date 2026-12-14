import { AlertCircle, FileSearch, LoaderCircle, RotateCw } from 'lucide-react';

// ========= MOSTRAR ESTADOS DE CONSULTA =========
export function Estado({ cargando, error, vacio, reintentar }) {
  if (cargando) {
    return (
      <div className="estado" role="status">
        <LoaderCircle className="giro" size={25} aria-hidden="true" />
        <p>Cargando…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="estado" role="alert">
        <AlertCircle size={26} aria-hidden="true" />
        <h2>No pudimos cargar la información</h2>
        <p>{error.message}</p>
        {reintentar && (
          <button className="boton boton-borde" type="button" onClick={reintentar}><RotateCw size={16} /> Reintentar</button>
        )}
      </div>
    );
  }

  if (vacio) {
    return (
      <div className="estado">
        <FileSearch size={28} aria-hidden="true" />
        <h2>{vacio}</h2>
      </div>
    );
  }

  return null;
}
// ===============================================
