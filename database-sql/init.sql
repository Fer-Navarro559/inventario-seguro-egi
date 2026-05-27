-- Crear tabla de espacios
CREATE TABLE Espacios (
    aula_id INT PRIMARY KEY IDENTITY(1,1),
    nombre_bloque VARCHAR(50),
    tipo_espacio VARCHAR(50) -- 'Laboratorio' o 'Aula Común'
);

-- Crear tabla de equipos (Ubicación)
CREATE TABLE Equipos_Ubicacion (
    equipo_id VARCHAR(20) PRIMARY KEY, -- Ej: 'EQ-1001'
    aula_id INT FOREIGN KEY REFERENCES Espacios(aula_id),
    banco_numero INT,
    responsable_nombre VARCHAR(100),
    fecha_mantenimiento DATE
);