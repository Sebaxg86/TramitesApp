#!/usr/bin/env bash
set -euo pipefail

# ========= C O N F I G U R A R  E L  D E S P L I E G U E =========
raiz=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
destino=rocky@129.213.135.71
url=https://129.213.135.71
llave=${OCI_SSH_KEY:-"$HOME/Desktop/Fullstack/instances/fullstack/ssh_keys/private/fss.key"}
backend=1
simulacion=0

for opcion in "$@"; do
  case "$opcion" in
    --solo-frontend) backend=0 ;;
    --dry-run) simulacion=1 ;;
    -h|--help)
      printf 'Uso: %s [--solo-frontend] [--dry-run]\n' "$0"
      exit 0
      ;;
    *)
      printf 'Opción desconocida: %s\n' "$opcion" >&2
      exit 2
      ;;
  esac
done

if [[ ! -r "$llave" ]]; then
  printf 'No se puede leer la llave SSH. Configura OCI_SSH_KEY con su ruta.\n' >&2
  exit 1
fi

opciones_ssh=(-o BatchMode=yes -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=8)
conexion=(ssh "${opciones_ssh[@]}" -i "$llave" "$destino")
llave_rsync=${llave//\"/\"\"}
transporte="ssh ${opciones_ssh[*]} -i \"$llave_rsync\""
opciones_rsync=(-rt --exclude=.DS_Store --exclude='.env*' --exclude=node_modules --exclude=.git)
# ===============================================================

# ========= C O M P I L A R  Y  S U B I R =========
npm ci --prefix "$raiz/frontend" --no-audit --no-fund --include=dev
VITE_API_URL=/api npm run build --prefix "$raiz/frontend"

if (( simulacion )); then
  printf '\nSimulación de rsync contra el checkout de OCI.\n'
  opciones_rsync+=(--dry-run --itemize-changes)
  destino_web="$destino:TramitesApp/frontend/dist/"
  destino_api="$destino:TramitesApp/backend/"
else
  version=$("${conexion[@]}" 'umask 077; mkdir -p "$HOME/.tramites-deploy"; mktemp -d "$HOME/.tramites-deploy/release.XXXXXXXX"')
  [[ "$version" =~ ^/home/rocky/\.tramites-deploy/release\.[a-zA-Z0-9]{8}$ ]]
  "${conexion[@]}" "mkdir -p '$version/web' '$version/backend'"
  destino_web="$destino:$version/web/"
  destino_api="$destino:$version/backend/"
fi

rsync "${opciones_rsync[@]}" -e "$transporte" "$raiz/frontend/dist/" "$destino_web"
if (( backend )); then
  rsync "${opciones_rsync[@]}" -e "$transporte" \
    "$raiz/backend/package.json" "$raiz/backend/package-lock.json" "$raiz/backend/src" "$destino_api"
fi

if (( simulacion )); then
  printf 'Simulación terminada.\n'
  exit 0
fi
# =================================================

# ========= P U B L I C A R  E N  O C I =========
"${conexion[@]}" "bash -s -- '$version' '$backend' '$url'" <<'REMOTO'
set -euo pipefail

version=$1
desplegar_api=$2
url=$3
publico=/var/www/tramites
entorno="$HOME/TramitesApp/backend/.env"
proceso=tramites-api
api_anterior=
api_registrada=0
cambio_api=0
cambio_web=0

# --- Evitar que dos ejecuciones cambien la app al mismo tiempo. ---
exec 9>"$HOME/.tramites-deploy/publicar.lock"
flock -n 9 || { printf 'Ya hay un despliegue en curso.\n' >&2; exit 1; }

arrancar_api() {
  pm2 start "$1/src/server.js" --name "$proceso" --cwd "$1" \
    --node-args="--env-file=$entorno"
}

comprobar_api() {
  curl --fail --silent --show-error --max-time 5 "$1" | node -e '
    const cuerpo = require("node:fs").readFileSync(0, "utf8");
    if (JSON.parse(cuerpo).ok !== true) process.exitCode = 1;
  '
}

publicar_indice() {
  sudo install -m 0644 "$1" "$publico/index.html.deploy"
  sudo restorecon "$publico/index.html.deploy"
  sudo mv -f "$publico/index.html.deploy" "$publico/index.html"
}

restaurar() {
  local estado=$?
  if (( estado == 0 )); then return; fi
  trap - EXIT
  set +e
  if (( cambio_web )); then
    printf 'Restaurando el index anterior.\n' >&2
    publicar_indice "$version/index.anterior" || printf 'Revisa el index de Nginx.\n' >&2
  fi
  if (( cambio_api )); then
    printf 'Restaurando la API anterior desde %s.\n' "$api_anterior" >&2
    pm2 delete "$proceso" >/dev/null 2>&1
    if arrancar_api "$api_anterior"; then
      pm2 save
    else
      printf 'No se pudo volver a arrancar la API anterior.\n' >&2
    fi
  fi
  exit "$estado"
}

test -s "$version/web/index.html"
test -s "$publico/index.html"
sudo -n true
sudo nginx -t
cp "$publico/index.html" "$version/index.anterior"

if (( desplegar_api )); then
  test -r "$entorno"
  api_anterior=$(pm2 jlist | node -e '
    const activos = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
    const api = activos.find(({ name }) => name === process.argv[1]);
    if (api) console.log(api.pm2_env.pm_cwd);
  ' "$proceso")
  if [[ -n "$api_anterior" ]]; then
    api_registrada=1
  else
    api_anterior="$HOME/TramitesApp/backend"
  fi
  test -f "$api_anterior/src/server.js"
  npm ci --prefix "$version/backend" --omit=dev --no-audit --no-fund
  node --check "$version/backend/src/server.js"
fi

# --- Publicar el HTML después de que la API y los recursos estén disponibles. ---
trap restaurar EXIT
if (( desplegar_api )); then
  cambio_api=1
  if (( api_registrada )); then pm2 delete "$proceso"; fi
  arrancar_api "$version/backend"
  api_lista=0
  for intento in 1 2 3 4 5; do
    if comprobar_api http://127.0.0.1:3000/api/health 2>/dev/null; then
      api_lista=1
      break
    fi
    sleep 1
  done
  test "$api_lista" = 1
fi

sudo rsync -rt --chmod=D755,F644 --exclude=/index.html "$version/web/" "$publico/"
sudo restorecon -R "$publico"
cambio_web=1
publicar_indice "$version/web/index.html"
comprobar_api "$url/api/health"
curl --fail --silent --show-error --max-time 10 "$url/" > "$version/index.publicado"
cmp -s "$version/web/index.html" "$version/index.publicado"
if (( desplegar_api )); then pm2 save; fi

printf '\nPublicado en %s\n' "$url"
REMOTO
# ===============================================
