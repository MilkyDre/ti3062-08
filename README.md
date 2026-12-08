# ti3062-08 · Sistema de gestión del proyecto integrador

- **Autor:** Camila Herrera (número de lista 08) · TI3062 Seguridad en Cloud Computing, INACAP La Serena
- **URL publicada:** https://ti3062-08.camila-ch-pasten.workers.dev
- **Datos del proyecto:** `data/proyecto-08.json`

## Descripción
Aplicación web estática (HTML, CSS y JavaScript) que reemplaza al informe tradicional. Registra planificación, problemática y requerimientos, análisis cloud, controles NIST SP 800-53 Rev. 5, bitácora y evidencias, implementación, validación y evaluación final. El botón **Generar PDF** construye el documento técnico únicamente a partir de los datos registrados (`js/pdf.js`, con jsPDF).

## Uso
1. Abrir la URL publicada. Los datos se guardan en el navegador (localStorage).
2. Editar los módulos del menú; el panel de resumen se calcula solo.
3. **Exportar JSON** descarga el proyecto; **Importar JSON** restaura el proyecto completo (por ejemplo `data/proyecto-08.json`).
4. **Generar PDF** crea `Documento-tecnico-ti3062-08.pdf`.

## Estructura
- `index.html`, `css/`, `js/app.js`, `js/pdf.js`, `lib/` (jsPDF y autoTable)
- `data/proyecto-08.json`: archivo de datos del proyecto
- `aws/`: aplicación del caso (PHP + MariaDB), scripts de configuración, reglas de auditd y guía de pruebas P1 a P8
- `img/`: capturas de la red base (VPC, subredes, rutas, grupos de seguridad e instancias)
- `docs/`: documento técnico en PDF generado por el sistema

## Resultados de la validación (06-12-2026)
| Prueba | Control NIST | Resultado |
|---|---|---|
| P1 Acceso web e inserción de un incidente | SC-7 | Aprobada |
| P2 BD inaccesible desde fuera y sin IP pública | SC-7 | Aprobada |
| P3 Usuario app_08 con mínimo privilegio | AC-6 | Aprobada |
| P4 bd-08 sin salida a Internet | SC-7(5) | Aprobada |
| P5 SSH con root o contraseña rechazado | AC-17 | Aprobada |
| P6 Administrador sin TOTP rechazado | IA-2(1) | Aprobada |
| P7 Comando fuera de sudoers denegado y auditado | AU-12 | Aprobada |
| P8 Volumen LUKS cerrado ilegible | SC-28(1) | Aprobada |

Los 11 hallazgos (5 desviaciones corregidas durante la validación), las 37 evidencias y la bitácora están en `data/proyecto-08.json` y en el PDF.

## Demostración en la defensa
1. Abrir el sistema publicado y pulsar **Restaurar datos del repositorio**.
2. Cambiar un dato en un módulo (por ejemplo, el estado de una tarea o el resultado de una prueba).
3. Pulsar **Generar PDF** y mostrar que el documento refleja el cambio.
4. Mostrar web-08 respondiendo en el navegador y una prueba en vivo (por ejemplo P5 o P7).

## Seguridad del repositorio
No se versionan credenciales: la contraseña de `app_08` vive solo en `/etc/app08/db.env` de web-08, las llaves privadas en `/root/claves08` y el secreto TOTP en el perfil de `adm08` en bd-08.

## Despliegue
Cloudflare (Workers & Pages): proyecto `ti3062-08` conectado a este repositorio, sin comando de build y con el directorio raíz como salida. Cada commit en `main` se publica automáticamente en https://ti3062-08.camila-ch-pasten.workers.dev.

## Enlaces
- Repositorio: https://github.com/MilkyDre/ti3062-08
- Sistema publicado: https://ti3062-08.camila-ch-pasten.workers.dev
