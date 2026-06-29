const sql = require('mssql');

const config = {
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    server: process.env.SQL_SERVER,
    database: process.env.SQL_DATABASE,
    options: {
        encrypt: false,
        trustServerCertificate: true // entorno local / Minikube: handshake TLS off
    }
};

const conectarSQL = async () => {
    try {
        const pool = await sql.connect(config);
        console.log('Conexión exitosa a SQL Server');
        return pool;
    } catch (error) {
        console.error('Error al conectar a SQL Server:', error.message);
    }
};

module.exports = { sql, conectarSQL };
