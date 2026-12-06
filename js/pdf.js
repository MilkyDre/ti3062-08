// Genera el documento técnico únicamente a partir de los datos del proyecto.
// buildPdf(jsPDFCtor, data) devuelve un objeto jsPDF. No contiene contenido del proyecto en el código.
(function (root) {
  const clean = (s) => String(s == null ? '' : s)
    .replace(/→/g, '->').replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/[“”]/g, '"').replace(/[‘’]/g, "'");

  function buildPdf(JsPDF, d, opts) {
    opts = opts || {};
    const doc = new JsPDF({ unit: 'pt', format: 'letter' });
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
    const M = 54, CW = W - 2 * M;
    let y = M;
    const gen = opts.fechaGeneracion || new Date().toLocaleString('es-CL');

    const need = (h) => { if (y + h > H - M) { doc.addPage(); y = M; } };
    const h1 = (t) => { need(40); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(31, 56, 100); doc.text(clean(t), M, y); y += 8; doc.setDrawColor(31, 56, 100); doc.line(M, y, W - M, y); y += 18; };
    const h2 = (t) => { need(30); doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.setTextColor(47, 84, 150); doc.text(clean(t), M, y); y += 15; };
    const p = (t, size) => {
      if (!t) return; doc.setFont('helvetica', 'normal'); doc.setFontSize(size || 10); doc.setTextColor(30);
      const lines = doc.splitTextToSize(clean(t), CW);
      lines.forEach((l) => { need(14); doc.text(l, M, y); y += 13; }); y += 4;
    };
    const bullets = (arr) => (arr || []).forEach((t) => {
      doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(30);
      const lines = doc.splitTextToSize(clean(t), CW - 14);
      lines.forEach((l, i) => { need(14); if (i === 0) doc.text('-', M + 2, y); doc.text(l, M + 14, y); y += 13; }); y += 2;
    });
    const table = (head, rows, widths) => {
      if (!rows || !rows.length) { p('Sin registros en el sistema.'); return; }
      doc.autoTable({
        startY: y, head: [head.map(clean)], body: rows.map((r) => r.map(clean)), margin: { left: M, right: M },
        styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 3, overflow: 'linebreak', textColor: 30 },
        headStyles: { fillColor: [217, 226, 243], textColor: 20, fontStyle: 'bold' },
        columnStyles: widths ? Object.fromEntries(widths.map((w, i) => [i, { cellWidth: w }])) : undefined,
      });
      y = doc.lastAutoTable.finalY + 12;
    };
    const figure = (e, n) => {
      if (!e.img) { p(`${e.id} - ${e.titulo}: sin imagen adjunta. ${e.descripcion} (Ref: ${e.ref})`); return; }
      const w = Math.min(CW, 440), h = w * (e.h / e.w);
      need(h + 44);
      doc.addImage(e.img, 'JPEG', M + (CW - w) / 2, y, w, h); y += h + 12;
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(60);
      doc.text(clean(`Figura ${n}. ${e.id} - ${e.titulo}`), M, y); y += 11;
      doc.setFont('helvetica', 'normal');
      doc.splitTextToSize(clean(`${e.descripcion} Referencia: ${e.ref}.`), CW).forEach((l) => { need(12); doc.text(l, M, y); y += 11; }); y += 8;
    };

    // 0 Portada
    y = 150; doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.setTextColor(31, 56, 100);
    doc.splitTextToSize(clean(d.meta.titulo), CW).forEach((l) => { doc.text(l, W / 2, y, { align: 'center' }); y += 26; });
    y += 10; doc.setFontSize(12); doc.setTextColor(60); doc.setFont('helvetica', 'normal');
    doc.text('Documento técnico generado por el sistema de gestión', W / 2, y, { align: 'center' }); y += 40;
    table(['Campo', 'Detalle'], [
      ['Estudiante', d.meta.estudiante], ['Número de lista (NN)', d.meta.nn], ['Asignatura', d.meta.asignatura], ['Docente', d.meta.docente],
      ['Fecha de generación', gen], ['URL del sistema', d.meta.urlSistema], ['URL del repositorio', d.meta.urlRepo],
    ], [150, CW - 150]);
    doc.addPage(); y = M;

    // 1 Planificación
    h1('1. Planificación y gestión');
    const ts = d.tareas, comp = ts.filter((t) => t.estado === 'Completada').length;
    p(`Avance: ${ts.length ? Math.round((comp / ts.length) * 100) : 0}% (${comp} de ${ts.length} tareas completadas).`);
    h2('Hitos'); table(['ID', 'Hito', 'Fecha'], d.hitos.map((h) => [h.id, h.nombre, h.fecha]), [40, CW - 130, 90]);
    h2('Tareas por rol y cronograma');
    table(['ID', 'Tarea', 'Hito', 'Rol', 'Responsable', 'Inicio', 'Término', 'Dep.', 'Estado'],
      ts.map((t) => [t.id, t.titulo, t.hito, t.rol, t.responsable, t.inicio, t.fin, t.dependencia, t.estado]), [26, 132, 26, 60, 56, 50, 50, 26, 56]);

    // 2 Problemática
    const pr = d.problematica;
    h1('2. Problemática, requerimientos, dependencias y limitaciones');
    h2('Contexto'); p(pr.contexto);
    h2('Actores'); bullets(pr.actores); h2('Procesos afectados'); bullets(pr.procesos); h2('Necesidades críticas'); bullets(pr.necesidades);
    h2('Características clave');
    table(['Característica', 'Detalle', 'Influencia en el diseño'], pr.caracteristicas.map((c) => [c.titulo, c.detalle, c.influencia]), [90, 220, CW - 310]);
    h2('Requerimientos funcionales'); table(['ID', 'Requerimiento'], pr.rf.map((r) => [r.id, r.texto]), [50, CW - 50]);
    h2('Requerimientos no funcionales'); table(['ID', 'Categoría', 'Requerimiento'], pr.rnf.map((r) => [r.id, r.categoria, r.texto]), [50, 80, CW - 130]);
    h2('Dependencias y componentes críticos'); table(['Dependencia', 'Impacto en el diseño'], pr.dependencias.map((x) => [x.nombre, x.impacto]), [190, CW - 190]);
    h2('Limitaciones'); table(['Tipo', 'Limitación', 'Impacto'], pr.limitaciones.map((x) => [x.tipo, x.texto, x.impacto]), [60, 240, CW - 300]);

    // 3 Cloud
    const c = d.cloud;
    h1('3. Alternativas cloud y selección');
    const labels = [['Servicio equivalente', 'servicio'], ['Pertinencia', 'pertinencia'], ['Seguridad', 'seguridad'], ['Disponibilidad', 'disponibilidad'], ['Costo mensual estimado', 'costo'], ['Fuente del costo', 'fuente'], ['Beneficios', 'beneficios'], ['Limitaciones', 'limitaciones'], ['Riesgos', 'riesgos']];
    const pv = c.proveedores;
    table(['Criterio'].concat(pv.map((x) => x.nombre)), labels.map(([l, k]) => [l].concat(pv.map((x) => x[k]))), [100].concat(pv.map(() => (CW - 100) / pv.length)));
    h2(`Selección: ${c.seleccion.proveedor}`); p(c.seleccion.justificacion); h2('Alineación con Gobierno TI'); p(c.seleccion.govTI);

    // 4 NIST
    const n = d.nist;
    h1('4. Controles NIST SP 800-53 Rev. 5');
    h2('Componentes que requieren control de acceso');
    table(['Componente', 'Tipo', 'Rol protector'], n.componentes.map((x) => [x.componente, x.tipo, x.proteccion]), [190, 80, CW - 270]);
    h2('Controles seleccionados, justificación y estado');
    table(['Código', 'Control', 'Riesgo mitigado', 'Punto de aplicación', 'Capa', 'Req.', 'Estado'],
      n.controles.map((x) => [x.codigo, x.nombre, x.riesgo, x.punto, x.capa, x.req, x.estado]), [42, 70, 105, 115, 50, 42, 48]);
    h2('Integración por capas'); table(['Capa', 'Integración en la arquitectura'], n.capas.map((x) => [x.capa, x.texto]), [90, CW - 90]);

    // 5 Implementación
    const im = d.implementacion;
    h1('5. Implementación');
    h2('Topología'); table(['Componente', 'Valor / configuración', 'Estado'], im.topologia.map((x) => [x.componente, x.valor, x.estado]), [110, CW - 220, 110]);
    h2('Security Groups'); table(['Grupo', 'Entrada permitida', 'Origen'], im.sgs.map((x) => [x.grupo, x.puerto, x.origen]), [110, 180, CW - 290]);
    h2('Endurecimiento del sistema operativo'); table(['Configuración', 'Comando o archivo aplicado', 'Estado'], im.hardening.map((x) => [x.item, x.comando, x.estado]), [150, CW - 240, 90]);
    h2('Disponibilidad y respaldo');
    table(['Elemento', 'Detalle'], [['Zona de disponibilidad', im.disponibilidad.az], ['Respaldo automatizado', im.disponibilidad.respaldo], ['Restauración probada', im.disponibilidad.restauracion], ['Snapshots', im.disponibilidad.snapshots]], [120, CW - 120]);
    h2('Bitácora de implementación');
    table(['Fecha', 'Configuración', 'Responsable', 'Evidencia'], d.bitacora.map((b) => [b.fecha, b.config, b.responsable, b.evidencia]), [60, CW - 230, 90, 80]);
    h2('Evidencias de implementación');
    let fig = 1; d.evidencias.filter((e) => e.seccion !== '6').forEach((e) => figure(e, fig++));

    // 6 Validación
    const v = d.validacion;
    h1('6. Validación');
    const ap = v.pruebas.filter((x) => x.estado === 'Aprobada').length, fa = v.pruebas.filter((x) => x.estado === 'Fallida').length, pe = v.pruebas.length - ap - fa;
    p(`Pruebas: ${ap} aprobadas, ${fa} fallidas, ${pe} pendientes de ejecución (total ${v.pruebas.length}).`);
    table(['ID', 'Objetivo', 'Comando', 'Esperado', 'Obtenido', 'Estado', 'Evid.', 'NIST'],
      v.pruebas.map((x) => [x.id, x.objetivo, x.comando, x.esperado, x.obtenido || '(sin ejecutar)', x.estado, x.evidencia, x.nist]), [24, 80, 98, 66, 80, 52, 30, 40]);
    h2('Hallazgos y contraste con NIST');
    table(['Tipo', 'Descripción', 'Req.', 'NIST', 'Corrección o mejora'], v.hallazgos.map((x) => [x.tipo, x.descripcion, x.req, x.nist, x.correccion]), [62, 165, 45, 45, CW - 317]);
    const evv = d.evidencias.filter((e) => e.seccion === '6'); if (evv.length) { h2('Evidencias de validación'); evv.forEach((e) => figure(e, fig++)); }

    // 7 Evaluación final
    h1('7. Evaluación final');
    h2('Análisis CIA'); table(['Dimensión', 'Controles y estado'], [['Confidencialidad', v.cia.confidencialidad], ['Integridad', v.cia.integridad], ['Disponibilidad', v.cia.disponibilidad]], [100, CW - 100]);
    h2('Riesgos residuales'); table(['Riesgo', 'Impacto', 'Mitigación actual'], v.riesgos.map((x) => [x.riesgo, x.impacto, x.mitigacion]), [130, 190, CW - 320]);
    h2('Coherencia con Gobierno TI'); table(['Área', 'Coherencia'], v.gobierno.map((x) => [x.area, x.coherencia]), [90, CW - 90]);
    h2('Acciones de mejora'); table(['Acción', 'Control NIST', 'Sustento'], v.mejoras.map((x) => [x.accion, x.nist, x.evidencia]), [230, 80, CW - 310]);

    // pie de página
    const total = doc.internal.getNumberOfPages();
    for (let i = 2; i <= total; i++) {
      doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(120);
      doc.text(clean(`${d.meta.estudiante} - NN ${d.meta.nn} - generado ${gen}`), M, H - 28); doc.text(`Página ${i} de ${total}`, W - M, H - 28, { align: 'right' });
    }
    return doc;
  }
  root.buildPdf = buildPdf;
  if (typeof module !== 'undefined') module.exports = { buildPdf };
})(typeof window !== 'undefined' ? window : globalThis);
