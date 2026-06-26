const { autenticarConLDAP } = require('./config/ldapClient');

const tests = [
  { usuario: 'profe.test', contrasenia: 'password123' },
  { usuario: 'admin.test', contrasenia: 'password123' },
  { usuario: 'tecnico.test', contrasenia: 'password123' },
  { usuario: 'noexiste', contrasenia: 'x' }
];

(async () => {
  for (const t of tests) {
    try {
      const ok = await autenticarConLDAP(t.usuario, t.contrasenia);
      console.log(`${t.usuario} => ${ok}`);
    } catch (err) {
      console.error(`Error al autenticar ${t.usuario}:`, err && err.message ? err.message : err);
    }
  }
  process.exit(0);
})();
