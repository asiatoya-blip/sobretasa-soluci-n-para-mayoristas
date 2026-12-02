// Anexos de las declaraciones: pestaña «Anexos», carga masiva por .zip (2 pasos) y anexo individual desde la tarjeta.
import * as store from '../store.js';
import { EMPRESA, PARAMS, MESES } from '../config.js';
import { periodoVigente, periodoCorto } from '../calc.js';
import { listarZip } from '../xlsx.js';
import { validarAnexos, anexoBloqueado } from '../validate.js';
import { esc, fecha, periodo, tag, icon, btn, linkBtn, aviso, notificar, breadcrumb, sectionHeading, stepper, PASOS_ANEXOS, helpPanel, panel, cerrarPanel } from '../ui.js';
import { ui, setFlash } from '../flash.js';
import { render } from '../main.js';

const MAX_ZIP = 50 * 1024 * 1024, MAX_ANEXO = 10 * 1024 * 1024;
const mb = (b) => `${(b / 1048576).toLocaleString('es-CO', { maximumFractionDigits: 1 })} MB`;
const kpi = (et, val, apoyo) => `<div class="app-kpi"><p class="app-kpi__label">${et}</p><p class="app-kpi__value">${val}</p><p class="app-kpi__help">${apoyo}</p></div>`;

/** Componente nxgov-file-upload (mismo marcado que la carga del .xlsx). */
function subida({ id, label, accept, inputAccept, max, hint, typeError, instruccion }) {
  return `<div class="nxgov-file-upload" data-nxgov-component="file-upload" id="${id}" data-nxgov-accept="${accept}" data-nxgov-max-size="${max}" data-nxgov-type-error="${esc(typeError)}">
    <label class="nxgov-file-upload__label" for="${id}-input">${esc(label)}<span aria-hidden="true">*</span></label>
    <div class="nxgov-file-upload__dropzone">${icon('cloud-upload', 'nxgov-file-upload__icon')}
      <p class="nxgov-file-upload__instruction">${esc(instruccion)}</p>
      <input class="nxgov-file-upload__input" type="file" id="${id}-input" ${inputAccept ? `accept="${inputAccept}"` : ''} required aria-describedby="${id}-hint ${id}-error">
      <label class="nxgov-button nxgov-button--outline nxgov-file-upload__trigger" for="${id}-input" aria-hidden="true">${icon('upload')}<span class="nxgov-button__label">Seleccionar archivo</span></label></div>
    <div class="nxgov-file-upload__file" hidden>${icon('file-alt', 'nxgov-file-upload__file-icon')}<div class="nxgov-file-upload__file-info"><span class="nxgov-file-upload__name"></span><span class="nxgov-file-upload__meta"></span></div>
      <button type="button" class="nxgov-button nxgov-button--outline nxgov-file-upload__remove">${icon('trash')}<span class="nxgov-button__label">Quitar<span class="nxgov-sr-only"> archivo cargado</span></span></button></div>
    <p class="nxgov-file-upload__hint" id="${id}-hint">${esc(hint)}</p>
    <p class="nxgov-file-upload__error" id="${id}-error" hidden>${icon('error', 'nxgov-file-upload__error-icon')}<span class="nxgov-file-upload__error-text"></span></p>
  </div>`;
}

function errorSubida(fu, msg) {
  fu.querySelector('.nxgov-file-upload__error-text').textContent = msg;
  fu.querySelector('.nxgov-file-upload__error').hidden = false;
  const input = fu.querySelector('input'); input.setAttribute('aria-invalid', 'true'); input.focus();
  window.nxgov.announce?.(msg, 'assertive');
}

/** Ejemplo visual del .zip en 3 pasos, ejemplos bien/mal y los nombres exactos de las declaraciones del usuario. */
export function ejemploZip() {
  const P = periodoVigente(store.hoy()), mes = P.mes, anio = P.anio, ej = `25175_${mes}_${anio}`;
  const parte = (valor, etiqueta) => `<li class="app-zip__parte"><span class="app-zip__valor">${valor}</span><span class="app-zip__etq">${etiqueta}</span></li>`;
  const sep = '<li class="app-zip__sep" aria-hidden="true">_</li>';
  const archivo = (n) => `<li>${icon('file-alt', 'app-zip__icono')}<span>${n}</span></li>`;
  const paso = (n, titulo, cuerpo) => `<li class="app-zip__paso"><span class="app-zip__num" aria-hidden="true">${n}</span><div><h3 class="app-zip__paso-t"><span class="nxgov-sr-only">Paso ${n}: </span>${titulo}</h3>${cuerpo}</div></li>`;
  const caso = (ok, nombre, motivo) => `<li class="app-zip__caso app-zip__caso--${ok ? 'ok' : 'mal'}">${icon(ok ? 'check' : 'error', 'app-zip__caso-i')}
    <span class="app-zip__caso-n">${nombre}</span><span class="app-zip__caso-m"><strong>${ok ? 'Correcto' : 'Incorrecto'}:</strong> ${motivo}</span></li>`;
  // Nombres exactos de las declaraciones que admiten anexo: copiar y pegar evita casi todos los errores.
  const ds = store.getState().declaraciones.filter((d) => !anexoBloqueado(d, P));
  const nombres = ds.length ? `<div class="app-zip__mios">
      <h3 class="app-zip__paso-t">Nombres exactos para tus declaraciones</h3>
      <p class="app-zip__nota">Copia el nombre y pégalo al renombrar el archivo. La extensión (.pdf, .xlsx…) se queda igual.</p>
      <ul class="app-zip__copias" role="list">${ds.map((d) => { const n = `${d.dane}_${d.mes}_${d.anio}`; return `<li class="app-zip__copia">
        <span><span class="app-zip__caso-n">${n}</span><span class="app-zip__caso-m">${esc(store.ent(d.dane).nombre)} · ${periodo(d)}</span></span>
        <button type="button" class="nxgov-button nxgov-button--outline" data-copiar="${n}">${icon('copy')}<span class="nxgov-button__label">Copiar<span class="nxgov-sr-only"> el nombre ${n} de ${esc(store.ent(d.dane).nombre)}</span></span></button></li>`; }).join('')}</ul></div>` : '';
  return `<figure class="app-zip">
    <figcaption class="app-zip__titulo">Prepara el .zip en 3 pasos</figcaption>
    <ol class="app-zip__pasos" role="list">
      ${paso(1, 'Renombra cada archivo', `<p class="app-zip__nota">Código DANE, mes y año de la declaración, separados por guion bajo (_).</p>
        <ol class="app-zip__anatomia" aria-label="Partes del nombre ${ej}.pdf">
          ${parte('25175', 'Código DANE')}${sep}${parte(mes, 'Mes en número')}${sep}${parte(anio, 'Año completo')}<li class="app-zip__parte app-zip__parte--ext"><span class="app-zip__valor">.pdf</span><span class="app-zip__etq">No la cambies</span></li>
        </ol>`)}
      ${paso(2, 'Comprímelos en un solo .zip', `<div class="app-zip__caja">
          <p class="app-zip__nombre"><span class="app-zip__zip" aria-hidden="true">${icon('folder-zip', 'app-zip__zip-i')}<span>ZIP</span></span><span>anexos_${periodoCorto(P).toLowerCase().replace(' ', '_')}.zip</span></p>
          <ul class="app-zip__lista" role="list" aria-label="Ejemplo de contenido del .zip">${archivo(`${ej}.pdf`)}${archivo(`11001_${mes}_${anio}.xlsx`)}${archivo(`25_${mes}_${anio}.pdf`)}</ul>
        </div><p class="app-zip__nota">En Windows: selecciona los archivos, clic derecho › Comprimir en archivo ZIP.</p>`)}
      ${paso(3, 'Cárgalo abajo', '<p class="app-zip__nota">Antes de anexar te mostramos qué archivos quedaron bien y cómo corregir los que no.</p>')}
    </ol>
    <h3 class="app-zip__paso-t">Compara tu nombre con estos ejemplos</h3>
    <ul class="app-zip__casos" role="list">
      ${caso(true, `${ej}.pdf`, 'DANE 25175, mes ' + mes + ', año ' + anio + '.')}
      ${caso(false, `25175-${mes}-${anio}.pdf`, 'usa guion bajo (_), no guion (-).')}
      ${caso(false, `25175_${MESES[mes - 1]}_${anio}.pdf`, `el mes va en número: ${mes}.`)}
      ${caso(false, `25175_${mes}_${String(anio).slice(2)}.pdf`, `el año va completo: ${anio}.`)}
      ${caso(false, `Ventas ${MESES[mes - 1]}.pdf`, 'faltan el código DANE, el mes y el año.')}
    </ul>
    ${nombres}
    <p class="app-zip__nota">Un archivo por declaración. El código DANE tiene 5 dígitos para municipios y 2 para departamentos.</p>
  </figure>`;
}

/** Botones «Copiar» del ejemplo. */
function bindCopiar(root) {
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-copiar]'); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copiar); } catch { return notificar('error', `No pudimos copiar. Escribe el nombre: ${b.dataset.copiar}`); }
    const l = b.querySelector('.nxgov-button__label'), antes = l.innerHTML;
    l.textContent = 'Copiado'; window.nxgov.announce?.(`Nombre ${b.dataset.copiar} copiado`, 'polite');
    setTimeout(() => { l.innerHTML = antes; }, 2000);
  });
}

// ---------- Pestaña «Anexos» del tablero ----------
export function anexosTab() {
  const ds = store.getState().declaraciones.filter((d) => d.anexo).sort((a, b) => b.anexo.fecha.localeCompare(a.anexo.fecha));
  const intro = aviso('info', 'Carga masiva de anexos', 'Anexa el consolidado mensual de ventas de cada declaración en un solo .zip. Cada archivo del .zip se nombra CódigoDANE_Mes_Año y se asocia a su declaración. Para una sola declaración, usa «Anexo» en su tarjeta.');
  if (!ds.length) {
    return `${intro}<div class="nxgov-empty-state"><span class="nxgov-empty-state__badge" aria-hidden="true">${icon('paperclip', 'nxgov-empty-state__icon')}</span>
      <h3 class="nxgov-empty-state__title">Aún no hay anexos</h3><p class="nxgov-empty-state__text">${store.getState().declaraciones.length ? 'Carga un .zip con los anexos de tus declaraciones.' : 'Primero genera tus declaraciones con una carga masiva; después anexa sus soportes.'}</p>
      <div class="nxgov-empty-state__actions">${linkBtn('Cargar anexos (.zip)', '#/anexos/carga', { variant: 'primary', iconName: 'upload' })}</div></div>`;
  }
  const origen = (a) => `${a.origen === 'masiva' ? 'Carga masiva' : 'Individual'} · ${fecha(a.fecha)}`;
  const accion = (d, e) => (anexoBloqueado(d, periodoVigente(store.hoy())) ? '<span class="app-muted">Liquidada</span>'
    : `<button type="button" class="app-link" data-anexo="${d.id}">Reemplazar<span class="nxgov-sr-only"> el anexo de ${esc(e.nombre)}, ${periodo(d)}</span></button>`);
  return `${intro}
    <div class="app-acciones app-acciones--between"><p class="app-muted">${ds.length} ${ds.length === 1 ? 'declaración con anexo' : 'declaraciones con anexo'}</p>${linkBtn('Cargar anexos (.zip)', '#/anexos/carga', { variant: 'primary', iconName: 'upload' })}</div>
    <ul class="app-mlista app-solo-movil" role="list" aria-label="Declaraciones con anexo">${ds.map((d) => { const e = store.ent(d.dane); return `<li class="app-mitem"><span class="app-mitem__titulo">${esc(e.nombre)}</span>${tag(periodo(d), 'neutral')}
      <p class="app-mitem__sub">${esc(d.anexo.nombre)}</p><p class="app-mitem__nota">${origen(d.anexo)}</p>${accion(d, e)}</li>`; }).join('')}</ul>
    <table class="app-table app-solo-desk"><caption class="nxgov-sr-only">Declaraciones con anexo</caption>
      <thead><tr><th scope="col">Entidad</th><th scope="col">Periodo</th><th scope="col">Anexo</th><th scope="col">Cargado</th><th scope="col">Acción</th></tr></thead>
      <tbody>${ds.map((d) => { const e = store.ent(d.dane); return `<tr><th scope="row">${esc(e.nombre)}<span class="app-table__sub">${esc(e.depto)} · DANE ${esc(d.dane)}</span></th>
        <td>${periodo(d)}</td><td>${esc(d.anexo.nombre)}</td><td>${origen(d.anexo)}</td><td>${accion(d, e)}</td></tr>`; }).join('')}</tbody></table>`;
}

export function bindAnexosTab(root) {
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-anexo]'); if (b) panelAnexo(b.dataset.anexo); });
}

// ---------- Anexo individual (panel lateral desde la tarjeta) ----------
export function panelAnexo(id) {
  const d = store.declaracion(id), e = store.ent(d.dane);
  const el = panel({ titulo: 'Anexo de la declaración', subtitulo: `${e.nombre} · ${periodo(d)}`,
    cuerpo: `${d.anexo ? aviso('warning', 'Ya tiene un anexo', `${esc(d.anexo.nombre)} · ${d.anexo.origen === 'masiva' ? 'carga masiva' : 'individual'} del ${fecha(d.anexo.fecha)}. Si cargas otro archivo, lo reemplaza.`) : ''}
      ${subida({ id: 'anexo-uno', label: 'Consolidado mensual de ventas', accept: '*', max: MAX_ANEXO, typeError: '', instruccion: 'Arrastra aquí el anexo o',
        hint: `Cualquier formato, máximo ${mb(MAX_ANEXO)}. No necesitas renombrarlo: queda asociado a esta declaración.` })}
      <div class="app-acciones app-acciones--end">${btn('Cancelar', { attrs: 'data-nxgov-flyout-close' })}${btn(d.anexo ? 'Reemplazar anexo' : 'Guardar anexo', { variant: 'primary', iconName: 'paperclip', attrs: 'data-guardar' })}</div>` });
  window.nxgov.fileUpload.init(el);
  el.querySelector('[data-guardar]').addEventListener('click', () => {
    const fu = el.querySelector('#anexo-uno'), file = window.nxgov.fileUpload.file(fu);
    if (!file) { errorSubida(fu, 'Selecciona el anexo para continuar.'); return; }
    store.anexar([{ id, nombre: file.name, tamano: file.size }], 'individual');
    cerrarPanel(el); render();
    notificar('success', `Se anexó ${file.name} a la declaración de ${e.nombre} (${periodo(d)}).`);
  });
}

// ---------- Carga masiva de anexos: paso 1 ----------
const migas = (actual) => breadcrumb([{ label: 'Inicio', href: '#/' }, { label: 'Declaraciones masivas de sobretasa', href: '#/anexos' }, { label: actual }]);
const cabecera = () => `${migas('Cargar anexos')}<div class="app-pagehead"><div><h1 class="app-title" tabindex="-1">Cargar anexos</h1>
  <p class="app-lead">${esc(EMPRESA.razonSocial)} · NIT ${EMPRESA.nit} · Consolidado mensual de ventas por declaración</p></div></div>`;
const regla = (t) => `<li class="app-regla">${icon('check', 'app-regla__icon')}<span>${t}</span></li>`;

export function vistaAnexosCarga() {
  const P = periodoVigente(store.hoy());
  return {
    titulo: 'Cargar anexos · Paso 1 de 2',
    html: `${cabecera()}
    <div class="app-cols"><div class="app-main">
      ${stepper(1, PASOS_ANEXOS)}
      <section class="app-card" aria-labelledby="zip-t">
        ${sectionHeading('zip-t', 'Prepara tu .zip', 'Comprime los anexos de varias declaraciones en un solo archivo .zip.', 'folder')}
        ${ejemploZip()}
        <ul class="app-reglas" role="list">
          ${regla(`Hasta ${PARAMS.maxFilas} anexos por .zip, uno por declaración. Puedes usar cualquier formato (PDF, Excel, CSV…).`)}
          ${regla('La declaración de esa entidad y periodo debe estar generada. Consulta las <a href="#/entidades">entidades disponibles</a>.')}
          ${regla(`No se aceptan periodos futuros: el último es ${periodoCorto(P).toLowerCase()}.`)}
          ${regla('Si la declaración ya tenía anexo, el nuevo lo reemplaza.')}
        </ul>
      </section>
      ${aviso('warning', 'Las declaraciones liquidadas no admiten anexos', 'Una declaración queda liquidada cuando ya se pagó o cuando su periodo venció. Sus archivos aparecerán como «Liquidada» en la revisión y no se anexarán.')}
      <section class="app-card" aria-labelledby="carga-zip-t">
        ${sectionHeading('carga-zip-t', 'Carga el .zip', `Formato .zip, máximo ${mb(MAX_ZIP)}. Puedes arrastrarlo o seleccionarlo con el teclado.`, 'upload')}
        ${subida({ id: 'zip', label: 'Anexos de las declaraciones (.zip)', accept: '.zip,application/zip,application/x-zip-compressed', inputAccept: '.zip,application/zip', max: MAX_ZIP,
          typeError: 'El archivo debe ser un .zip.', instruccion: 'Arrastra aquí tu .zip de anexos o', hint: `Solo archivos .zip. Tamaño máximo ${mb(MAX_ZIP)}.` })}
      </section>
      ${aviso('info', 'Revisaremos el .zip antes de anexar', 'Validamos el nombre de cada archivo, el código DANE, el periodo y el estado de la declaración. No se anexa nada hasta que confirmes en el siguiente paso.')}
      <div class="app-acciones app-acciones--between">${linkBtn('Volver al tablero', '#/anexos', { iconName: 'arrow-left' })}${btn('Revisar anexos', { variant: 'primary', iconName: 'arrow-right', iconAfter: true, attrs: 'data-revisar' })}</div>
    </div>
    <aside class="app-side">${helpPanel('Conoce cómo cargar tus anexos').replace('nxgov-help--horizontal', '')}</aside></div>`,
    bind: (root) => { bindCopiar(root); root.querySelector('[data-revisar]').addEventListener('click', (e) => revisar(root, e.currentTarget)); },
  };
}

async function revisar(root, boton) {
  const fu = root.querySelector('#zip'), file = window.nxgov.fileUpload.file(fu);
  if (!file) { errorSubida(fu, 'Selecciona el .zip de anexos para continuar.'); return; }
  window.nxgov.setBusy?.(boton, true, 'Revisando el .zip');
  try {
    const archivos = await listarZip(await file.arrayBuffer());
    const hoy = store.hoy();
    ui.revisionAnexos = { archivo: file.name, resultado: validarAnexos(archivos, { declaraciones: store.getState().declaraciones, hoy, periodo: periodoVigente(hoy) }) };
    location.hash = '#/anexos/revision';
  } catch {
    errorSubida(fu, 'No pudimos abrir el .zip. Vuelve a comprimir los anexos y cárgalo de nuevo.');
  } finally { window.nxgov.setBusy?.(boton, false); }
}

// ---------- Paso 2: resumen de validación ----------
const ESTADO_FILA = {
  error: { texto: 'Error', tag: 'error', orden: 0 },
  liquidada: { texto: 'Liquidada', tag: 'neutral', orden: 1 },
  advertencia: { texto: 'Con advertencia', tag: 'pending', orden: 2 },
  lista: { texto: 'Lista para anexar', tag: 'signed', orden: 3 },
};

export function vistaAnexosRevision() {
  if (!ui.revisionAnexos) return { redirect: '#/anexos/carga' };
  const { archivo, resultado } = ui.revisionAnexos;
  const filas = [...resultado.filas].sort((a, b) => ESTADO_FILA[a.estado].orden - ESTADO_FILA[b.estado].orden);
  const cuenta = (est) => filas.filter((f) => f.estado === est).length;
  const anexables = filas.filter((f) => f.estado === 'lista' || f.estado === 'advertencia');
  const bloqueo = resultado.errorArchivo.length > 0 || !anexables.length;
  const entidad = (f) => (f.entidad ? `${esc(f.entidad.nombre)}<span class="app-table__sub">DANE ${esc(f.dane)}${f.periodo ? ` · ${periodo(f.periodo)}` : ''}</span>` : `<span class="app-muted">${f.dane ? `DANE ${esc(f.dane)} no habilitado` : 'Sin identificar'}</span>`);
  const que = (f) => (f.obs.length ? f.obs.map((o) => `<p>${esc(o.problema)}</p><p class="app-mitem__nota">${esc(o.solucion)}</p>`).join('') : '<p>Se anexará a su declaración.</p>');
  return {
    titulo: 'Cargar anexos · Paso 2 de 2',
    html: `${cabecera()}
      ${stepper(2, PASOS_ANEXOS)}
      ${sectionHeading('revision-t', 'Revisa el resultado de tu .zip', `${archivo} · Aún no se ha anexado ningún archivo.`, 'check-double')}
      <div class="app-kpis app-kpis--2x2">${kpi('Archivos en el .zip', filas.length, `De ${PARAMS.maxFilas} permitidos`)}${kpi('Listos para anexar', anexables.length, `${cuenta('advertencia')} con advertencia`)}${kpi('Con errores', cuenta('error'), 'No se anexarán')}${kpi('Liquidadas', cuenta('liquidada'), 'Pagadas o vencidas: no se anexan')}</div>
      ${resultado.errorArchivo.map((m) => aviso('danger', 'No podemos anexar este .zip', esc(m))).join('')}
      ${cuenta('error') && !resultado.errorArchivo.length ? aviso('danger', `${cuenta('error')} ${cuenta('error') === 1 ? 'archivo tiene errores y no se anexará' : 'archivos tienen errores y no se anexarán'}`, `Corrige el nombre o genera la declaración que falta y vuelve a cargar el .zip, o continúa solo con los ${anexables.length} listos.`) : ''}
      ${cuenta('liquidada') ? aviso('warning', `${cuenta('liquidada')} ${cuenta('liquidada') === 1 ? 'declaración está liquidada' : 'declaraciones están liquidadas'}`, 'Ya se pagaron o su periodo venció, así que no admiten anexos.') : ''}
      <h2 class="app-h2">Resultado por archivo (${filas.length})</h2>
      <ul class="app-mlista app-solo-movil" role="list" aria-label="Resultado por archivo">${filas.map((f) => `<li class="app-mitem"><span class="app-mitem__titulo">${esc(f.archivo)}</span>${tag(ESTADO_FILA[f.estado].texto, ESTADO_FILA[f.estado].tag)}
        <p class="app-mitem__sub">${f.entidad ? `${esc(f.entidad.nombre)} · ${periodo(f.periodo)}` : 'Entidad sin identificar'}</p>${que(f)}</li>`).join('')}</ul>
      <table class="app-table app-solo-desk"><caption class="nxgov-sr-only">Resultado de la revisión de cada archivo del .zip</caption>
        <thead><tr><th scope="col">Archivo</th><th scope="col">Entidad y periodo</th><th scope="col">Estado</th><th scope="col">Qué pasa y cómo corregirlo</th></tr></thead>
        <tbody>${filas.map((f) => `<tr><th scope="row">${esc(f.archivo)}</th><td>${entidad(f)}</td><td>${tag(ESTADO_FILA[f.estado].texto, ESTADO_FILA[f.estado].tag)}</td><td>${que(f)}</td></tr>`).join('')}</tbody></table>
      <div class="app-acciones app-acciones--between">${btn('Volver al paso anterior', { iconName: 'arrow-left', attrs: 'data-volver' })}${btn(`Anexar ${anexables.length} ${anexables.length === 1 ? 'archivo' : 'archivos'}`, { variant: 'primary', iconName: 'paperclip', attrs: `data-anexar ${bloqueo ? 'disabled' : ''}` })}</div>`,
    bind: (root) => {
      root.querySelector('[data-volver]').addEventListener('click', () => { ui.revisionAnexos = null; location.hash = '#/anexos/carga'; });
      root.querySelector('[data-anexar]').addEventListener('click', () => {
        if (bloqueo) return;
        store.anexar(anexables.map((f) => ({ id: f.declaracion.id, nombre: f.archivo, tamano: f.tamano })), 'masiva');
        ui.revisionAnexos = null;
        setFlash({ variant: 'success', title: `Se anexaron ${anexables.length} ${anexables.length === 1 ? 'archivo' : 'archivos'}`, message: 'Cada anexo quedó asociado a su declaración. También lo verás en la tarjeta de la declaración.' });
        location.hash = '#/anexos';
      });
    },
  };
}
