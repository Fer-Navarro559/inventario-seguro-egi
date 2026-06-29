const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Conectores
const { sql, conectarSQL } = require('./config/dbSql');
const { conectarMongo, getDb } = require('./config/dbMongo');
const { autenticarConLDAP } = require('./config/ldapClient');

const app = express();
app.use(cors());
app.use(express.json());

// Pool de SQL reutilizable (se llena al arrancar)
let sqlPool = null;

// ---------- HEALTH ----------
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Backend funcionando' });
});

// ---------- LOGIN (Active Directory) ----------
app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ ok: false, message: 'Faltan usuario o contraseña' });
    }

    try {
        const autenticado = await autenticarConLDAP(username, password);
        if (autenticado) {
            return res.status(200).json({ ok: true, usuario: username });
        }
        return res.status(401).json({ ok: false, message: 'Credenciales incorrectas o sin acceso' });
    } catch (error) {
        console.error('Error en /login:', error.message);
        return res.status(500).json({ ok: false, message: 'Error interno de autenticación' });
    }
});

// ---------- BÚSQUEDA DE EQUIPO (SQL Server + MongoDB) ----------
app.get('/equipos/:id', async (req, res) => {
    const equipoId = req.params.id;

    try {
        // 1. Datos de ubicación/responsable desde SQL Server
        if (!sqlPool) sqlPool = await conectarSQL();

        const resultadoSql = await sqlPool.request()
            .input('equipoId', sql.NVarChar(20), equipoId)
            .query(`
                SELECT
                    e.equipo_id,
                    e.tipo                          AS tipo,
                    e.estado                        AS estado,
                    COALESCE(u.laboratorio, u.aula) AS espacio,
                    u.banco_mesa                    AS banco,
                    r.nombre                        AS responsable
                FROM Equipos e
                LEFT JOIN Ubicaciones u  ON e.equipo_id = u.equipo_id
                LEFT JOIN Responsable r  ON e.equipo_id = r.equipo_id
                WHERE e.equipo_id = @equipoId
            `);

        if (resultadoSql.recordset.length === 0) {
            return res.status(404).json({ ok: false, message: `No existe el equipo ${equipoId}` });
        }

        const datosSql = resultadoSql.recordset[0];

        // 2. Datos de hardware desde MongoDB
        const db = getDb();
        const datosMongo = await db.collection('equipos').findOne({ equipo_id: equipoId });

        // 3. Respuesta unificada
        return res.status(200).json({
            ok: true,
            equipo_id: equipoId,
            sql: {
                espacio: datosSql.espacio || 'Sin ubicación',
                banco: datosSql.banco || 'N/D',
                responsable: datosSql.responsable || 'Sin responsable'
            },
            mongo: datosMongo ? {
                cpu: datosMongo.componentes?.cpu || 'N/D',
                ram: datosMongo.componentes?.ram_gb ? `${datosMongo.componentes.ram_gb}GB` : 'N/D',
                disco: datosMongo.componentes?.almacenamiento || 'N/D'
            } : { cpu: 'Sin datos en Mongo', ram: '-', disco: '-' }
        });

    } catch (error) {
        console.error('Error en /equipos/:id ->', error.message);
        return res.status(500).json({ ok: false, message: 'Error al consultar las bases de datos' });
    }
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    sqlPool = await conectarSQL();
    await conectarMongo();

    app.listen(PORT, () => {
        console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
    });
};

startServer();