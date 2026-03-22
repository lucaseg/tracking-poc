# ContainerTrack SL — Sistema de Rastreo GPS

Dashboard web en tiempo real para el seguimiento de contenedores de residuos urbanos del Municipio de **San Luis, Argentina**.
Muestra posición GPS, nivel de batería, nivel de llenado, alertas y el historial de eventos de cada contenedor.

---

## Características

- Mapa interactivo con posición en tiempo real (Leaflet)
- KPIs: total de contenedores, en movimiento, batería baja, alta capacidad
- Panel de alertas activas e históricas
- Historial de eventos por contenedor
- Gráfico de llenado promedio por zona
- Tema claro / oscuro
- Diseño responsive (mobile-first)
- Integración con [Flespi](https://flespi.io) para telemetría GPS real; fallback a datos simulados si el token no está configurado

---

## Stack

| Tecnología | Versión |
|---|---|
| Next.js | 16 |
| React | 19 |
| TypeScript | 5.7 |
| Tailwind CSS | 4 |
| pnpm | latest |
| Node.js | 22 |

---

## Requisitos previos

### 1. Instalar Docker

#### macOS

```bash
# Opción A: Docker Desktop (recomendado, incluye interfaz gráfica)
brew install --cask docker
# Luego abrí la app Docker desde Applications

# Opción B: solo CLI con Colima
brew install colima docker docker-compose
colima start
```

#### Linux (Ubuntu / Debian)

```bash
# 1. Actualizar repositorios e instalar dependencias
sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg

# 2. Agregar clave GPG oficial de Docker
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
  | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# 3. Agregar repositorio
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
  | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 4. Instalar Docker Engine + Compose plugin
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io \
                        docker-buildx-plugin docker-compose-plugin

# 5. Habilitar el servicio y agregar tu usuario al grupo docker
sudo systemctl enable --now docker
sudo usermod -aG docker $USER
newgrp docker
```

#### Windows

1. Descargá e instalá **Docker Desktop** desde [https://docs.docker.com/desktop/install/windows-install/](https://docs.docker.com/desktop/install/windows-install/)
2. Asegurate de tener habilitado **WSL 2** o **Hyper-V**
3. Reiniciá y verificá que Docker Desktop esté corriendo en la barra de tareas

### 2. Verificar la instalación

```bash
docker --version
# Docker version 27.x.x, build ...

docker compose version
# Docker Compose version v2.x.x
```

---

## Configuración de variables de entorno

La app se conecta a [Flespi](https://flespi.io) para obtener telemetría GPS real.
Si el token no está configurado, el sistema corre con datos simulados automáticamente.

Creá un archivo `.env` en la raíz del proyecto:

```bash
cp .env.example .env   # si existe el ejemplo
# o crearlo manualmente:
echo "FLESPI_TOKEN=tu_token_aqui" > .env
```

> El archivo `.env` nunca se commitea (está en `.gitignore`).

---

## Levantar la aplicación con Docker

### Opción A: Docker Compose (recomendado)

```bash
# 1. Clonar el repositorio
git clone <url-del-repo>
cd container-track

# 2. (Opcional) Configurar el token Flespi
echo "FLESPI_TOKEN=tu_token_aqui" > .env

# 3. Construir la imagen y levantar el contenedor
docker compose up --build -d

# 4. Ver los logs en tiempo real
docker compose logs -f

# 5. Detener el contenedor
docker compose down
```

La aplicación queda disponible en:

| URL | Descripción |
|---|---|
| `http://localhost:8080` | Acceso HTTP |
| `https://localhost` | Acceso HTTPS (puerto 443 — ver nota TLS) |

### Opción B: Docker puro

```bash
# Construir la imagen
docker build -t container-track .

# Correr el contenedor
docker run -d \
  --name container-track \
  -p 8080:8080 \
  -p 443:8080 \
  -e FLESPI_TOKEN=tu_token_aqui \
  --restart unless-stopped \
  container-track

# Ver logs
docker logs -f container-track

# Detener
docker stop container-track && docker rm container-track
```

---

## Nota sobre HTTPS (puerto 443)

El servidor Node.js expone solo HTTP en el puerto 8080.
El puerto 443 del host redirige al mismo puerto 8080 del contenedor dentro de la red.
Para TLS real (certificados SSL), agregá un reverse proxy delante:

**Con Nginx** (ejemplo mínimo):
```nginx
server {
    listen 443 ssl;
    server_name tu-dominio.com;

    ssl_certificate     /etc/ssl/certs/tu-cert.pem;
    ssl_certificate_key /etc/ssl/private/tu-key.pem;

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

**Con Traefik / Caddy** también se puede automatizar con Let's Encrypt.

---

## Desarrollo local (sin Docker)

```bash
# Requisitos: Node.js 22+ y pnpm
npm install -g pnpm

# Instalar dependencias
pnpm install

# Iniciar servidor de desarrollo
pnpm dev
# → http://localhost:3000

# Compilar para producción
pnpm build
pnpm start
```

---

## Estructura del proyecto

```
container-track/
├── app/
│   ├── api/devices/route.ts   # API route → Flespi telemetría
│   ├── alerts/                # Página de alertas
│   ├── containers/            # Página de contenedores
│   ├── history/               # Historial de eventos
│   ├── map/                   # Mapa interactivo
│   └── layout.tsx             # Layout raíz
├── components/
│   ├── dashboard/             # KPIs, mini-mapa, gráficos
│   ├── layout/                # Shell, nav lateral, nav inferior
│   └── ui/                    # Componentes Radix UI
├── hooks/
│   └── use-devices.ts         # SWR hook — datos reales + fallback mock
├── lib/
│   ├── mock-data.ts           # 156 contenedores simulados (San Luis)
│   └── types.ts               # Tipos TypeScript
├── Dockerfile
├── docker-compose.yml
└── next.config.mjs
```

---

## Variables de entorno disponibles

| Variable | Requerida | Descripción |
|---|---|---|
| `FLESPI_TOKEN` | No | Token de API de Flespi para telemetría GPS real. Sin token, usa datos simulados. |

---

## Comandos útiles

```bash
# Ver contenedores corriendo
docker ps

# Reiniciar el contenedor
docker compose restart

# Reconstruir tras cambios en el código
docker compose up --build -d

# Acceder a la shell del contenedor
docker exec -it container-track sh

# Ver uso de recursos
docker stats container-track
```

---

## Licencia

Uso interno — Municipio de San Luis, Argentina.
