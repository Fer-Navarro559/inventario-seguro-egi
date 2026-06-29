import './style.css'

// El frontend habla con el backend a través del proxy /api de nginx
const API_URL = '/api';

// Elementos del DOM (Login)
const loginSection = document.getElementById('login-section');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');

// Elementos del DOM (Panel de Búsqueda)
const searchSection = document.getElementById('search-section');
const userDisplay = document.getElementById('user-display');
const btnLogout = document.getElementById('btn-logout');
const btnBuscar = document.getElementById('btn-buscar');
const equipoIdInput = document.getElementById('equipo-id');
const resultadoContainer = document.getElementById('resultado-container');

// ---------- 1. LOGIN REAL contra el backend (AD) ----------
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    loginError.style.display = 'none';

    try {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await res.json();

        if (res.ok && data.ok) {
            loginSection.style.display = 'none';
            searchSection.style.display = 'block';
            userDisplay.textContent = data.usuario || username;
        } else {
            loginError.textContent = data.message || 'Credenciales incorrectas o sin acceso.';
            loginError.style.display = 'block';
        }
    } catch (error) {
        console.error('Error al conectar con el backend:', error);
        loginError.textContent = 'No se pudo conectar con el servidor.';
        loginError.style.display = 'block';
    }
});

// ---------- 2. BÚSQUEDA REAL (SQL + Mongo) ----------
btnBuscar.addEventListener('click', async () => {
    const id = equipoIdInput.value.trim();
    if (!id) return alert('Por favor, ingresa un ID de equipo');

    try {
        const res = await fetch(`${API_URL}/equipos/${encodeURIComponent(id)}`);
        const data = await res.json();

        if (!res.ok || !data.ok) {
            resultadoContainer.style.display = 'none';
            alert(data.message || `No se encontró el equipo ${id}`);
            return;
        }

        resultadoContainer.style.display = 'grid';

        // Datos de SQL Server
        document.getElementById('res-aula').textContent = data.sql.espacio;
        document.getElementById('res-banco').textContent = 'Banco ' + data.sql.banco;
        document.getElementById('res-responsable').textContent = data.sql.responsable;

        // Datos de MongoDB
        document.getElementById('res-cpu').textContent = data.mongo.cpu;
        document.getElementById('res-ram').textContent = data.mongo.ram;
        document.getElementById('res-disco').textContent = data.mongo.disco;

    } catch (error) {
        console.error('Error al conectar con el backend:', error);
        alert('No se pudo conectar con el backend.');
    }
});

// ---------- 3. CERRAR SESIÓN ----------
btnLogout.addEventListener('click', () => {
    searchSection.style.display = 'none';
    resultadoContainer.style.display = 'none';
    loginSection.style.display = 'block';
    loginForm.reset();
});
