# Manifiestos opcionales

Esta carpeta contiene manifiestos que no forman parte de la arquitectura principal del proyecto.

## SQL Server interno en Kubernetes

El archivo `sqlserver-deployment.yaml` permite levantar SQL Server dentro del clúster solo para pruebas aisladas.

La arquitectura principal del proyecto utiliza SQL Server externo en una máquina virtual del equipo, representado en Kubernetes mediante:

- `k8s/external/sqlserver-external-service.yaml`

Por lo tanto, para el despliegue final del proyecto no se debe aplicar este manifiesto opcional salvo que se quiera hacer una prueba local sin la VM externa.

Antes de usarlo, revisar credenciales y reemplazar valores sensibles.
