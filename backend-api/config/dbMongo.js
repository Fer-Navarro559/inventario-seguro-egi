const { MongoClient } = require('mongodb');

const url = process.env.MONGO_URI;
const client = new MongoClient(url);
const dbName = process.env.MONGO_DATABASE;

let db;

const conectarMongo = async () => {
    try {
        await client.connect();
        console.log('Conexión exitosa a MongoDB');
        db = client.db(dbName);
        return db;
    } catch (error) {
        console.error('Error al conectar a MongoDB:', error.message);
        // process.exit(1);
    }
};

// Función para obtener la instancia de la BD desde los controladores
const getDb = () => {
    if (!db) {
        throw new Error('La base de datos de Mongo no ha sido inicializada.');
    }
    return db;
};

module.exports = { conectarMongo, getDb };