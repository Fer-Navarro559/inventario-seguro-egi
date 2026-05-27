const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Importar los conectores
const { conectarSQL } = require('./config/dbSql');
const { conectarMongo } = require('./config/dbMongo');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Backend funcionando' });
});

const PORT = process.env.PORT || 3000;

// Inicializar el servidor y las bases de datos
const startServer = async () => {
    // 1. Probar conexiones
    await conectarSQL();
    await conectarMongo();

    // 2. Encender Express
    app.listen(PORT, () => {
        console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
    });
};

startServer();