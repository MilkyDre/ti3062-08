CREATE DATABASE IF NOT EXISTS ti3062_08 CHARACTER SET utf8mb4;
USE ti3062_08;
CREATE TABLE IF NOT EXISTS activos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  tipo VARCHAR(40) NOT NULL
);
CREATE TABLE IF NOT EXISTS incidentes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  activo_id INT NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  severidad ENUM('Baja','Media','Alta') NOT NULL,
  creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_incidente_activo FOREIGN KEY (activo_id) REFERENCES activos(id)
);
INSERT INTO activos (nombre, tipo) SELECT * FROM (SELECT 'Servidor web web-08','Servidor' UNION SELECT 'Base de datos bd-08','Base de datos' UNION SELECT 'Estación de administración','Equipo') t
WHERE NOT EXISTS (SELECT 1 FROM activos);
