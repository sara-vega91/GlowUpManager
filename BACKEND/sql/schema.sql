-- Estructura y datos de ejemplo (ficticios) de GlowUp Manager
CREATE DATABASE IF NOT EXISTS glowupmanager CHARACTER SET utf8mb4;
USE glowupmanager;
SET NAMES utf8mb4;

CREATE TABLE usuarios (
  usuario_id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  apellidos VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  contrasenia VARCHAR(100) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  fecha_nacimiento DATE NULL,
  patologia VARCHAR(255) NULL
);

CREATE TABLE profesionales (
  profesional_id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  apellidos VARCHAR(120) NOT NULL
);

CREATE TABLE servicios (
  servicio_id INT AUTO_INCREMENT PRIMARY KEY,
  nombre_servicio VARCHAR(120) NOT NULL,
  duracion VARCHAR(20) NOT NULL,
  precio DECIMAL(6,2) NOT NULL,
  profesional_id INT NOT NULL,
  FOREIGN KEY (profesional_id) REFERENCES profesionales(profesional_id)
);

CREATE TABLE citas (
  cita_id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  nota VARCHAR(255) NULL,
  servicio_id INT NOT NULL,
  profesional_id INT NOT NULL,
  estado ENUM('pendiente','completada','cancelada') NOT NULL DEFAULT 'pendiente',
  precio DECIMAL(6,2) NOT NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(usuario_id),
  FOREIGN KEY (servicio_id) REFERENCES servicios(servicio_id),
  FOREIGN KEY (profesional_id) REFERENCES profesionales(profesional_id)
);

INSERT INTO profesionales (nombre, apellidos) VALUES ('Lucía','Ejemplo'), ('Marta','Demo');
INSERT INTO servicios (nombre_servicio, duracion, precio, profesional_id) VALUES
  ('Limpieza facial','60',35,1), ('Manicura','45',18,2), ('Masaje relajante','50',40,1);
