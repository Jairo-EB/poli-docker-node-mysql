const express = require("express");
const mysql = require("mysql2/promise");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

const pool = mysql.createPool({
  host: process.env.DB_HOST || "db",
  user: process.env.DB_USER || "poli",
  password: process.env.DB_PASSWORD || "poli123",
  database: process.env.DB_NAME || "poli_db",
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Espera a que MySQL esté listo (porque el contenedor puede tardar)
async function waitForDb(maxAttempts = 40, delayMs = 1500) {
  for (let i = 1; i <= maxAttempts; i++) {
    try {
      const conn = await pool.getConnection();
      await conn.ping();
      conn.release();
      console.log("✅ MySQL listo");
      return;
    } catch (e) {
      console.log(`⏳ Esperando MySQL... intento ${i}/${maxAttempts}`);
      await new Promise(r => setTimeout(r, delayMs));
    }
  }
  throw new Error("❌ MySQL no respondió a tiempo");
}

app.get("/", (req, res) => {
  res.send(`
    <h1>Poli Docker (Node + MySQL)</h1>
    <ul>
      <li><a href="/seed15">/seed15</a> → Inserta 15 estudiantes y 15 cursos</li>
      <li><a href="/listado">/listado</a> → Lista lo que hay en BD (JOIN)</li>
      <li><a href="/health">/health</a> → Estado</li>
    </ul>
  `);
});

// 1) ENLACE para ingresar 15 datos (los guarda en BD relacional)
app.get("/seed15", async (req, res) => {
  try {
    for (let i = 1; i <= 15; i++) {
      const cc = `CC${1000 + i}`;
      const nombre = `Nombre${i}`;
      const apellido = `Apellido${i}`;
      const celular = `3000000${100 + i}`;
      const fechaRegistro = new Date(Date.now() - i * 86400000); // hoy - i días
      const activo = i % 2 === 0 ? 1 : 0;

      // Insertar estudiante (si ya existe por cc, no duplica)
      await pool.execute(
        `INSERT INTO estudiantes (cc, nombre, apellido, celular, fecha_registro, activo)
         VALUES (?, ?, ?, ?, DATE(?), ?)
         ON DUPLICATE KEY UPDATE cc = cc`,
        [cc, nombre, apellido, celular, fechaRegistro, activo]
      );

      // Tomar id del estudiante
      const [rows] = await pool.execute(`SELECT id FROM estudiantes WHERE cc = ?`, [cc]);
      const estudianteId = rows[0].id;

      // Insertar curso relacionado
      const codigo = String(i).padStart(6, "0"); // CHAR(6)
      const nombreCurso = `Curso ${i}`;
      const fechaInicio = new Date(Date.now() - (i + 3) * 86400000);
      const aprobado = i % 2 === 0 ? 1 : 0;
      const nota = aprobado ? (3.0 + (i % 10) / 10) : null;

      await pool.execute(
        `INSERT INTO cursos (estudiante_id, codigo, nombre_curso, fecha_inicio, aprobado, nota)
         VALUES (?, ?, ?, DATE(?), ?, ?)`,
        [estudianteId, codigo, nombreCurso, fechaInicio, aprobado, nota]
      );
    }

    res.send("✅ Insertados 15 estudiantes y 15 cursos. Ve a /listado para verlos.");
  } catch (e) {
    console.error(e);
    res.status(500).send("❌ Error insertando datos: " + e.message);
  }
});

// 2) ENLACE diferente para mostrar lo que hay en la BD (JOIN)
app.get("/listado", async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT
        e.id, e.cc, e.nombre, e.apellido, e.celular, e.fecha_registro, e.activo,
        c.id AS curso_id, c.codigo, c.nombre_curso, c.fecha_inicio, c.aprobado, c.nota
      FROM estudiantes e
      LEFT JOIN cursos c ON c.estudiante_id = e.id
      ORDER BY e.id, c.id
    `);

    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).send(" Error consultando datos: " + e.message);
  }
});

app.get("/health", async (req, res) => {
  try {
    const [r] = await pool.execute("SELECT 1 AS ok");
    res.json({ ok: true, db: r[0].ok });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

waitForDb()
  .then(() => app.listen(PORT, () => console.log(`� Web en http://localhost:${PORT}`)))
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
