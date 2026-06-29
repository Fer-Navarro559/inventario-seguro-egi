# ProyectoEGI - Ecosistema de Inventario Seguro

Sistema de inventario de PCs de laboratorio.
Frontend + Backend Node.js + MongoDB (hardware) + SQL Server (ubicacion)
+ login contra Active Directory. Todo contenerizado, desplegable en
Docker Compose y en Kubernetes (Minikube) con NetworkPolicies Zero-Trust.

DATOS REALES YA CONFIGURADOS:
  SQL Server : 192.168.1.20  (usuario inventario_app / Inventario.2025!)
  Active Dir : 192.168.1.10  (dominio laboratorio.local, login jdocente)
  Equipos    : EQ-1001 a EQ-1010

REQUISITOS: las VMs SRV-SQL y SRV-DC1 deben estar ENCENDIDAS, en la red
LAN-SERVER, y el servicio SQL Server arrancado (Start-Service MSSQLSERVER).

==========================================================
 OPCION A - LEVANTAR CON DOCKER COMPOSE (lo mas simple)
==========================================================
cd ProyectoEGI-AD-SQL
docker compose up --build -d

# Cargar datos en Mongo (una sola vez):
chmod +x cargar-mongo.sh
./cargar-mongo.sh

# Probar:
curl http://localhost:3000/health
curl http://localhost:3000/equipos/EQ-1001
# Web en el navegador: http://IP-DE-LA-VM:8080  (login jdocente)

# Ver logs del backend (debe decir "Conexion exitosa a SQL Server"):
docker logs inventario-backend --tail 20

==========================================================
 OPCION B - DESPLEGAR EN KUBERNETES (Minikube)  [Cloud Computing]
==========================================================
Ver la guia paso a paso en:  k8s/DESPLEGAR-K8S.md

Resumen:
  minikube start --driver=docker --cni=calico --memory=4096 --cpus=2
  eval $(minikube docker-env)
  docker build -t proyectoegi-backend:latest ./backend-api
  docker build -t proyectoegi-frontend:latest ./inventario-web
  kubectl apply -f k8s/mongodb/
  kubectl apply -f k8s/external/
  kubectl apply -f k8s/backend/
  kubectl apply -f k8s/frontend/
  kubectl apply -f k8s/network/      # NetworkPolicies Zero-Trust (al final)
  minikube service frontend-service --url

==========================================================
 ESTRUCTURA
==========================================================
backend-api/      Backend Node.js (Express): /login (AD), /equipos/:id (SQL+Mongo)
inventario-web/   Frontend (Vite + nginx)
database-sql/     schema.sql + diagrama ER (estructura SQL Server)
database-mongo/   inventario.json (documentos de hardware)
cargar-mongo.sh   Carga el JSON en la coleccion 'equipos' de Mongo
docker-compose.yml  Despliegue local con Docker
k8s/              Manifiestos Kubernetes + DESPLEGAR-K8S.md
docs/             Documentacion de despliegue
