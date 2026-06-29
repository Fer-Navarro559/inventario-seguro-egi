# DESPLIEGUE EN KUBERNETES (Minikube) - ProyectoEGI

Correr TODO en la VM Ubuntu Server. Las VMs SRV-SQL y SRV-DC1
deben estar ENCENDIDAS (SQL Server arrancado) y en la red LAN-SERVER.

Estos manifiestos ya tienen las IPs/credenciales REALES:
- SQL: 192.168.1.20  | usuario inventario_app
- AD : 192.168.1.10  | dominio laboratorio.local

----------------------------------------------------------
PASO 1 - Reemplazar la carpeta k8s vieja por esta corregida
----------------------------------------------------------
# (Desde donde descomprimiste este zip)
cp -r k8s ~/ProyectoEGI-AD-SQL/k8s-corregido
cd ~/ProyectoEGI-AD-SQL

----------------------------------------------------------
PASO 2 - Arrancar Minikube con Calico (OBLIGATORIO para NetworkPolicies)
----------------------------------------------------------
minikube start --driver=docker --cni=calico --memory=4096 --cpus=2

# Esperar a que Calico levante (todos los pods Running):
kubectl get pods -n kube-system

----------------------------------------------------------
PASO 3 - Construir las imagenes DENTRO de minikube
----------------------------------------------------------
# Importante: usar el docker de minikube
eval $(minikube docker-env)

# Construir con los nombres EXACTOS que esperan los deployments:
docker build -t proyectoegi-backend:latest ./backend-api
docker build -t proyectoegi-frontend:latest ./inventario-web

----------------------------------------------------------
PASO 4 - Aplicar manifiestos (ORDEN IMPORTA)
----------------------------------------------------------
cd k8s-corregido

# a) Mongo (DB interna)
kubectl apply -f mongodb/

# b) Servicios externos (apuntan a las VMs Windows)
kubectl apply -f external/

# c) Backend (configmap + secret + deployment + service)
kubectl apply -f backend/

# d) Frontend
kubectl apply -f frontend/

# Ver que todo arranque:
kubectl get pods
kubectl get svc

----------------------------------------------------------
PASO 5 - Cargar datos en Mongo (una vez que el pod este Running)
----------------------------------------------------------
# Nombre del pod de mongo:
kubectl get pods | grep mongodb
# Copiar el JSON y cargarlo (ajustar NOMBRE_POD):
kubectl cp ../database-mongo/inventario.json NOMBRE_POD:/tmp/inventario.json
kubectl exec -it NOMBRE_POD -- mongoimport --db InventarioDB --collection equipos --file /tmp/inventario.json --jsonArray

----------------------------------------------------------
PASO 6 - Aplicar NetworkPolicies (Zero-Trust) AL FINAL
----------------------------------------------------------
# Primero probar SIN policies que todo conecta. Despues:
kubectl apply -f network/

# Ver las policies activas:
kubectl get networkpolicy

----------------------------------------------------------
PASO 7 - Acceder al frontend (simula NAT del pfSense)
----------------------------------------------------------
minikube service frontend-service --url
# Abre la URL que te da en el navegador. Login: jdocente / (su pass)

----------------------------------------------------------
VERIFICAR / DEBUG
----------------------------------------------------------
# Logs del backend (ver "Conexion exitosa a SQL Server"):
kubectl logs -l app=backend --tail=30

# Si el backend no conecta a SQL: revisar que MSSQLSERVER este
# corriendo en la VM (Start-Service MSSQLSERVER) y que el ping
# 192.168.1.20 funcione desde dentro del pod.

# Probar el endpoint dentro del cluster:
kubectl exec -it $(kubectl get pod -l app=backend -o name) -- wget -qO- http://localhost:3000/equipos/EQ-1001
