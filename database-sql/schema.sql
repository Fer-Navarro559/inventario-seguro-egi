-- 1. Crear tabla de Aulas / Laboratorios
CREATE TABLE Espacios (
    aula_id INT IDENTITY(1,1) PRIMARY KEY,
    nombre_bloque VARCHAR(50) NOT NULL, -- Ej: 'Laboratorio 1', 'Aula 105'
    capacidad INT NOT NULL
);

-- 2. Crear tabla de Responsables (Docentes o Técnicos)
CREATE TABLE Responsables (
    responsable_id INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(100) NOT NULL,
    rol VARCHAR(30) CHECK (rol IN ('Docente', 'Tecnico', 'Alumno'))
);

-- 3. Crear tabla principal de Equipos (Ubicación física)
CREATE TABLE Equipos_Ubicacion (
    equipo_id VARCHAR(20) PRIMARY KEY, -- Ej: 'EQ-1001', 'EQ-1002'
    aula_id INT FOREIGN KEY REFERENCES Espacios(aula_id),
    banco_numero INT NOT NULL,
    responsable_id INT FOREIGN KEY REFERENCES Responsables(responsable_id),
    fecha_mantenimiento DATE NOT NULL
);

-- 4. Insertar datos de prueba iniciales
INSERT INTO Espacios (nombre_bloque, capacidad) VALUES ('Laboratorio de Informatica 1', 25);
INSERT INTO Responsables (nombre, correo, rol) VALUES ('Ing. Juan Perez', 'jperez@itu.edu', 'Docente');

-- Insertamos un equipo en el banco 5 del Lab 1, a cargo de Juan Perez
INSERT INTO Equipos_Ubicacion (equipo_id, aula_id, banco_numero, responsable_id, fecha_mantenimiento) 
VALUES ('EQ-1001', 1, 5, 1, '2026-05-15');