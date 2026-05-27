const ldap = require('ldapjs');

const autenticarConLDAP = (usuario, contrasenia) => {
    return new Promise((resolve, reject) => {
        // 1. Crear el cliente apuntando al servidor LDAP
        const client = ldap.createClient({
            url: process.env.LDAP_URL
        });

        // 2. Construir el DN (Distinguished Name) del usuario
        // Ej: uid=juan.perez,dc=itu,dc=edu
        const userDN = `uid=${usuario},${process.env.LDAP_BASEDN}`;

        // 3. Intentar el inicio de sesión (Bind)
        client.bind(userDN, contrasenia, (err) => {
            if (err) {
                console.log(`Intento de login fallido para: ${usuario}`);
                client.destroy();
                return resolve(false); // Credenciales incorrectas
            }
            
            console.log(`Usuario autenticado exitosamente vía LDAP: ${usuario}`);
            client.destroy();
            resolve(true); // Autenticación exitosa
        });
    });
};

module.exports = { autenticarConLDAP };