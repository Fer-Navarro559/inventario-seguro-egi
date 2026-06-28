import './style.css'

// URL de nuestra API del Backend
const API_URL = '/api';

// Elementos del DOM (Login)
const loginSection = document.getElementById('login-section');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const appSection = document.getElementById('search-section');

// Elementos del DOM (Panel de Búsqueda)
const searchSection = document.getElementById('search-section');
const userDisplay = document.getElementById('user-display');
const btnLogout = document.getElementById('btn-logout');
const btnBuscar = document.getElementById('btn-buscar');
const equipoIdInput = document.getElementById('equipo-id');
const resultadoContainer = document.getElementById('resultado-container');

// 1. Manejo del Login (Simulación LDAP por ahora)
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const contrasenia = document.getElementById('password').value;

    if (!username || !contrasenia) {
        loginError.textContent = 'Ingresá usuario y contraseña.';
        loginError.style.display = 'block';
        return;
    }

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username,
                password: contrasenia
            })
        });

        const data = await response.json();

        if (!response.ok || !data.ok) {
            loginError.textContent = data.message || 'Credenciales inválidas.';
            loginError.style.display = 'block';
            return;
        }

        loginSection.style.display = 'none';
        appSection.style.display = 'block';
        userDisplay.textContent = data.user?.username || username;
        loginError.style.display = 'none';

        if (typeof cargarInventario === 'function') {
            cargarInventario();
        }
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        loginError.textContent = 'No se pudo conectar con el servidor de autenticación.';
        loginError.style.display = 'block';
    }
});

// 2. Manejo del Buscador (Fetch al Backend)
btnBuscar.addEventListener('click', async () => {
    const id = equipoIdInput.value.trim();
    if (!id) return alert('Por favor, ingresa un ID de equipo');

    try {
        // Hacemos una prueba tocando el endpoint de salud del Back
        const resHealth = await fetch(`${API_URL}/health`);
        const dataHealth = await resHealth.json();
        console.log('Conexión con el Backend:', dataHealth.message);

        // Simulamos la respuesta unificada que devolverá el controlador del Back
        resultadoContainer.style.display = 'grid';
        
        // Datos de SQL
        document.getElementById('res-aula').textContent = 'Laboratorio de Informática 1';
        document.getElementById('res-banco').textContent = 'Banco 5';
        document.getElementById('res-responsable').textContent = 'Ing. Juan Perez';

        // Datos de Mongo
        document.getElementById('res-cpu').textContent = 'Intel Core i7-11700';
        document.getElementById('res-ram').textContent = '16GB DDR4';
        document.getElementById('res-disco').textContent = '512GB SSD NVMe';

    } catch (error) {
        console.error('Error al conectar con el backend:', error);
        alert('No se pudo conectar con el backend.');
    }
});

// 3. Cerrar Sesión
btnLogout.addEventListener('click', () => {
    searchSection.style.display = 'none';
    resultadoContainer.style.display = 'none';
    loginSection.style.display = 'block';
    loginForm.reset();
});
