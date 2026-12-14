# Guía de trámites municipales

Proyecto 16 de Full Stack I. El catálogo permite consultar fichas de trámites, filtrarlas por municipio y dependencia y ver sus requisitos y costo en pesos mexicanos.

## Backend en local

Desde la raíz del repositorio, con Node.js 22 y MongoDB corriendo en el puerto `27017`:

```sh
cd backend
npm ci
cp .env.example .env
openssl rand -hex 32
```

Guarda el valor generado en `JWT_SECRET` dentro de `.env`. La API usa la base local `tramites_app` por defecto en el ejemplo.

```sh
npm run dev
```

Abre `http://127.0.0.1:3000/api/health` para comprobar que arrancó la API.

## Frontend en local

Con el backend en ejecución, abre otra terminal en la raíz del repositorio:

```sh
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Abre `http://localhost:5173`. Vite envía las peticiones de `/api` al backend local. En producción, el navegador conserva la ruta `/api` y Nginx debe dirigirla al backend y servir `index.html` para las rutas de React.

Para generar los archivos de publicación, ejecuta `npm run build` en `frontend`. El resultado queda en `frontend/dist/`.

## Cuentas

El registro público crea cuentas con rol `usuario`. Para crear una cuenta `admin`, abre otra terminal en `backend`:

```sh
printf 'Contraseña del administrador: '
read -rs ADMIN_PASSWORD
printf '\n'
ADMIN_CORREO=admin@example.test ADMIN_PASSWORD="$ADMIN_PASSWORD" npm run crear-admin
unset ADMIN_PASSWORD
```

Usa un correo que aún no esté registrado. En el registro y el login se envían `correo` y `password` como JSON. El login devuelve `token` y `usuario`. Envía el token como `Authorization: Bearer <token>` en las rutas protegidas.

## Rutas de la API

| Método y ruta | Acceso | Operación |
| --- | --- | --- |
| `GET /api/health` | Público | Comprueba el estado de la API. |
| `POST /api/auth/register` | Público | Registra una cuenta de usuario. |
| `POST /api/auth/login` | Público | Inicia sesión y devuelve un JWT. |
| `GET /api/tramites` | Público | Lista fichas. Acepta `municipio` y `dependencia` por separado o juntos. |
| `GET /api/tramites/catalogos` | Público | Devuelve las opciones de municipio y dependencia. |
| `GET /api/tramites/:id` | Público | Consulta una ficha. |
| `POST /api/tramites` | Usuario o admin | Da de alta una ficha. |
| `PUT /api/tramites/:id` | Admin | Actualiza todos los campos de una ficha. |
| `DELETE /api/tramites/:id` | Admin | Elimina una ficha. |

Ejemplo de ficha para `POST` o `PUT`:

```json
{
  "nombre": "Constancia municipal de ejemplo",
  "municipio": "Torreón",
  "dependencia": "Tesorería Municipal",
  "requisitos": ["Identificación oficial"],
  "costo": 0,
  "descripcion": "Ficha de prueba."
}
```

`descripcion` es opcional. `requisitos` debe contener al menos un texto y `costo` debe ser un número igual o mayor a cero. Las respuestas de error contienen `mensaje`.

## Fotografía

La portada usa una versión reducida de [Panorama of Torreón](https://commons.wikimedia.org/wiki/File:Panorama_of_Torre%C3%B3n.jpg), de Codas, con licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). La vista de portada presenta la foto con un recorte y un degradado en CSS.
