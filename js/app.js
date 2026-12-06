(function () {
  const KEY = 'ti3062-08-proyecto';
  let S = null, current = 'dash';
  const $ = (s) => document.querySelector(s);
  const h = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => { if (k === 'on') Object.entries(v).forEach(([ev, fn]) => e.addEventListener(ev, fn)); else if (k === 'class') e.className = v; else e.setAttribute(k, v); });
    kids.flat().forEach((c) => { if (c != null) e.append(c.nodeType ? c : document.createTextNode(c)); });
    return e;
  };
  const get = (p) => p.split('.').reduce((o, k) => (o == null ? o : o[k]), S);
  const set = (p, v) => { const ks = p.split('.'), last = ks.pop(); ks.reduce((o, k) => o[k], S)[last] = v; save(); };
  let timer; const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); $('#saved').textContent = 'Guardado en el navegador ' + new Date().toLocaleTimeString('es-CL'); } catch (e) { $('#saved').textContent = 'No se pudo guardar: ' + e.message; } };

  // ---- campos
  function field(path, label, type, opts) {
    const val = get(path); let inp;
    if (type === 'textarea') inp = h('textarea', {}, val || '');
    else if (type === 'lines') { inp = h('textarea', {}, (val || []).join('\n')); inp.addEventListener('input', () => set(path, inp.value.split('\n').filter((x) => x.trim() !== ''))); return h('label', { class: 'f wide' }, label, inp); }
    else if (type === 'select') { inp = h('select', {}, (opts || []).map((o) => { const op = h('option', { value: o }, o); if (o === val) op.selected = true; return op; })); }
    else { inp = h('input', { type: type || 'text' }); inp.value = val || ''; }
    inp.addEventListener(type === 'select' ? 'change' : 'input', () => set(path, inp.value));
    return h('label', { class: 'f' + ((type === 'textarea') ? ' wide' : '') }, label, inp);
  }
  function list(path, defs, blank, title, minNote) {
    const arr = get(path), box = h('div');
    arr.forEach((it, i) => {
      const card = h('div', { class: 'item' }, h('button', { class: 'del', title: 'Eliminar', on: { click: () => { arr.splice(i, 1); save(); render(); } } }, '×'),
        title ? h('b', {}, title(it, i)) : null,
        h('div', { class: 'grid' }, defs.map(([k, l, t, o]) => field(`${path}.${i}.${k}`, l, t, o))));
      box.append(card);
    });
    box.append(h('button', { on: { click: () => { arr.push(JSON.parse(JSON.stringify(blank))); save(); render(); } } }, '+ Agregar'));
    if (minNote) box.append(h('p', { class: 'hint' }, minNote));
    return box;
  }
  const sec = (t, hint) => [h('h3', {}, t), hint ? h('p', { class: 'hint' }, hint) : null];
  const ESTADO = ['Pendiente', 'En curso', 'Completada'], ROLES = ['administración', 'desarrollo', 'auditoría'];

  // ---- módulos
  const M = [
    ['dash', 'Panel de resumen', () => {
      const ts = S.tareas, c = (e) => ts.filter((t) => t.estado === e).length, comp = c('Completada');
      const pct = ts.length ? Math.round((comp / ts.length) * 100) : 0;
      const ct = S.nist.controles, impl = ct.filter((x) => x.estado === 'Implementado').length, par = ct.filter((x) => x.estado === 'Parcial').length;
      const pr = S.validacion.pruebas, ap = pr.filter((x) => x.estado === 'Aprobada').length, fa = pr.filter((x) => x.estado === 'Fallida').length;
      const card = (n, l) => h('div', { class: 'card' }, h('b', {}, String(n)), h('span', {}, l));
      return [h('h2', {}, 'Panel de resumen'), h('p', { class: 'hint' }, 'Indicadores calculados automáticamente desde los datos registrados.'),
        h('div', { class: 'card' }, h('b', {}, pct + '%'), h('span', {}, `Avance: ${comp} de ${ts.length} tareas completadas`), h('div', { class: 'bar' }, h('i', { style: `width:${pct}%` }))),
        h('div', { class: 'cards' }, card(c('Pendiente'), 'Tareas pendientes'), card(c('En curso'), 'Tareas en curso'), card(comp, 'Tareas completadas'),
          card(`${impl}/${ct.length}`, `Controles implementados (${par} parciales)`), card(ap, 'Pruebas aprobadas'), card(fa, 'Pruebas fallidas'), card(pr.length - ap - fa, 'Pruebas pendientes'),
          card(S.validacion.riesgos.length, 'Riesgos residuales'), card(S.validacion.hallazgos.length, 'Hallazgos'), card(S.evidencias.length, 'Evidencias')),
        ...sec('Tareas por rol'), h('table', { class: 't' }, h('tr', {}, ['Rol', 'Total', 'Completadas'].map((x) => h('th', {}, x))),
          ROLES.map((r) => { const l = ts.filter((t) => t.rol === r); return h('tr', {}, h('td', {}, r), h('td', {}, String(l.length)), h('td', {}, String(l.filter((t) => t.estado === 'Completada').length))); }))];
    }],
    ['plan', 'Gestión y planificación', () => [h('h2', {}, 'Gestión y planificación'), ...sec('Hitos', 'Mínimo 3 hitos.'),
      list('hitos', [['id', 'ID', 'text'], ['nombre', 'Hito', 'text'], ['fecha', 'Fecha', 'date']], { id: '', nombre: '', fecha: '' }, (x) => x.id + ' ' + x.nombre),
      ...sec('Tareas', 'Mínimo 10 tareas con responsable, fechas, dependencia, estado y rol.'),
      list('tareas', [['id', 'ID', 'text'], ['titulo', 'Tarea', 'text'], ['hito', 'Hito', 'text'], ['rol', 'Rol responsable', 'select', ROLES], ['responsable', 'Responsable', 'text'], ['inicio', 'Inicio', 'date'], ['fin', 'Término', 'date'], ['dependencia', 'Dependencia', 'text'], ['estado', 'Estado', 'select', ESTADO]],
        { id: '', titulo: '', hito: 'H1', rol: 'administración', responsable: S.meta.estudiante, inicio: '', fin: '', dependencia: '', estado: 'Pendiente' }, (x) => x.id + ' · ' + x.titulo)]],
    ['prob', 'Problemática y requerimientos', () => {
      const P = 'problematica';
      return [h('h2', {}, 'Problemática y requerimientos'), field(P + '.contexto', 'Contexto', 'textarea'), field(P + '.actores', 'Actores (uno por línea)', 'lines'), field(P + '.procesos', 'Procesos afectados (uno por línea)', 'lines'), field(P + '.necesidades', 'Necesidades críticas (una por línea)', 'lines'),
        ...sec('Características clave', 'Entre 3 y 5.'), list(P + '.caracteristicas', [['titulo', 'Característica', 'text'], ['detalle', 'Detalle (servicio, restricción, acceso o continuidad)', 'textarea'], ['influencia', 'Influencia en el diseño', 'textarea']], { titulo: '', detalle: '', influencia: '' }, (x) => x.titulo),
        ...sec('Requerimientos funcionales', 'Mínimo 4.'), list(P + '.rf', [['id', 'ID', 'text'], ['texto', 'Requerimiento', 'textarea']], { id: 'RF-', texto: '' }, (x) => x.id),
        ...sec('Requerimientos no funcionales', 'Mínimo 4: seguridad, disponibilidad y rendimiento.'), list(P + '.rnf', [['id', 'ID', 'text'], ['categoria', 'Categoría', 'select', ['Seguridad', 'Disponibilidad', 'Rendimiento']], ['texto', 'Requerimiento', 'textarea']], { id: 'RNF-', categoria: 'Seguridad', texto: '' }, (x) => x.id),
        ...sec('Dependencias y componentes críticos'), list(P + '.dependencias', [['nombre', 'Dependencia', 'text'], ['impacto', 'Impacto en el diseño', 'textarea']], { nombre: '', impacto: '' }, (x) => x.nombre),
        ...sec('Limitaciones técnicas y normativas'), list(P + '.limitaciones', [['tipo', 'Tipo', 'select', ['Técnica', 'Normativa']], ['texto', 'Limitación', 'textarea'], ['impacto', 'Impacto', 'textarea']], { tipo: 'Técnica', texto: '', impacto: '' }, (x) => x.tipo)];
    }],
    ['cloud', 'Análisis cloud y multicloud', () => [h('h2', {}, 'Análisis cloud y multicloud'), ...sec('Proveedores', 'Mínimo 2 (AWS y otro), con costo mensual estimado y fuente.'),
      list('cloud.proveedores', [['nombre', 'Proveedor', 'text'], ['servicio', 'Servicio equivalente', 'textarea'], ['pertinencia', 'Pertinencia', 'textarea'], ['seguridad', 'Seguridad', 'textarea'], ['disponibilidad', 'Disponibilidad', 'textarea'], ['costo', 'Costo mensual estimado', 'textarea'], ['fuente', 'Fuente del costo (calculadora oficial)', 'textarea'], ['beneficios', 'Beneficios', 'textarea'], ['limitaciones', 'Limitaciones', 'textarea'], ['riesgos', 'Riesgos', 'textarea']],
        { nombre: '', servicio: '', pertinencia: '', seguridad: '', disponibilidad: '', costo: '', fuente: '', beneficios: '', limitaciones: '', riesgos: '' }, (x) => x.nombre),
      ...sec('Selección'), field('cloud.seleccion.proveedor', 'Proveedor seleccionado', 'text'), field('cloud.seleccion.justificacion', 'Justificación frente a RF/RNF', 'textarea'), field('cloud.seleccion.govTI', 'Alineación con Gobierno TI', 'textarea')]],
    ['nist', 'Controles NIST', () => [h('h2', {}, 'Controles NIST SP 800-53 Rev. 5'), ...sec('Componentes que requieren control de acceso'),
      list('nist.componentes', [['componente', 'Componente', 'text'], ['tipo', 'Tipo', 'text'], ['proteccion', 'Rol protector', 'textarea']], { componente: '', tipo: '', proteccion: '' }, (x) => x.componente),
      ...sec('Controles', 'Mínimo 3, identificados por código.'),
      list('nist.controles', [['codigo', 'Código NIST', 'text'], ['nombre', 'Nombre', 'text'], ['riesgo', 'Riesgo mitigado', 'textarea'], ['punto', 'Punto de aplicación', 'textarea'], ['capa', 'Capa', 'select', ['Identidad', 'Red', 'Aplicación', 'Proveedor cloud']], ['req', 'Requerimiento asociado', 'text'], ['estado', 'Estado', 'select', ['Planificado', 'Parcial', 'Implementado']]],
        { codigo: '', nombre: '', riesgo: '', punto: '', capa: 'Identidad', req: '', estado: 'Planificado' }, (x) => x.codigo + ' · ' + x.nombre),
      ...sec('Integración por capas'), list('nist.capas', [['capa', 'Capa', 'select', ['Identidad', 'Red', 'Aplicación', 'Proveedor cloud']], ['texto', 'Integración', 'textarea']], { capa: 'Identidad', texto: '' }, (x) => x.capa)]],
    ['bit', 'Bitácora y evidencias', () => [h('h2', {}, 'Bitácora de implementación'), list('bitacora', [['fecha', 'Fecha', 'date'], ['config', 'Configuración realizada', 'textarea'], ['responsable', 'Responsable', 'text'], ['evidencia', 'ID de evidencia', 'text']], { fecha: '', config: '', responsable: S.meta.estudiante, evidencia: '' }, (x) => x.fecha),
      ...sec('Evidencias', 'Cada evidencia con título, descripción y referencia a la tarea o control. No adjuntar llaves privadas, secretos MFA, QR ni códigos de emergencia.'),
      ...S.evidencias.map((e, i) => h('div', { class: 'item' }, h('button', { class: 'del', on: { click: () => { S.evidencias.splice(i, 1); save(); render(); } } }, '×'), h('b', {}, e.id + ' · ' + e.titulo),
        h('div', { class: 'grid' }, [['id', 'ID', 'text'], ['titulo', 'Título', 'text'], ['ref', 'Tarea o control', 'text'], ['seccion', 'Sección del documento', 'select', ['5', '6']], ['descripcion', 'Descripción', 'textarea']].map(([k, l, t, o]) => field(`evidencias.${i}.${k}`, l, t, o))),
        e.img ? h('img', { class: 'ev', src: e.img }) : null,
        h('label', { class: 'f' }, 'Reemplazar o adjuntar imagen', h('input', { type: 'file', accept: 'image/*', on: { change: (ev) => attach(ev.target.files[0], i) } })))),
      h('button', { on: { click: () => { S.evidencias.push({ id: 'EV-' + String(S.evidencias.length + 1).padStart(2, '0'), titulo: '', descripcion: '', ref: '', seccion: '5', img: '', w: 0, h: 0 }); save(); render(); } } }, '+ Agregar evidencia')]],
    ['impl', 'Implementación', () => { const I = 'implementacion'; return [h('h2', {}, 'Implementación'), ...sec('Topología'), list(I + '.topologia', [['componente', 'Componente', 'text'], ['valor', 'Valor / configuración', 'textarea'], ['estado', 'Estado', 'text']], { componente: '', valor: '', estado: '' }, (x) => x.componente),
      ...sec('Security Groups'), list(I + '.sgs', [['grupo', 'Grupo', 'text'], ['puerto', 'Entrada permitida', 'text'], ['origen', 'Origen', 'text']], { grupo: '', puerto: '', origen: '' }, (x) => x.grupo + ' ' + x.puerto),
      ...sec('Endurecimiento del sistema operativo'), list(I + '.hardening', [['item', 'Configuración', 'text'], ['comando', 'Comando o archivo aplicado', 'textarea'], ['estado', 'Estado', 'select', ['Pendiente', 'En curso', 'Implementado']]], { item: '', comando: '', estado: 'Pendiente' }, (x) => x.item),
      ...sec('Disponibilidad y respaldo'), field(I + '.disponibilidad.az', 'Zona de disponibilidad (justificación)', 'textarea'), field(I + '.disponibilidad.respaldo', 'Respaldo automatizado', 'textarea'), field(I + '.disponibilidad.restauracion', 'Restauración probada', 'textarea'), field(I + '.disponibilidad.snapshots', 'Snapshots', 'textarea')]; }],
    ['val', 'Validación y cierre', () => { const V = 'validacion'; return [h('h2', {}, 'Validación y cierre'), ...sec('Pruebas', 'Mínimo 4; P1 a P4 obligatorias. Una prueba fallida se documenta como hallazgo.'),
      list(V + '.pruebas', [['id', 'ID', 'text'], ['objetivo', 'Objetivo', 'textarea'], ['comando', 'Comando ejecutado', 'textarea'], ['esperado', 'Resultado esperado', 'textarea'], ['obtenido', 'Resultado obtenido', 'textarea'], ['estado', 'Estado', 'select', ['Pendiente', 'Aprobada', 'Fallida']], ['evidencia', 'ID de evidencia', 'text'], ['nist', 'Control NIST', 'text']], { id: '', objetivo: '', comando: '', esperado: '', obtenido: '', estado: 'Pendiente', evidencia: '', nist: '' }, (x) => x.id + ' · ' + x.estado),
      ...sec('Hallazgos', 'Clasificados como falla, desviación, comportamiento esperado o riesgo; vinculados a RF/RNF y NIST.'), list(V + '.hallazgos', [['tipo', 'Tipo', 'select', ['Falla', 'Desviación', 'Comportamiento esperado', 'Riesgo']], ['descripcion', 'Descripción', 'textarea'], ['req', 'RF/RNF', 'text'], ['nist', 'Control NIST', 'text'], ['correccion', 'Corrección o mejora', 'textarea']], { tipo: 'Falla', descripcion: '', req: '', nist: '', correccion: '' }, (x) => x.tipo),
      ...sec('Análisis CIA'), field(V + '.cia.confidencialidad', 'Confidencialidad', 'textarea'), field(V + '.cia.integridad', 'Integridad', 'textarea'), field(V + '.cia.disponibilidad', 'Disponibilidad', 'textarea'),
      ...sec('Riesgos residuales', 'Mínimo 3, con impacto.'), list(V + '.riesgos', [['riesgo', 'Riesgo', 'text'], ['impacto', 'Impacto', 'textarea'], ['mitigacion', 'Mitigación actual', 'textarea']], { riesgo: '', impacto: '', mitigacion: '' }, (x) => x.riesgo),
      ...sec('Coherencia con Gobierno TI'), list(V + '.gobierno', [['area', 'Área', 'text'], ['coherencia', 'Coherencia', 'textarea']], { area: '', coherencia: '' }, (x) => x.area),
      ...sec('Acciones de mejora', 'Mínimo 3, cada una con su control NIST.'), list(V + '.mejoras', [['accion', 'Acción', 'textarea'], ['nist', 'Control NIST', 'text'], ['evidencia', 'Sustento o evidencia', 'textarea']], { accion: '', nist: '', evidencia: '' }, (x) => x.nist)]; }],
    ['meta', 'Datos generales', () => [h('h2', {}, 'Datos generales'), h('div', { class: 'grid' }, [['estudiante', 'Estudiante'], ['nn', 'Número de lista (NN)'], ['docente', 'Docente'], ['asignatura', 'Asignatura'], ['titulo', 'Título del documento'], ['urlSistema', 'URL del sistema (Cloudflare Pages)'], ['urlRepo', 'URL del repositorio (GitHub)']].map(([k, l]) => field('meta.' + k, l, 'text')))]],
  ];

  function attach(file, i) {
    if (!file) return; const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => { const w = Math.min(900, im.width), hh = Math.round(im.height * w / im.width), cv = document.createElement('canvas'); cv.width = w; cv.height = hh; cv.getContext('2d').drawImage(im, 0, 0, w, hh); S.evidencias[i].img = cv.toDataURL('image/jpeg', 0.7); S.evidencias[i].w = w; S.evidencias[i].h = hh; save(); render(); }; im.src = r.result; };
    r.readAsDataURL(file);
  }

  function render() {
    $('#nn').textContent = S.meta.nn;
    const menu = $('#menu'); menu.innerHTML = '';
    M.forEach(([id, t]) => menu.append(h('a', { class: id === current ? 'on' : '', on: { click: () => { current = id; render(); window.scrollTo(0, 0); } } }, t)));
    const v = $('#view'); v.innerHTML = ''; v.append(...M.find((m) => m[0] === current)[2]().flat().filter(Boolean));
  }

  function load(json) { S = json; save(); render(); }
  async function repoData() { const r = await fetch('data/proyecto-08.json'); if (!r.ok) throw new Error('No se pudo leer data/proyecto-08.json'); return r.json(); }

  $('#btnPdf').onclick = () => { try { const doc = window.buildPdf(window.jspdf.jsPDF, S); doc.save(`Documento-tecnico-ti3062-${S.meta.nn}.pdf`); } catch (e) { alert('Error al generar el PDF: ' + e.message); } };
  $('#btnExp').onclick = () => { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' })), download: `proyecto-${S.meta.nn}.json` }); a.click(); };
  $('#fileImp').onchange = (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const j = JSON.parse(r.result); if (!j.meta || !j.tareas || !j.validacion) throw new Error('El archivo no tiene la estructura del proyecto'); load(j); } catch (x) { alert('No se pudo importar: ' + x.message); } }; r.readAsText(f); e.target.value = ''; };
  $('#btnReset').onclick = async () => { if (confirm('Se reemplazarán los datos del navegador por los del repositorio. ¿Continuar?')) { try { load(await repoData()); } catch (e) { alert(e.message); } } };

  (async function init() {
    try { const ls = localStorage.getItem(KEY); S = ls ? JSON.parse(ls) : await repoData(); } catch (e) { try { S = await repoData(); } catch (x) { document.body.innerHTML = '<p style="padding:20px">No se pudo cargar el proyecto: ' + x.message + '. Abre el sistema desde un servidor web (GitHub Pages o Cloudflare Pages).</p>'; return; } }
    save(); render();
  })();
})();
