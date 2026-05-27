const sql = require('mssql');

const config = {
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    server: process.env.SQL_SERVER, 
    database: process.env.SQL_DATABASE,
    options: {
        encrypt: true,
        trustServerCertificate: true // Crucial para entornos de desarrollo local/Minikube
    }
};

const conectarSQL = async () => {
    try {
        const pool = await sql.connect(config);
        console.log('Conexión exitosa a SQL Server');
        return pool;
    } catch (error) {
        console.error('Error al conectar a SQL Server:', error.message);
        // process.exit(1); // Detiene la app si no hay BD (útil para que K8s sepa que falló)
    }
};

module.exports = { sql, conectarSQL };