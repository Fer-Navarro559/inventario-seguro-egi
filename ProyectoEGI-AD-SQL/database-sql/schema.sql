-- PROYECTO EGI — ROL 3: SQL Server
-- Inventario de equipos universitarios
-- Autor: Farid

-- 1. Tabla de Espacios (Aulas y Laboratorios)
CREATE TABLE Espacios (
    aula_id INT IDENTITY(1,1) PRIMARY KEY,
    nombre_bloque VARCHAR(50) NOT NULL,
    capacidad INT NOT NULL
);

-- 2. Tabla de Responsables (Docentes y Técnicos)
CREATE TABLE Responsables (
    responsable_id INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(100) NOT NULL,
    rol VARCHAR(30) CHECK (rol IN ('Docente', 'Tecnico', 'Alumno'))
);

-- 3. Tabla principal de Equipos (Ubicación física)
CREATE TABLE Equipos_Ubicacion (
    equipo_id VARCHAR(20) PRIMARY KEY,
    aula_id INT FOREIGN KEY REFERENCES Espacios(aula_id),
    banco_numero INT NOT NULL,
    responsable_id INT FOREIGN KEY REFERENCES Responsables(responsable_id),
    fecha_mantenimiento DATE NOT NULL
);

-- 4. Tabla de Historial de Mantenimiento (NUEVO — Rol 3)
CREATE TABLE Historial_Mantenimiento (
    historial_id INT IDENTITY(1,1) PRIMARY KEY,
    equipo_id VARCHAR(20) FOREIGN KEY REFERENCES Equipos_Ubicacion(equipo_id),
    fecha DATE NOT NULL,
    tipo VARCHAR(50) CHECK (tipo IN ('Preventivo', 'Correctivo', 'Limpieza')),
    descripcion VARCHAR(255),
    responsable_id INT FOREIGN KEY REFERENCES Responsables(responsable_id)
);

-- =============================================
-- DATOS DE PRUEBA

-- Espacios: 2 aulas + 3 laboratorios
INSERT INTO Espacios (nombre_bloque, capacidad) VALUES
('Aula 101', 30),
('Aula 102', 30),
('Laboratorio de Informatica 1', 25),
('Laboratorio de Informatica 2', 25),
('Laboratorio de Redes', 20);

-- Responsables
INSERT INTO Responsables (nombre, correo, rol) VALUES
('Ing. Juan Perez',    'jperez@itu.edu',    'Docente'),
('Ing. Maria Lopez',   'mlopez@itu.edu',    'Docente'),
('Tec. Carlos Ruiz',   'cruiz@itu.edu',     'Tecnico'),
('Tec. Ana Gomez',     'agomez@itu.edu',    'Tecnico');

-- 10 Equipos (formato id: EQ-XXXX)
INSERT INTO Equipos_Ubicacion (equipo_id, aula_id, banco_numero, responsable_id, fecha_mantenimiento) VALUES
('EQ-1001', 3, 1,  1, '2026-05-15'),
('EQ-1002', 3, 2,  1, '2026-05-15'),
('EQ-1003', 3, 3,  3, '2026-04-10'),
('EQ-1004', 4, 1,  2, '2026-03-20'),
('EQ-1005', 4, 2,  2, '2026-03-20'),
('EQ-1006', 4, 3,  3, '2026-02-18'),
('EQ-1007', 5, 1,  4, '2026-01-12'),
('EQ-1008', 5, 2,  4, '2026-01-12'),
('EQ-1009', 1, 1,  1, '2026-04-05'),
('EQ-1010', 2, 1,  2, '2026-04-05');

-- Historial de mantenimientos
INSERT INTO Historial_Mantenimiento (equipo_id, fecha, tipo, descripcion, responsable_id) VALUES
('EQ-1001', '2026-01-10', 'Preventivo', 'Limpieza interna y revision de hardware', 3),
('EQ-1001', '2026-05-15', 'Correctivo', 'Reemplazo de disco rigido', 3),
('EQ-1002', '2026-02-20', 'Limpieza',   'Limpieza de teclado y monitor', 4),
('EQ-1003', '2026-04-10', 'Preventivo', 'Actualizacion de sistema operativo', 1),
('EQ-1004', '2026-03-20', 'Correctivo', 'Reparacion de fuente de alimentacion', 3),
('EQ-1005', '2026-03-20', 'Limpieza',   'Limpieza general del equipo', 4),
('EQ-1006', '2026-02-18', 'Preventivo', 'Revision de conexiones de red', 2),
('EQ-1007', '2026-01-12', 'Correctivo', 'Cambio de memoria RAM', 3),
('EQ-1008', '2026-01-12', 'Limpieza',   'Limpieza de ventiladores', 4),
('EQ-1009', '2026-04-05', 'Preventivo', 'Revision general del sistema', 1);
