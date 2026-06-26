# Documentación de Seguridad — Identidad y Firewall Perimetral

## Rol: Servidor LDAP + Firewall Perimetral (GUFW)

## 1. Servidor de Identidad (OpenLDAP)

### Estructura de Unidades Organizativas
- `ou=profesores`
- `ou=administradores`
- `ou=tecnicos`

Definidas en `ldap/01_estructura.ldif`.

### Usuarios de prueba
Definidos en `ldap/02_usuarios.ldif`:
- `profe_test` (ou=profesores)
- `admin_test` (ou=administradores)
- `tecnico_test` (ou=tecnicos)

### Script de carga automatizada
`ldap/cargar_ldap.ps1` — copia los archivos LDIF al contenedor y ejecuta `ldapadd`.

## 2. Pruebas de Autenticación

Verificación realizada con `ldapsearch` directamente contra el contenedor:

**Login exitoso** (credenciales correctas):
docker exec -it inventario-ldap ldapsearch -x -D "cn=profe_test,ou=profesores,dc=itu,dc=edu" -w password123 -b "dc=itu,dc=edu" "(cn=profe_test)"

**Login fallido** (credenciales incorrectas):
docker exec -it inventario-ldap ldapsearch -x -D "cn=profe_test,ou=profesores,dc=itu,dc=edu" -w clave_falsa -b "dc=itu,dc=edu" "(cn=profe_test)"

## 3. Firewall Perimetral (GUFW/UFW)

### Política por defecto
- Tráfico entrante: **DENY** (Zero-Trust)
- Tráfico saliente: **ALLOW**

### Tabla de reglas DMZ

| Dirección | Origen | Destino | Puerto/Protocolo | Acción | Propósito |
|---|---|---|---|---|---|
| Entrante | Any | Frontend | 80/TCP | ALLOW | Acceso público a la web |
| Entrante | Any | ldap-service | 389, 636/TCP | REJECT | Bloquear LDAP externo |
| Entrante | Any | ubicacion-db | 1433/TCP | REJECT | Bloquear SQL externo |
| Entrante | Any | inventario-db | 27017/TCP | REJECT | Bloquear MongoDB externo |

Script completo en `firewall/reglas_ufw.sh`.

### Estado verificado (`sudo ufw status verbose`)
*(Insertar captura: `capturas/ufw_status_verbose.png`)*

## 4. NAT hacia Minikube

Configuración en `/etc/ufw/before.rules` (copia en `firewall/before.rules.txt`) para redirigir el tráfico entrante del puerto 80 hacia el NodePort del Frontend en Minikube.

- IP de Minikube: `192.168.49.2`
- NodePort: *(pendiente de definición final por el rol de Kubernetes)*

## 5. Validación NetworkPolicies + GUFW

*(Pendiente — coordinar con el rol de Kubernetes para confirmar que las NetworkPolicies del namespace no contradicen las reglas de GUFW)*