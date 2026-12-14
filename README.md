# Guía de trámites municipales

Proyecto 16 de Full Stack I · Equipo E · Entrega individual de Sebastian Chairez.

El catálogo permite consultar fichas de trámites, filtrarlas por municipio y dependencia y ver sus requisitos y costo en pesos mexicanos.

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

### Cargar fichas de ejemplo

Con MongoDB corriendo y `MONGODB_URI` configurada en `backend/.env`, ejecuta este comando desde la raíz del repositorio.

```sh
npm run seed --prefix backend
```

El script carga seis fichas ficticias de Torreón, Gómez Palacio y Lerdo. Si una ficha de ejemplo ya existe, conserva sus datos. El comando imprime cuántas fichas agregó y cuántas encontró.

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

### Invitar administradores

Inicia sesión como administrador y abre **Usuarios**. Escribe el correo y elige **Generar invitación**. La persona invitada abre el enlace, elige su contraseña e inicia sesión. El enlace vence en 24 horas, se usa una sola vez y se invalida si generas otro para el mismo correo.

Si el correo ya pertenece a un usuario, conserva su acceso normal hasta aceptar la invitación. Al aceptarla, la cuenta pasa a administrador y debe iniciar sesión con la nueva contraseña. El registro público siempre crea cuentas de usuario normal.

Para compartir el enlace manualmente, copia el que aparece en el panel y envíalo por privado. Para enviarlo desde la aplicación, configura `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM` y las credenciales `SMTP_USER` y `SMTP_PASSWORD` en `backend/.env`. Usa el puerto 587 con STARTTLS o el 465 con TLS directo, según el proveedor. Si falla el envío, el panel ofrece el enlace para copiarlo.

`APP_URL` define el sitio que abrirá la persona invitada. En local puede apuntar a `http://localhost:5173`. En un sitio público usa una URL HTTPS y redirige HTTP a HTTPS en Nginx antes de activar esta función.

## Rutas de la API

| Método y ruta | Acceso | Operación |
| --- | --- | --- |
| `GET /api/health` | Público | Comprueba el estado de la API. |
| `POST /api/auth/register` | Público | Registra una cuenta de usuario. |
| `POST /api/auth/login` | Público | Inicia sesión y devuelve un JWT. |
| `POST /api/auth/activar` | Con enlace válido | Establece la contraseña y activa la cuenta administradora. |
| `GET /api/usuarios` | Admin | Consulta las cuentas y sus invitaciones. |
| `POST /api/usuarios/invitaciones` | Admin | Genera un enlace de activación para el correo indicado. |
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

## Probar la API con Postman

Importa [TramitesApp.postman_collection.json](TramitesApp.postman_collection.json). La variable `baseUrl` apunta a OCI. Para probar en local, cámbiala a `http://127.0.0.1:3000`.

- **Consultas públicas** prueba el estado de la API, los catálogos, el listado y los filtros combinados.
- **Flujo con usuario y administrador** usa `usuarioCorreo`, `usuarioPassword`, `adminCorreo` y `adminPassword`. Usa las contraseñas de la entrega privada como valores locales de un entorno de Postman. Ejecuta la carpeta en orden. La colección guarda los JWT, crea y edita una ficha temporal, comprueba el `403` al borrarla como usuario y la elimina al final como administrador.

## Despliegue en OCI

La aplicación está en [129.213.135.71](https://129.213.135.71/), en la instancia `fullstackserver` con Rocky Linux 9. La Security List permite SSH en el puerto 22 y HTTP en el 80. El grupo `tramites-https`, asociado a la VNIC de la instancia, permite HTTPS en el puerto 443. Node y MongoDB escuchan en `127.0.0.1` en los puertos `3000` y `27017`.

### Preparar la instancia

Consulta la instancia desde OCI CLI con una sesión vigente en `us-ashburn-1` y entra por SSH con el usuario `rocky` y la llave de la instancia.

```sh
oci compute instance list-vnics --instance-id "$OCI_INSTANCE_ID" --profile TRAMITES --auth security_token --region us-ashburn-1
ssh -i "$OCI_SSH_KEY" rocky@129.213.135.71
```

Configura el [repositorio de MongoDB Community 8.0 para Red Hat 9](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-red-hat/). Después instala las dependencias y comprueba MongoDB.

```sh
sudo dnf -y module enable nodejs:22
sudo dnf -y install git nodejs npm nginx mongodb-org
sudo npm install -g pm2
sudo systemctl enable --now mongod
mongosh --quiet --host 127.0.0.1 --eval 'db.runCommand({ ping: 1 })'
git clone https://github.com/Sebaxg86/TramitesApp.git ~/TramitesApp
```

Crea `~/TramitesApp/backend/.env` a partir de `.env.example`, genera un secreto con `openssl rand -hex 32` y usa `https://129.213.135.71` para `CORS_ORIGIN` y `APP_URL`. Guarda ese archivo con permisos `600`. Deja `SMTP_HOST` y `SMTP_FROM` vacíos para copiar y compartir las invitaciones desde el panel.

```sh
cd ~/TramitesApp/backend
npm ci --omit=dev
pm2 start src/server.js --name tramites-api --node-args='--env-file=.env'
sudo env PATH=/usr/local/bin:/usr/bin:/bin "$(command -v pm2)" startup systemd -u rocky --hp /home/rocky
pm2 save
```

### HTTPS y renovación

Autoriza el servicio `https` en el firewall del servidor y conserva el servicio `http` para el desafío de Let’s Encrypt. Para la primera emisión, carga únicamente el bloque del puerto 80 en Nginx y crea el directorio `/var/www/tramites-acme/.well-known/acme-challenge`.

```sh
sudo dnf -y install python3.12 python3.12-pip
sudo python3.12 -m venv /opt/tramites-certbot
sudo /opt/tramites-certbot/bin/pip install 'certbot>=5.4,<6'
sudo install -d /var/www/tramites-acme/.well-known/acme-challenge
sudo restorecon -R /var/www/tramites-acme
sudo /opt/tramites-certbot/bin/certbot certonly --webroot \
  --webroot-path /var/www/tramites-acme --required-profile shortlived \
  --ip-address 129.213.135.71 --cert-name tramites-ip
```

Una vez emitido el certificado, la configuración completa de `/etc/nginx/conf.d/tramites-app.conf` queda así.

```nginx
server {
    listen 80;
    server_name 129.213.135.71;

    location ^~ /.well-known/acme-challenge/ {
        root /var/www/tramites-acme;
        try_files $uri =404;
    }

    location / {
        return 308 https://129.213.135.71$request_uri;
    }
}

server {
    listen 443 ssl http2;
    server_name 129.213.135.71;
    root /var/www/tramites;
    index index.html;

    ssl_certificate /etc/letsencrypt/live/tramites-ip/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/tramites-ip/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    add_header Referrer-Policy no-referrer always;
    add_header X-Content-Type-Options nosniff always;

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /assets/ {
        try_files $uri =404;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

```sh
sudo setsebool -P httpd_can_network_connect on
sudo firewall-cmd --zone=public --add-service=http
sudo firewall-cmd --zone=public --add-service=https
sudo firewall-cmd --permanent --zone=public --add-service=http
sudo firewall-cmd --permanent --zone=public --add-service=https
sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx
```

En la instancia, `tramites-certbot-renew.timer` revisa la renovación dos veces al día. El servicio `tramites-certbot-renew.service` ejecuta `certbot renew --quiet --cert-name tramites-ip` y recarga Nginx cuando se renueva el certificado. Comprueba ambas piezas con estos comandos.

```sh
systemctl list-timers tramites-certbot-renew.timer
sudo /opt/tramites-certbot/bin/certbot renew --dry-run --cert-name tramites-ip
```

### Publicar o actualizar

Para publicar cambios desde tu Mac, ejecuta el script en la raíz del repositorio. Compila React en local, sube los archivos con `rsync` e instala las dependencias del backend en OCI. La API usa el `.env` que ya existe en `~/TramitesApp/backend/`.

```sh
./deploy.sh
./deploy.sh --solo-frontend
./deploy.sh --dry-run
```

`--solo-frontend` publica los cambios de interfaz sin reiniciar PM2. `--dry-run` compila el frontend y muestra lo que transmitiría `rsync`, sin publicar. El script usa la llave de la instancia en `~/Desktop/Fullstack/instances/fullstack/ssh_keys/private/fss.key`. Si la guardas en otro lugar, indica su ruta con `OCI_SSH_KEY`.

El script puede publicar los cambios locales antes de subirlos a GitHub. Deja cada carga en `~/.tramites-deploy/`, verifica la API y la página por HTTPS y conserva la versión anterior para restaurarla si falla la publicación.

Para la primera publicación manual en una instancia recién preparada, compila y copia el frontend desde el checkout de OCI.

```sh
cd ~/TramitesApp
npm ci --prefix frontend
npm run build --prefix frontend
sudo install -d -m 0755 /var/www/tramites
sudo cp -a frontend/dist/assets /var/www/tramites/
sudo install -m 0644 frontend/dist/index.html /var/www/tramites/index.html.new
sudo mv /var/www/tramites/index.html.new /var/www/tramites/index.html
sudo restorecon -R /var/www/tramites
sudo nginx -t
pm2 status
curl -fsS https://129.213.135.71/api/health
```

Para diagnosticar HTTPS si falla el ingreso público, abre un túnel SSH y ejecuta `curl` desde otra terminal. `--connect-to` conserva la validación del certificado para la IP pública.

```sh
ssh -i "$OCI_SSH_KEY" -N -L 8443:127.0.0.1:443 rocky@129.213.135.71
curl -fsS --connect-to 129.213.135.71:443:127.0.0.1:8443 https://129.213.135.71/api/health
```

### Demo

Las cuentas son `demo.usuario@example.test` y `demo.admin@example.test`. Las contraseñas se entregan por privado. Las fichas precargadas son ficticias y sirven para mostrar los filtros, el detalle y las operaciones de cada rol.

Sebastian Chairez cubrió backend, frontend, integración y despliegue.

## Fotografía

La portada usa una versión reducida de [Panorama of Torreón](https://commons.wikimedia.org/wiki/File:Panorama_of_Torre%C3%B3n.jpg), de Codas, con licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). La vista de portada presenta la foto con un recorte y un degradado en CSS.
