const ldap = require('ldapjs');

const construirUserDN = (usuario) => {
    const template = process.env.LDAP_USER_DN_TEMPLATE;

    if (template && template.trim()) {
        return template.replace(/\{\{username\}\}/g, usuario);
    }

    return `uid=${usuario},${process.env.LDAP_BASEDN}`;
};

const autenticarConLDAP = (usuario, contrasenia) => {
    return new Promise((resolve, reject) => {
        const client = ldap.createClient({
            url: process.env.LDAP_URL
        });

        const userDN = construirUserDN(usuario);

        client.bind(userDN, contrasenia, (err) => {
            if (err) {
                console.log(`Intento de login fallido para: ${usuario}`);
                client.destroy();
                return resolve(false);
            }

            console.log(`Usuario autenticado exitosamente vía LDAP: ${usuario}`);
            client.destroy();
            resolve(true);
        });
    });
};

module.exports = { autenticarConLDAP, construirUserDN };
