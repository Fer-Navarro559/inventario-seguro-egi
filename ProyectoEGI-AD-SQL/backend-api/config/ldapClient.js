const ldap = require('ldapjs');

/**
 * Autentica un usuario contra Active Directory (VM SRV-DC1).
 * AD no usa "uid=usuario,dc=..." como OpenLDAP. AD acepta el bind
 * directamente con el UPN: usuario@dominio  (ej: jdocente@ITU.Local).
 */
const autenticarConLDAP = (usuario, contrasenia) => {
    return new Promise((resolve) => {
        const client = ldap.createClient({
            url: process.env.LDAP_URL,            // ej: ldap://192.168.1.10:389
            reconnect: false,
            timeout: 5000,
            connectTimeout: 5000
        });

        // Si el cliente no puede ni conectar al server, no colgar la promesa.
        client.on('error', (err) => {
            console.error('Error de conexión LDAP:', err.message);
            try { client.destroy(); } catch (e) {}
            resolve(false);
        });

        // AD: bind con User Principal Name -> usuario@DOMINIO
        const userUPN = `${usuario}@${process.env.LDAP_DOMAIN}`;

        client.bind(userUPN, contrasenia, (err) => {
            if (err) {
                console.log(`Login AD fallido para: ${usuario} (${err.message})`);
                try { client.destroy(); } catch (e) {}
                return resolve(false);
            }
            console.log(`Usuario autenticado en AD: ${usuario}`);
            try { client.destroy(); } catch (e) {}
            resolve(true);
        });
    });
};

module.exports = { autenticarConLDAP };
