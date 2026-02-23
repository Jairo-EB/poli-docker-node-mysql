# poli-docker-node-mysql

Proyecto final: **Aplicación web Node.js + Base de datos MySQL** ejecutándose en **Docker (Docker Compose)**.

Cumple con:
- Instalación/uso de Docker Desktop
- Creación y ejecución de contenedores e imágenes
- Base de datos relacional con **2 tablas** y **relación (FK)**
- Servidor web Node.js consumiendo la BD
- Inserción de **15 datos** y consulta desde endpoints web

---

## 1) Requisitos
- Docker Desktop instalado y corriendo
- Navegador web

---

## 2) Estructura del proyecto
│ docker-compose.yml
│
├─ app/
│ ├─ Dockerfile
│ ├─ package.json
│ ├─ index.js
│ └─ .dockerignore
│
└─ db/
└─ init.sql


- `db/init.sql`: script SQL con creación de tablas, relación e inserción inicial (si aplica).
- `app/index.js`: API web Node.js (Express) conectada a MySQL.
- `docker-compose.yml`: levanta **MySQL + Web** en red interna.

---

## 3) Puertos

Web (Node): http://localhost:3000

MySQL: 3306 (solo si está publicado en compose)

## 4) Endpoints para la entrega
✅ Ver datos guardados en la BD

GET → http://localhost:3000/listado

Muestra el contenido que está guardado en MySQL (consulta con JOIN si aplica).

✅ Insertar 15 datos (seed)

GET → http://localhost:3000/seed15

Inserta 15 registros de prueba en la base de datos.

Después de ejecutar /seed15, entra a /listado para evidenciar que quedaron guardados.

## 5) Script de Base de Datos (entrega)

El script que se entrega está en:

db/init.sql

Incluye:

Creación de base de datos

2 tablas

Relación entre tablas (FOREIGN KEY)

Tipos de datos variados (int, varchar, date/datetime, boolean, decimal, etc.)

## 6) Comandos útiles (para demostrar crear/eliminar)
Ver imágenes
docker images
Ver contenedores (incluye detenidos)
docker ps -a
Bajar todo (contenedores/red)
docker compose down
Borrar imágenes no usadas
docker image prune -a

## 7) Cómo ejecutar (desde cero)

Abre PowerShell en la carpeta del proyecto y ejecuta:

```bash
docker compose up -d --build

Ver contenedores:

docker ps

Detener:

docker compose down
