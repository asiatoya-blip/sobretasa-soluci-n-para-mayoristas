# Hoja de construcción · Declaraciones masivas de sobretasa

Guía para el equipo de desarrollo. Indica qué componente usar en cada pantalla, qué reglas aplicar y dónde está
cada cosa en el prototipo y en Figma.

- **Prototipo navegable:** https://asiatoya-blip.github.io/sobretasa-soluci-n-para-mayoristas/
- **Figma:** https://www.figma.com/design/M66dmQeLK4i7OPcDTcRhSK (página «🖥️ 02 Prototipo escritorio»; las pantallas móviles están en la fila inferior).
- **Librería de componentes:** `nxgov`. La copia está en [`assets/nxgov/`](../assets/nxgov/); la fuente es el repositorio Sogas, en `src/`. Figma: librería `F22TiNApThBqjIEdwrYMQB`.
- **Normativa:** GOV.CO v5 (Res. 1519/2020), WCAG 2.1 AA, Nunito Sans, formatos es-CO.

> El prototipo es HTML + JS sin backend: el estado vive en `localStorage` y los cálculos son simulados. Lo que hay que
> construir de verdad son el **marcado**, los **componentes** y las **reglas**. Las fuentes de datos se indican en cada pantalla.

## 1. Reglas generales

| Tema | Regla |
|---|---|
| Componentes | Usar siempre los de `nxgov`. Las clases `app-*` son maquetación del prototipo (rejillas, indicadores, listas móviles) y se pueden llevar al CMS como estilos del módulo. Ningún componente nuevo se agrega a la librería sin aprobación de diseño. |
| Ajustes a nxgov | Los ajustes al Figma de Mayoristas están al final de [`assets/app/app.css`](../assets/app/app.css) (aviso en línea, tag, ayuda, encabezado de sección, línea de avance, tarjeta de declaración). La copia de la librería no se modificó, salvo las dos correcciones de la sección 5. |
| Ancho | Contenido de 1232 px dentro de un marco de 1280 px. La barra GOV.CO y el pie llegan como máximo a 1440 px. Márgenes laterales de 32, 24 y 16 px. |
| Tipografía | Nunito Sans. Texto mínimo de 14 px, salvo etiquetas auxiliares (tags y ayudas de indicadores, de 12 px). Los enlaces y botones de ayuda van a 14 px como mínimo. |
| Estados | El estado nunca se comunica solo con color: el tag siempre lleva texto. |
| Accesibilidad | Errores en línea con ícono y `aria-describedby`. Avisos dinámicos por `nxgov.alert.show` (role=status o alert). Los botones de acción repetidos llevan contexto oculto (`nxgov-sr-only`) con la entidad y el periodo. Foco al `h1` en cada cambio de pantalla. |
| Móvil (375 px) | Las tablas se reemplazan por listas `app-mlista`/`app-mitem`, alternando con `app-solo-movil`/`app-solo-desk`. Los botones de acción van a todo el ancho. Sin desplazamiento horizontal. |
| Datos | Las entidades habilitadas, las tarifas, las fechas límite y las sanciones vienen de la consola administrativa o de la API de cada entidad. En el prototipo están en [`config.js`](../assets/app/config.js). |

## 2. Pantallas y componentes

| Pantalla | Ruta del prototipo | Frame Figma | Componentes nxgov | Clases del módulo (`app-*`) | Archivo |
|---|---|---|---|---|---|
| 01 Tablero · Declaraciones del periodo | `#/declaraciones` | 01 Tablero (8:915) · M01 (88:3081) | breadcrumb, context-bar, section-heading, help (horizontal), tabs, field + select, search, declaration-list-item (card de declaración), tag, button, pagination, empty-state, modal | app-pagehead, app-kpis/app-kpi, app-filtros, app-seleccionable, app-barra (barra de selección) | `views/tablero.js` |
| 01a Después de generar | `#/declaraciones` (con aviso) | 01a (97:8990) | alert (éxito, vía `nxgov.alert.show`) más lo de 01 | — | `views/carga.js` → `setFlash` |
| 01b Entidades disponibles | `#/entidades` | 01b (21:1937) · M01b (88:3642) | table (una columna), pagination, alert info | app-table, app-paginacion | `views/tablero.js` |
| 01c Grupos de firma | `#/grupos` | 01c (112:4416) · M01c (115:4538) | table, tag, alert info | app-table, app-mlista | `views/tablero.js` |
| 01d Agregar a un grupo existente | panel desde la barra de selección | 01d (120:5155) · M01d (120:5302) | flyout, alert, button, tag | app-opciones/app-opcion | `views/tablero.js` |
| **01e Anexos** (nueva) | `#/anexos` | 01e [141:6282](https://www.figma.com/design/M66dmQeLK4i7OPcDTcRhSK?node-id=141-6282) · vacía 01e′ [141:6635](https://www.figma.com/design/M66dmQeLK4i7OPcDTcRhSK?node-id=141-6635) · M01e [143:7964](https://www.figma.com/design/M66dmQeLK4i7OPcDTcRhSK?node-id=143-7964) | tabs (4.ª pestaña), alert info, empty-state, table, button | app-table, app-mlista, app-link («Reemplazar») | `views/anexos.js` |
| **04c Anexo individual** (nueva) | botón «Anexo» de la tarjeta | 04c [141:9008](https://www.figma.com/design/M66dmQeLK4i7OPcDTcRhSK?node-id=141-9008) | flyout, alert warning (si ya tiene anexo), file-upload (cualquier formato), button | — | `views/anexos.js` → `panelAnexo` |
| 02 Nueva carga · Cargar archivo (1 de 2) | `#/carga` | 02 (11:731) · M02 (89:3089) | breadcrumb, stepper (2 pasos), section-heading, file-upload (.xlsx, 5 MB), alert, help (vertical) | app-cols, app-reglas | `views/carga.js` |
| 03 Nueva carga · Revisar y generar (2 de 2) | `#/carga/revision` | 03 (12:917) · M03 (89:3440) | stepper, section-heading, alert (danger, warning, info), table, tag, modal («Ver cálculo») | app-kpis--2x2, app-mlista | `views/carga.js` |
| **05 Cargar anexos (1 de 2)** (nueva) | `#/anexos/carga` | 05 [141:6968](https://www.figma.com/design/M66dmQeLK4i7OPcDTcRhSK?node-id=141-6968) · M05 [143:8267](https://www.figma.com/design/M66dmQeLK4i7OPcDTcRhSK?node-id=143-8267) | breadcrumb, stepper («Cargar .zip → Revisar y anexar»), section-heading, file-upload (.zip, 50 MB), alert, help | **app-zip** (ejemplo visual del .zip), app-reglas | `views/anexos.js` |
| **06 Revisar anexos (2 de 2)** (nueva) | `#/anexos/revision` | 06 [141:8406](https://www.figma.com/design/M66dmQeLK4i7OPcDTcRhSK?node-id=141-8406) · M06 [143:8606](https://www.figma.com/design/M66dmQeLK4i7OPcDTcRhSK?node-id=143-8606) | stepper, section-heading, alert (danger, warning), table, tag | app-kpis--2x2, app-mlista | `views/anexos.js` |
| 04 Grupo de firma | `#/grupo/:id` | 04 (13:1320) · M04 (90:3576) | breadcrumb, search, field/input/select (formulario de firmante), alert, tag, modal, button | app-grupo, app-items/app-item, app-firmante | `views/grupo.js` |
| 04b Agregar declaraciones al grupo | panel en el grupo | 04b (118:4693) | flyout, search, button | app-opciones | `views/grupo.js` |
| Detalle de declaración / PDF | `#/declaracion/:id` | — | breadcrumb, tag, alert, button, table (cálculo) | app-datos (incluye el campo **Anexo**) | `views/detalle.js` |
| Pagar · PSE · Comprobante | `#/pago/:id` … | Descartadas (05 y M05) | summary, field/select, button | — | `views/pago.js` |
| Tutorial y manual | `#/ayuda/tutorial` · `#/ayuda/manual` | — | breadcrumb | — | `views/ayuda.js` |

Componentes propuestos del módulo (Figma, página «🧩 Componentes propuestos»):
- Indicador, Fila de grupo, Fila de declaración, Fila de validación, Fila de entidad;
- Ítem de declaración para firmantes, Formulario de firmante, Fila de historial de firmante;
- Línea de avance compacta (móvil), Fila de validación · Móvil, Barra de acciones masivas;
- nuevos: **Ejemplo de .zip** [141:6238] (3 pasos numerados: renombrar con la anatomía del nombre, comprimir con ícono `file-archive`, cargar; ejemplos correcto/incorrecto con borde izquierdo de éxito/error + ícono + texto «Correcto/Incorrecto»; «Nombres exactos para tus declaraciones» con botón de contorno «Copiar» (ícono `copy`, `navigator.clipboard`), solo declaraciones que admiten anexo. Código: `ejemploZip()` y `bindCopiar()` en `views/anexos.js`)(https://www.figma.com/design/M66dmQeLK4i7OPcDTcRhSK?node-id=141-6238), **Fila de anexo** [141:6195](https://www.figma.com/design/M66dmQeLK4i7OPcDTcRhSK?node-id=141-6195) y **Fila de resultado de anexo** [141:6223](https://www.figma.com/design/M66dmQeLK4i7OPcDTcRhSK?node-id=141-6223).

> **Botón «Anexo» en la tarjeta:** la «Card de declaración» de la librería tiene ahora un 4.º espacio, «Acción adicional» (botón de contorno con ícono `paperclip`, texto «Anexo»), que se activa con la propiedad booleana **«Mostrar acción adicional»** (apagada por defecto, para no afectar a otros proyectos). En escritorio va a la derecha de las demás acciones y en móvil debajo, a todo el ancho. Se muestra en todas las tarjetas salvo las liquidadas (`anexoBloqueado`).

## 3. Anexos (nuevo, 2026-12-02)

Anexo de ventas: el consolidado mensual de ventas que complementa cada declaración. Es complementario, así que no bloquea
la firma ni el pago. Se carga de dos formas, con las mismas reglas:

1. **Carga masiva por .zip.** Pestaña «Anexos» → «Cargar anexos (.zip)» → revisión → «Anexar N archivos».
   - Cada archivo dentro del .zip se nombra `CódigoDANE_Mes_Año.ext`, por ejemplo `25175_11_2026.pdf`.
   - Se acepta cualquier extensión.
   - Las carpetas internas se ignoran, igual que los archivos ocultos y `__MACOSX/`.
2. **Individual.** Botón «Anexo» en la tarjeta de la declaración → panel → se carga un archivo de cualquier formato (máx. 10 MB)
   sin renombrarlo.

### Validación (paso 2 «Revisar y anexar»): [`validate.js` → `validarAnexos`](../assets/app/validate.js)

| Orden | Caso | Estado (tag) | ¿Se anexa? | Mensaje |
|---|---|---|---|---|
| — | .zip vacío o con más de 50 archivos | Aviso danger de archivo | No (bloquea todo) | «El .zip no tiene archivos…» / «Puedes cargar máximo 50 anexos…» |
| 1 | El nombre no cumple `^(\d{2}\|\d{5})_(\d{1,2})_(\d{4})$` (sin extensión) o el mes no está entre 1 y 12 | Error (`error`) | No | «El nombre no cumple el formato CódigoDANE_Mes_Año.» + solución concreta de `pistaNombre()` (guion o espacios → nombre corregido listo; mes en letras; año de 2 dígitos; DANE mal; partes que faltan) |
| 2 | DANE no habilitado para la empresa | Error | No | «El código DANE x no corresponde a una entidad habilitada.» |
| 3 | Periodo posterior al vigente | Error | No | «El periodo … es futuro.» |
| 4 | DANE y periodo repetidos en el mismo .zip | Error | No (se queda el primero) | «Está repetido en el .zip…» |
| 5 | No existe declaración generada para ese DANE y periodo | Error | No | «No hay una declaración de … para …» |
| 6 | Declaración **liquidada**: pagada, o de un periodo anterior al vigente (vencido) | Liquidada (`neutral`) | No | «La declaración ya está pagada.» / «El periodo … ya venció.» |
| 7 | Periodo vigente con la fecha límite de la entidad ya vencida | Con advertencia (`pending`) | Sí | «La declaración es extemporánea.» |
| 8 | La declaración ya tenía anexo | Con advertencia (`pending`) | Sí, lo reemplaza | «Reemplaza el anexo actual (…).» |
| 9 | Sin observaciones | Lista para anexar (`signed`) | Sí | «Se anexará a su declaración.» |

- La pantalla 06 muestra 4 indicadores (Archivos en el .zip · Listos para anexar · Con errores · Liquidadas).
- Un aviso danger aparece si hay errores y uno warning si hay liquidadas.
- La tabla ordena las filas así: errores, liquidadas, advertencias, listas.
- El botón «Anexar N archivos» se deshabilita si nada se puede anexar.
- La misma regla de «liquidada» oculta el botón «Anexo» en la tarjeta (`anexoBloqueado`).

### Datos que necesita el backend

- La declaración guarda `anexo: { nombre, tamano, fecha, origen: 'masiva' | 'individual', url }`. En el prototipo no se guarda el archivo, solo sus datos.
- Un servicio recibe el .zip, aplica la validación de la tabla anterior y devuelve el resultado por archivo **antes** de anexar (igual que la prevalidación de la carga masiva).
- Al confirmar, guarda cada archivo y lo asocia a la declaración. Si ya había anexo, lo reemplaza y conserva el historial.

### Preguntas abiertas de Anexos

| # | Pregunta | Supuesto del prototipo |
|---|---|---|
| A1 | ¿«Vencida» es el periodo anterior al vigente, o la fecha de vencimiento del recibo de pago de cada entidad? | Periodo anterior al vigente = liquidada. |
| A2 | Tamaño máximo del .zip y de cada anexo individual. | 50 MB el .zip, 10 MB el individual. |
| A3 | ¿Se guarda el historial de anexos reemplazados? ¿Quién puede ver los anteriores? | Se reemplaza; el historial queda para el backend. |
| A4 | ¿El anexo se envía a la entidad junto con la declaración firmada o queda solo en la plataforma? | Queda en la plataforma. |
| A5 | ¿Se permite quitar un anexo sin reemplazarlo? | No: solo reemplazar. |
| A6 | ¿Las extensiones peligrosas (.exe, .bat) se bloquean en el servidor? | No se valida en el cliente («cualquier archivo»); **recomendado bloquearlas en el servidor y pasar antivirus**. |

## 4. Flujo de estados de la declaración

Borrador → (grupo enviado a firma) Pendiente de firma → (firmas completas) Firmada → (PSE aprobado) Pagada.

- Lista para generar y Con error existen solo en la revisión de la carga; no se guardan.
- Liquidada existe solo en la revisión de anexos.
- Las acciones de la tarjeta dependen del estado:
  - **Borrador:** Firmar · Ver · PDF · Anexo · Eliminar.
  - **Pendiente de firma:** Ver grupo · Ver · PDF · Anexo.
  - **Firmada:** Pagar · Ver · PDF · Anexo.
  - **Pagada:** Ver comprobante · PDF.

## 5. Correcciones hechas a la copia de nxgov (llevarlas a Sogas)

| Archivo | Cambio | Motivo |
|---|---|---|
| `styles/base/fonts.css` | Un comentario contenía `assets/fonts/*/OFL.txt`; el `*/` cerraba el comentario y anulaba el `@font-face` de Nunito Sans 400. | El texto regular caía a la fuente del sistema. |
| `components/file-upload/file-upload.js` | `data-nxgov-accept` acepta `*` (cualquier tipo) y extensiones (`.zip`). Nuevo `data-nxgov-type-error` para el mensaje de tipo, y el mensaje de tamaño ya no dice «PDF». | El componente solo aceptaba MIME exactos y siempre decía «El archivo debe ser un PDF». El MIME del .zip cambia según el sistema operativo. |

## 6. Pendientes conocidos

- La hoja de QA de diseño (223 hallazgos) se entrega aparte: los altos están corregidos y quedan medios y bajos pendientes.
- Preguntas abiertas del negocio: entidad en el pie, fechas de gobernaciones, periodo por carga, duplicados, correcciones, quién configura los firmantes exigidos y la dispersión del pago.
- La sanción y los intereses son simulados (5 % por mes, mínimo 10 UVT, 25 % anual): cada entidad define los reales.
