# ti3062-08 · Sistema de gestión del proyecto integrador

- **Autor:** Camila Herrera (número de lista 08) · TI3062 Seguridad en Cloud Computing, INACAP La Serena
- **URL publicada:** https://ti3062-08.pages.dev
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

## Despliegue
Cloudflare Pages: proyecto `ti3062-08`, sin comando de build y directorio de salida `/`.

## Enlaces
- Repositorio: https://github.com/MilkyDre/ti3062-08
- Sistema publicado: https://ti3062-08.pages.dev (se activa al conectar Cloudflare Pages)
