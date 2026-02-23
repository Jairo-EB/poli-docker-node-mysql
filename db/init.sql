CREATE DATABASE IF NOT EXISTS poli_db;
USE poli_db;

-- Tabla 1 (7 columnas, varios tipos: int, varchar, date, boolean)
CREATE TABLE IF NOT EXISTS estudiantes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cc VARCHAR(20) NOT NULL UNIQUE,
  nombre VARCHAR(80) NOT NULL,
  apellido VARCHAR(80) NOT NULL,
  celular VARCHAR(20) NOT NULL,
  fecha_registro DATE NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

-- Tabla 2 (7 columnas, FK a estudiantes, tipos: int, char, varchar, date, boolean, decimal)
CREATE TABLE IF NOT EXISTS cursos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  estudiante_id INT NOT NULL,
  codigo CHAR(6) NOT NULL,
  nombre_curso VARCHAR(100) NOT NULL,
  fecha_inicio DATE NOT NULL,
  aprobado BOOLEAN NOT NULL DEFAULT FALSE,
  nota DECIMAL(4,2) NULL,
  CONSTRAINT fk_cursos_estudiante
    FOREIGN KEY (estudiante_id)
    REFERENCES estudiantes(id)
    ON DELETE CASCADE
);
