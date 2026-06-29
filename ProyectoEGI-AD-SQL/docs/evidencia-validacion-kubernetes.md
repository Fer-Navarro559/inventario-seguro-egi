# Evidencia de Validación Kubernetes

## Namespace utilizado

El despliegue fue validado en el namespace:

inventario-secure

## Pods

Comando ejecutado:

kubectl get pods -n inventario-secure

Resultado validado:

- backend: Running
- frontend: Running
- mongodb: Running

## Servicios

Comando ejecutado:

kubectl get svc -n inventario-secure

Servicios validados:

- backend-service: ClusterIP, puerto 3000
- frontend-service: NodePort, puerto 30081
- mongodb-service: ClusterIP, puerto 27017
- ldap-service: ClusterIP, puerto 389
- sqlserver-service: ClusterIP, puerto 1433

## Endpoints

Comando ejecutado:

kubectl get endpoints -n inventario-secure

Endpoints validados:

- backend-service: pod backend, puerto 3000
- frontend-service: pod frontend, puerto 80
- mongodb-service: pod mongodb, puerto 27017
- ldap-service: 192.168.100.20:389
- sqlserver-service: 192.168.100.10:1433

## PVC

Comando ejecutado:

kubectl get pvc -n inventario-secure

Resultado validado:

- mongodb-pvc: Bound, 1Gi, ReadWriteOnce

## NetworkPolicies

Comando ejecutado:

kubectl get networkpolicy -n inventario-secure

Políticas aplicadas:

- default-deny-all
- allow-dns-egress
- allow-ingress-to-frontend
- allow-frontend-to-backend
- allow-frontend-egress-to-backend
- allow-backend-to-mongodb
- allow-backend-egress-to-mongodb
- allow-backend-egress-to-external-services

## Validación funcional

Comando ejecutado:

curl http://192.168.49.2:30081/api/health

Respuesta obtenida:

{"status":"OK","message":"Backend funcionando"}

## Estado de MongoDB

MongoDB fue desplegado con PVC y se importaron 6 documentos iniciales en la base InventarioDB, colección equipos.

## Estado de SQL Server y LDAP

SQL Server y LDAP fueron representados mediante Service + Endpoints porque son servicios externos alojados en máquinas virtuales.

La validación de conectividad real queda pendiente hasta contar con las VMs correspondientes disponibles.
