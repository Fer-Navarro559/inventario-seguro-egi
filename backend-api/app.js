const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Importar los conectores
const { conectarSQL } = require('./config/dbSql');
const { conectarMongo, getDb } = require('./config/dbMongo');
const { autenticarConLDAP } = require('./config/ldapClient');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Backend funcionando' });
});

app.get('/equipos', async (req, res) => {
    try {
        const db = getDb();
        const equipos = await db.collection('equipos').find({}).limit(50).toArray();

        return res.status(200).json({
            ok: true,
            count: equipos.length,
            data: equipos
        });
    } catch (error) {
        console.error('Error en /equipos:', error.message);

        return res.status(500).json({
            ok: false,
            message: 'Error al consultar equipos'
        });
    }
});


app.post('/auth/login', async (req, res) => {
    const { username, usuario, password, contrasenia } = req.body || {};

    const user = username || usuario;
    const pass = password || contrasenia;

    if (!user || !pass) {
        return res.status(400).json({
            ok: false,
            message: 'Usuario y contraseña son obligatorios'
        });
    }

    try {
        if (process.env.AUTH_MODE === 'demo') {
            const usuariosDemo = {
                'admin.test': 'password123',
                'profe.test': 'password123',
                'tecnico.test': 'password123'
            };

            if (usuariosDemo[user] === pass) {
                return res.status(200).json({
                    ok: true,
                    message: 'Login demo exitoso',
                    user: {
                        username: user,
                        authProvider: 'demo'
                    }
                });
            }

            return res.status(401).json({
                ok: false,
                message: 'Credenciales inválidas'
            });
        }

        const autenticado = await autenticarConLDAP(user, pass);

        if (!autenticado) {
            return res.status(401).json({
                ok: false,
                message: 'Credenciales inválidas'
            });
        }

        return res.status(200).json({
            ok: true,
            message: 'Login exitoso',
            user: {
                username: user,
                authProvider: 'ldap'
            }
        });
    } catch (error) {
        console.error('Error en /auth/login:', error.message);

        return res.status(500).json({
            ok: false,
            message: 'Error interno de autenticación'
        });
    }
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