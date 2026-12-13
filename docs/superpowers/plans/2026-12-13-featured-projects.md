# Proyectos destacados con piezas interactivas: plan de implementación

> **Para agentes:** usar superpowers:subagent-driven-development (recomendado) o superpowers:executing-plans para implementar este plan tarea por tarea. Los pasos usan casillas (`- [ ]`).

**Objetivo:** 10 proyectos destacados en una grilla asimétrica, cada uno con una pieza interactiva propia en su caso de estudio, más mejoras al capítulo 3D de LockIT!.

**Arquitectura:** el contenido vive en `src/content/` como hoy. La lógica que las piezas simulan (Faro, carpincho, Climax, subastas) va en módulos puros con tests. Las piezas completas son componentes en `src/pieces/` que cargan con `React.lazy` solo en su caso. Las miniaturas de la home son componentes CSS livianos en `src/components/minis/`.

**Stack:** Vite 8, React 19, TypeScript estricto, CSS en `@layer`, GSAP + ScrollTrigger + Lenis, three.js (solo LockIT!), Vitest, Playwright (`e2e/smoke.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-13-featured-projects-design.md`

## Restricciones globales

- La primera carga no suma más de 15 KB gzip de JS respecto de la línea de base (Tarea 1, paso 1).
- Ningún dato inventado: cada número sale del CV, de un README, del código o de los reportes citados en este plan. Los valores de ejemplo se rotulan "Ejemplo" / "Example".
- Sin librerías nuevas de gráficos ni de animación. Íconos solo de `@phosphor-icons/react`.
- three.js solo en LockIT!.
- Todo texto visible existe en EN y ES (`L<T>` de `src/content/types.ts`).
- Sin rayas largas (`—`, `–`) ni teléfonos en el copy (los tests de contenido ya lo verifican).
- `neutral: true` (sin primera persona) en faro, carpincho y flota-ops.
- `prefers-reduced-motion`: las animaciones quedan en su estado final y las piezas se pueden usar igual.
- Cada pieza se usa con teclado y tiene una descripción en texto. axe sin violaciones serias ni críticas.
- Un solo acento `#FF8719`, radios y tokens del sistema actual, temas claro y oscuro.
- Commits como `MaxDCoc <maxcocito@gmail.com>`, sin líneas de coautoría.

## Foco de revisión

1. **Volver a un caso ya visitado o cambiar de idioma dentro de un caso:** la pieza conserva un estado coherente o se reinicia limpia. No se duplican timers, intervalos ni listeners. Lo cubre el test e2e "pieces survive a language switch" (Tarea 9).
2. **Comandos inválidos en carpincho** (sin argumentos, comando desconocido, `INCR` sobre texto): responden con el texto de error exacto de Redis. Lo cubren los tests de la Tarea 2.
3. **Movimiento reducido en la home:** las 10 miniaturas se ven en su estado final y ninguna queda vacía. Lo cubre el e2e "reduced motion: minis show their final frame" (Tarea 4).
4. **Pantalla angosta (375 px) en cada caso:** las piezas no generan scroll horizontal. Lo cubre el e2e "mobile: no horizontal scroll on every featured case" (Tarea 9).
5. **Puntos "+" de LockIT! fuera de cuadro o detrás del modelo:** se ocultan y no se pueden enfocar. Lo cubre el test de `hotspotVisible` (Tarea 8).

---

### Tarea 1: Contenido nuevo y orden de destacados

**Archivos:**
- Modificar: `src/content/slugs.ts`, `src/content/projects.ts`, `src/content/types.ts`, `src/lib/plates.ts`
- Test: `tests/content.test.ts`

**Interfaces:**
- Produce: `PROJECT_SLUGS` suma `'dataleak'`, `'bottling'` y `'pareto-funnel'`. `FEATURED_ORDER: ProjectSlug[]` y `FEATURED` (en ese orden) en `projects.ts`. `REST` sigue siendo todo lo no destacado menos LockIT!.

- [ ] **Paso 1: Medir la línea de base.** Correr `npx vite build` y anotar en el reporte el tamaño gzip de `dist/assets/index-*.js` (hoy, alrededor de 112 KB).
- [ ] **Paso 2: Escribir los tests que fallan** en `tests/content.test.ts`:
  - `FEATURED.map(p => p.slug)` es igual a `['susi','faro','crowdwisdom','dataleak','climax','carpincho','cheprecio','auctions','la-fabiana','voltcare']`.
  - `PROJECTS.dataleak`, `PROJECTS.bottling` y `PROJECTS['pareto-funnel']` existen, tienen `highlights.en.length === highlights.es.length > 0`, y `pareto-funnel` y `dataleak` no tienen link de código.
  - `PROJECTS.auctions.highlights.en.join(' ')` contiene `60%`, `Semgrep`, `EC2`, `Grafana` y `k6`.
- [ ] **Paso 3: Correr `npm test`** y verificar que fallan por slugs que no existen.
- [ ] **Paso 4: Implementar.**
  - `dataleak`: "DataLeak", noviembre de 2026, kinds `['data','research']`, equipo de 6, materia Ciencia de Datos, UTN FRRe. Stack: Python, pandas, DuckDB, scikit-learn, embeddings, RAG, Text-to-SQL. Métricas: `23` tablas con idempotencia verificada, `16/18` preguntas correctas, hit@5 `0,43 → 0,64`. Highlights tomados del CV (pipeline medallón con chequeos de calidad y contrato de datos, modelo de consultas por aviso con Poisson lineal contra HGB y partición temporal, Corrientes 1,55 veces y Resistencia 0,84, asistente con abstención, RAG con citas sobre normas inmobiliarias, agente que solo crea tareas con aprobación humana: 15 de 15 planes). Decisión: por qué el asistente ve una base aparte de solo lectura con 9 tablas, validación de un solo `SELECT` y límites de 200 filas, 10 s y 512 MB (`tpi-data-leak/asistente.md`).
  - `bottling`: "Bottling line control" / "Control de línea de embotellado", 2026, kinds `['embedded']`, stack Raspberry Pi Pico 2W, CircuitPython, MQTT. Link de código a `https://github.com/MaxDCoc/Lab-Automatizacion-Cinta-Tranportadora-Botellas`. Highlights solo del README de ese repo.
  - `pareto-funnel`: "Sales funnel, Pareto Talent" / "Embudo de ventas, Pareto Talent", 2026, kinds `['web']`, stack Next.js, GoHighLevel, webhooks. Métrica `150` tests. Sin links. Proyecto final del bootcamp.
  - `auctions`: sumar los highlights del capstone del CV (spec 5.5). Título "Real-time auctions and DevOps" / "Subastas en tiempo real y DevOps".
  - `susi`: `featured: true`.
  - `featured: true` en los 10 de `FEATURED_ORDER`; `FEATURED = FEATURED_ORDER.map(s => PROJECTS[s])`.
  - Plates para los slugs nuevos y para los destacados que no tienen, en `src/lib/plates.ts`, dentro de la paleta actual.
- [ ] **Paso 5: Correr `npm test`.** Esperado: todo PASS, incluidos los tests de rayas largas y teléfonos.
- [ ] **Paso 6: Commit** `Add DataLeak, the bottling line and the Pareto funnel, and feature ten projects`

### Tarea 2: Lógica pura que simulan las piezas

**Archivos:**
- Crear: `src/pieces/logic/faro.ts`, `src/pieces/logic/carpincho.ts`, `src/pieces/logic/climax.ts`, `src/pieces/logic/auction.ts`
- Test: `tests/pieces.test.ts`

**Interfaces:**
- Produce:
  - `faro.ts`: `type Health = 'unknown'|'up'|'down'`, `interface HealthState { status; failStreak; successStreak }`, `const POLICY = { failureThreshold: 3, recoveryThreshold: 2 }`, `initialHealth(): HealthState`, `observe(prev: HealthState, ok: boolean): { state: HealthState; event: 'opened'|'resolved'|null }`. Es la misma regla que `faro/packages/core/src/incident.ts` (`applyObservation`), sin fechas.
  - `carpincho.ts`: `createStore(now: () => number): Store`, `run(store: Store, line: string): string`. Devuelve la respuesta como la muestra `redis-cli` (`OK`, `"valor"`, `(integer) 3`, `(nil)`, `(empty array)`, listas numeradas `1) "a"`, `(error) ERR ...`). Comandos: `PING [msg]`, `ECHO`, `SET k v [EX s|PX ms|NX|XX]`, `GET`, `DEL`, `EXISTS`, `INCR`, `DECR`, `INCRBY`, `DECRBY`, `APPEND`, `STRLEN`, `EXPIRE`, `TTL`, `PERSIST`, `TYPE`, `KEYS pattern`, `DBSIZE`, `FLUSHALL`, `LPUSH`, `RPUSH`, `LPOP`, `RPOP`, `LRANGE`, `LLEN`, `HSET`, `HGET`, `HDEL`, `HGETALL`, `HLEN`, `SADD`, `SREM`, `SMEMBERS`, `SISMEMBER`, `SCARD`: todos están en la tabla "Supported commands" del README de carpincho.
  - `climax.ts`: `type ServiceType = 'installation'|'service'|'repair'`, `const INTERVAL_MONTHS = { installation: 12, service: 18, repair: 3 }` (de `backend/app/services/proxServ_logic.py`), `nextService(date: Date, type: ServiceType): Date`.
  - `auction.ts`: `interface Auction { price: number; leader: string|null; endsAt: number; closed: boolean; log: string[] }`, `open(now, durationMs, start): Auction`, `bid(a, who, amount, now): Auction` (rechaza montos que no superan el precio y pujas después del cierre), `tick(a, now): Auction` (cierra cuando `now >= endsAt`, como la notificación de keyspace al expirar la clave).

- [ ] **Paso 1: Escribir los tests que fallan** en `tests/pieces.test.ts`:
  - faro: 2 fallas siguen `up`; la 3ra da `down` y `event === 'opened'`; una falla, un éxito y otra falla no abren nada (no parpadea); estando `down`, 1 éxito sigue `down` y el 2do da `up` con `'resolved'`.
  - carpincho: `PING` → `PONG`; `SET a 1` → `OK`; `INCR a` → `(integer) 2`; `SET b x` y después `INCR b` → `(error) ERR value is not an integer or out of range`; `GET nope` → `(nil)`; `FOO` → `(error) ERR unknown command 'FOO', with args beginning with: `; `GET` → `(error) ERR wrong number of arguments for 'get' command`; `LPUSH l a b` y después `GET l` → `(error) WRONGTYPE Operation against a key holding the wrong kind of value`; `SET t v EX 10` con `now` avanzando 11 s → `GET t` es `(nil)` y `TTL t` es `(integer) -2`; `KEYS *` ordena como inserción.
  - climax: `nextService(2026-01-31, 'repair')` → 2026-04-30 (fin de mes como `relativedelta`); `installation` suma 12 meses y `service` 18.
  - auction: una puja igual al precio se rechaza; después del cierre no se acepta ninguna; `tick` en `endsAt` cierra y agrega al log el ganador.
- [ ] **Paso 2: Correr `npm test`.** Esperado: FAIL porque los módulos no existen.
- [ ] **Paso 3: Implementar los cuatro módulos** con las firmas de arriba. Sin dependencias, sin acceso al DOM.
- [ ] **Paso 4: Correr `npm test`.** Esperado: PASS.
- [ ] **Paso 5: Commit** `Add the logic the project pieces simulate, with tests`

### Tarea 3: Infraestructura de piezas en el caso de estudio

**Archivos:**
- Crear: `src/pieces/registry.ts`, `src/pieces/PieceFrame.tsx`, `src/pieces/pieces.css`, `src/components/Hotspots.tsx`, `src/components/hotspots.css`
- Modificar: `src/pages/CaseStudy.tsx`, `src/content/ui.ts` (claves nuevas `piece.reset`, `piece.simulation`, `piece.source`, `hotspots.open`, `hotspots.close`)

**Interfaces:**
- Produce:
  - `PIECES: Partial<Record<ProjectSlug, React.LazyExoticComponent<React.ComponentType>>>` en `registry.ts`, un `lazy(() => import('./X'))` por slug destacado más `lockit`.
  - `PieceFrame({ instruction: L; simulation?: { href: string }; onReset?: () => void; children })`: marco común con la línea de qué hacer, el botón "volver a empezar" y la nota "Simulación en el navegador de la lógica real" con link al código.
  - `Hotspots({ image: string; alt: L; spots: { id: string; x: number; y: number; title: L; body: L }[] })`: captura con puntos "+" en coordenadas relativas (0 a 1). Cada punto es un `button` con `aria-expanded`; Escape cierra; un solo punto abierto a la vez.
- En `CaseStudy.tsx`, la pieza va entre el `header` y `case__facts`, dentro de `<Suspense>` con un esqueleto del mismo alto, y reemplaza a `case__cover` cuando existe. Si no hay pieza, queda la portada como hoy.

- [ ] **Paso 1:** Crear `registry.ts` vacío salvo un placeholder temporal para `faro` que renderice `PieceFrame` con texto, y montar la ranura en `CaseStudy.tsx`.
- [ ] **Paso 2:** Build y verificar con `npx vite build` que existe un chunk aparte para la pieza y que `index-*.js` no creció más de 1 KB.
- [ ] **Paso 3:** Implementar `Hotspots` y probarlo en el caso de VoltCare con la captura `voltcare`.
- [ ] **Paso 4:** `npm test`, `npx tsc -b --noEmit`. Esperado: PASS y sin errores.
- [ ] **Paso 5: Commit** `Add the piece slot to case studies and a reusable hotspot image`

### Tarea 4: Grilla de destacados en la home

**Archivos:**
- Crear: `src/components/FeaturedGrid.tsx`, `src/components/featured.css`, `src/components/minis/Minis.tsx`, `src/components/minis/minis.css`
- Modificar: `src/components/Work.tsx` (sacar `FeaturedCard`, el efecto de tarjetas apiladas y `.fstack`), `src/components/work.css`, `src/content/ui.ts` (`work.lead`)
- Test: `e2e/smoke.mjs`

**Interfaces:**
- Consume: `FEATURED` (Tarea 1), `plateOf`.
- Produce: `Mini({ slug }: { slug: ProjectSlug })`, que devuelve la miniatura de ese slug.

- Layout de escritorio (4 columnas), con `grid-template-areas` según la spec 5.1: SUSI 2x2, Faro, CrowdWisdom, DataLeak 2x1, Climax, carpincho, ChePrecio, Subastas, La Fabiana 2x1, VoltCare 2x1. Tablet de 2 columnas con SUSI a lo ancho; celular de 1 columna.
- Tarjeta: `<Link>` a `/work/<slug>` que envuelve título, `tagline`, hasta 3 tecnologías y `Mini`. Foco visible.
- Miniaturas (solo CSS y SVG; animan `transform` y `opacity`; corren cuando `data-inview="true"`, que pone un único IntersectionObserver en `FeaturedGrid`; con movimiento reducido muestran el último cuadro):
  - susi: los 6 pasos que se encienden en orden.
  - faro: 30 barras de uptime con una roja que se recupera.
  - crowdwisdom: "+55%" que se tacha.
  - dataleak: tres franjas Bronce, Plata y Oro que se llenan.
  - climax: una fecha que salta +12, +18 y +3 meses.
  - carpincho: `PING` → `PONG` tipeado.
  - cheprecio: una línea de escaneo que baja por una etiqueta.
  - auctions: un contador `00:05` → `00:00` y "Cerrada".
  - la-fabiana: una línea de indicador que se dibuja.
  - voltcare: puntos que se agrupan en 3 segmentos.

- [ ] **Paso 1: Escribir los checks e2e que fallan** en `e2e/smoke.mjs`: "work: ten featured cards in order" (los `href` de `.feat a` en el orden de `FEATURED_ORDER`), "reduced motion: minis show their final frame" (con `reducedMotion: 'reduce'`, cada `.mini` tiene `getComputedStyle(...).animationName === 'none'` o un estado final visible y una caja de alto mayor que 0).
- [ ] **Paso 2: Correr `npm run build && npm run e2e`.** Esperado: FAIL en esos dos checks.
- [ ] **Paso 3: Implementar** la grilla y las minis, y borrar el código de tarjetas apiladas.
- [ ] **Paso 4: Correr `npm run build && npm run e2e`.** Esperado: PASS. Verificar que `index-*.js` está dentro del presupuesto de 15 KB.
- [ ] **Paso 5: Commit** `Show ten featured projects in an asymmetric grid with live previews`

### Tarea 5: Piezas de simulación (Faro, carpincho, Subastas)

**Archivos:**
- Crear: `src/pieces/Faro.tsx`, `src/pieces/Carpincho.tsx`, `src/pieces/Auctions.tsx` (cada una con su CSS en `pieces.css` o propio)
- Modificar: `src/pieces/registry.ts`, `src/content/ui.ts` o `src/content/pieces.ts` (nuevo, copy de las piezas)

**Interfaces:**
- Consume: `faro.ts`, `carpincho.ts`, `auction.ts` (Tarea 2), `PieceFrame` (Tarea 3).

- **Faro:** 3 monitores ("API", "Web", "Pagos"; son nombres de ejemplo y se rotulan como tal). Cada uno tiene un botón "Hacer fallar" / "Recuperar" que agrega una observación cada vez que se toca, más una fila de las últimas 20 observaciones. Se muestran el estado (`Operativo` / `Caído`), las rachas contra los umbrales 3 y 2, y una línea de tiempo de eventos (`Incidente abierto`, `Incidente resuelto`). El estado inicial ya trae un incidente resuelto para contar la historia sin tocar nada.
- **carpincho:** consola con `<label>` + `<input>`, historial con `aria-live="polite"`, flechas arriba y abajo para el historial, y chips con comandos sugeridos (`SET visits 41`, `INCR visits`, `EXPIRE visits 5`, `TTL visits`, `LPUSH queue a b`, `TYPE queue`). Muestra que el TTL vence de verdad (usa `Date.now`).
- **Subastas:** precio inicial y botones de puja (+10, +50) para "Vos" contra un postor automático que puja una vez. El contador dura 20 s. Al cerrar muestra "Cerrada por la expiración de la clave en Redis". Al lado, el pipeline "Tests unitarios → E2E contra Redis → Semgrep → Imagen en Docker Hub", que se enciende paso a paso al tocar "Hacer push". Debajo, el capstone en 2 líneas.
- Todas usan `PieceFrame` con `simulation.href` al repo (`faro`, `carpincho`, `DevOps_Practica`) y limpian sus intervalos al desmontarse.

- [ ] **Paso 1:** Implementar Faro y registrarlo. Verificar en el preview que `/work/faro` funciona con teclado y sin errores de consola.
- [ ] **Paso 2:** Igual con carpincho (`/work/carpincho`).
- [ ] **Paso 3:** Igual con Subastas (`/work/auctions`).
- [ ] **Paso 4:** `npm test && npx tsc -b --noEmit && npm run build`. Esperado: PASS y un chunk por pieza.
- [ ] **Paso 5: Commit** `Add the Faro, carpincho and auction pieces`

### Tarea 6: Piezas de historia y datos (SUSI, CrowdWisdom, DataLeak)

**Archivos:**
- Crear: `src/pieces/Susi.tsx`, `src/pieces/CrowdWisdom.tsx`, `src/pieces/DataLeak.tsx`
- Modificar: `src/pieces/registry.ts`, `src/content/pieces.ts`

- **SUSI** (fuente: `docs/demo-runbook.md` del repo SUSI): la cadena práctica → indicador → medición → evidencia → validación → tablero como pasos que se recorren. Práctica de ejemplo: "Medición de consumo de agua", dimensión ambiental, ODS 6, sede Mendoza. Medición de ejemplo: período `2026-09`, valor `120`. El botón "Promover a Medida" falla con "Falta un indicador con al menos una medición validada y con evidencia" hasta completar la evidencia y la validación ("evidencia antes que declaración"). Al promover, el tablero cambia de estado. Sello "1.º Premio INARIA 2026, Innovación para el Planeta". Aclara que son datos ilustrativos, igual que la demo.
- **CrowdWisdom:** un control de 2 posiciones ("mismo día" / "día siguiente") que mueve un gráfico SVG de la correlación entre conversación y retorno: `0,15` → `0,01`. Al lado, la tarjeta del resultado descartado: "+55,0%" tachado contra el "+8,8%" del índice, y el beta de `2,25`. Conclusión: "la señal mide atención, no predicción". Valores del caso actual y del CV. Antes de agregar otros lags, buscarlos en el repo; si no están, no se inventan.
- **DataLeak** (fuente: `5to/Ciencia de Datos/tpi/tpi-data-leak/`):
  - Pipeline Bronce → Plata → Oro animado con "23 tablas, idempotencia verificada".
  - Tres preguntas reales al asistente en pestañas:
    - **P01** "¿Qué ciudad recibe más consultas por aviso de venta, Resistencia o Corrientes?": Corrientes `0,299` con `1246` avisos; Resistencia `0,17` con `1884`. Se muestra el SQL de referencia.
    - **P13** "¿Qué ciudades reciben más consultas que las esperadas por lo que publican?": Corrientes `1,551`, Salta `1,215`.
    - **P18** "¿Cuánto cobra por mes un vendedor del equipo comercial en Posadas?": se abstiene con "No hay datos de salarios o costos por vendedor en las tablas disponibles."
  - Evolución del asistente: versión 1 `12/18`, versión 2 `12/18`, versión 3 `16/18`.
  - Nota honesta: P17 (Molina Punta) falla en las tres versiones porque no se abstuvo.
  - En inglés, las preguntas se traducen y se aclara que el original está en español.

- [ ] **Paso 1:** Implementar SUSI y registrarlo; verificar `/work/susi` y `/es/work/susi`.
- [ ] **Paso 2:** Igual con CrowdWisdom.
- [ ] **Paso 3:** Igual con DataLeak.
- [ ] **Paso 4:** `npm test && npx tsc -b --noEmit && npm run build`. Esperado: PASS.
- [ ] **Paso 5: Commit** `Add the SUSI, CrowdWisdom and DataLeak pieces`

### Tarea 7: Piezas de producto (Climax, ChePrecio, La Fabiana, VoltCare)

**Archivos:**
- Crear: `src/pieces/Climax.tsx`, `src/pieces/ChePrecio.tsx`, `src/pieces/LaFabiana.tsx`, `src/pieces/VoltCare.tsx`
- Modificar: `src/pieces/registry.ts`, `src/content/pieces.ts`

- **Climax:** se elige el equipo (aire acondicionado, heladera, lavarropas: los modelos polimórficos del README), el tipo de servicio y la fecha, y se muestra la próxima fecha con `nextService`. Debajo, una lista de "oportunidades": 3 equipos de ejemplo, rotulados como ejemplo, ordenados por la fecha más cercana. Abajo, las capturas reales que ya existen.
- **ChePrecio** (fuente: README): una etiqueta de ejemplo (rotulada) que se escanea. Se marcan producto, precio y unidad tal como los lee la IA (Claude Vision), y el veredicto "caro / normal / barato" frente al precio de mercado de SEPA / Precios Claros. Botones para elegir entre 3 etiquetas de ejemplo, una por veredicto.
- **La Fabiana:** `Hotspots` sobre la captura `fabiana` con los 4 indicadores (costo sobre ingresos, satisfacción, SLA promedio, horas de capacitación por empleado), el pipeline sin dependencias (`zipfile` y `xml.etree`) y el link al dashboard en vivo. Las coordenadas de cada punto se miden sobre la captura.
- **VoltCare:** `Hotspots` sobre la captura `voltcare`: MTTR, ingresos netos, porcentaje de preventivos, composición de ingresos y demanda en el tiempo, más un punto sobre el flujo API Go → scripts Python → JSON.

- [ ] **Paso 1:** Climax, con verificación en el preview.
- [ ] **Paso 2:** ChePrecio.
- [ ] **Paso 3:** La Fabiana y VoltCare.
- [ ] **Paso 4:** `npm test && npx tsc -b --noEmit && npm run build`. Esperado: PASS.
- [ ] **Paso 5: Commit** `Add the Climax, ChePrecio, La Fabiana and VoltCare pieces`

### Tarea 8: Capítulo de LockIT!

**Archivos:**
- Modificar: `src/three/LockerScene.ts`, `src/components/Stage.tsx`, `src/components/stage.css`, `src/content/ui.ts`
- Crear: `src/pieces/LockIT.tsx` (slider antes/después del caso), `src/lib/hotspot.ts`
- Test: `tests/pieces.test.ts`

**Interfaces:**
- Produce:
  - `type HotspotId = 'esp32'|'lock'|'sensor'|'keypad'|'scanner'`.
  - `SceneOptions.onHotspots?: (spots: { id: HotspotId; x: number; y: number; visible: boolean }[]) => void`, llamado una vez por frame con coordenadas en píxeles relativos al canvas.
  - `hotspotVisible(ndc: { x: number; y: number; z: number }, facing: number): boolean` en `src/lib/hotspot.ts`. Es falso fuera de [-1, 1], con `z > 1` o con `facing < 0` (el punto mira hacia atrás de la cámara).
- Partes del modelo (prefijos de `groupOf` en `LockerScene.ts`): `esp32` = centro de las mallas `ESP32_*`; `lock` = `Medium_Servo` + `Medium_Latch*`; `sensor` = `Medium_KY025*`; `keypad` = `Keypad_*`/`Key_*`; `scanner` = `QR_*`.

- [ ] **Paso 1: Test que falla** para `hotspotVisible`: `(0,0,0.5), facing 1` → true; `(1.2,0,0.5)` → false; `(0,0,1.2)` → false; `facing -0.1` → false.
- [ ] **Paso 2:** `npm test` FAIL; implementar `hotspot.ts`; `npm test` PASS.
- [ ] **Paso 3: Puntos "+" en `Stage.tsx`.** Botones posicionados con `transform` desde `onHotspots`, escribiendo el estilo por ref (sin `setState` por frame). Se ven en el hero del capítulo (T < 0.3) y en el paso Firmware (T de 4.5 a 5.5). Cada uno abre una tarjeta con título y texto en EN y ES (ESP32: lee QR y teclado y valida el código; servo y cerrojo; sensor KY-025 que confirma que la puerta se movió; teclado; lector QR). Con teclado se navegan con Tab y se cierran con Escape. Con movimiento reducido quedan quietos en la pose estática.
- [ ] **Paso 4: Pestañas de capítulos.** El `.stage__rail` actual pasa a ser una barra de 6 botones que se llenan con el progreso del paso (`--fill`, de 0 a 1, escrito por ref en el `update` del ScrollTrigger). Tocar uno hace `lenis.scrollTo` al paso. Deja de tener `aria-hidden` y pasa a ser `nav` con `aria-label`.
- [ ] **Paso 5: Notificaciones por paso.** Un toast arriba a la derecha del escenario con `aria-live="polite"`. Textos de la landing de LockIT! (localhost:8081, misma app): Mensaje → "Tu paquete llegó a tu locker. Te mandamos el código para abrirlo."; Puerta → "Lo abrís y es tuyo." (paso 04 de la landing); App → "Repartidor en camino". El inglés se traduce. Solo en esos 3 pasos.
- [ ] **Paso 6: Slider antes/después** en `src/pieces/LockIT.tsx`, registrado como `PIECES.lockit`. Es un `input type="range"` accesible que revela "Sin LockIT!" (aviso de visita: "Pasamos a las 11:20 y no había nadie en el domicilio. Segundo intento: mañana, entre las 9 y las 18.", esperás en casa, el paquete vuelve al depósito) contra "Con LockIT!" (tu paquete te espera, lo retirás con QR o PIN, te avisamos cuando llega). Copy de la landing.
- [ ] **Paso 7:** `npm test && npm run build && npm run e2e`. Esperado: PASS, incluido el check existente del capítulo.
- [ ] **Paso 8: Commit** `Add hotspots, chapter tabs and app notifications to the LockIT! chapter`

### Tarea 9: Verificación final y publicación

**Archivos:**
- Modificar: `e2e/smoke.mjs`, `DESIGN.md` (sección 13: qué se hizo y por qué), `README.md` (cantidad de checks)

- [ ] **Paso 1: Checks e2e nuevos:**
  - "pieces: every featured case renders its piece": en cada `/work/<slug>` de `FEATURED_ORDER` y `/work/lockit` existe `[data-piece]` sin errores de consola.
  - "pieces survive a language switch": en `/work/carpincho` se corre `SET a 1`, se cambia a ES y se vuelve, y no hay errores ni respuestas duplicadas.
  - "mobile: no horizontal scroll on every featured case": a 375 px.
  - axe en `/work/faro`, `/work/carpincho` y `/work/dataleak`.
- [ ] **Paso 2:** `npm run build && npm run e2e`. Esperado: todo PASS. Los 403 de la API de GitHub por límite de uso no cuentan como falla del cambio; si aparecen, se repite el check más tarde.
- [ ] **Paso 3:** Comparar el tamaño de `index-*.js` contra la línea de base (máximo +15 KB gzip).
- [ ] **Paso 4:** Revisión visual en el preview: home y 3 casos, escritorio y 375 px, claro y oscuro, EN y ES. Capturas para el reporte.
- [ ] **Paso 5:** Actualizar `DESIGN.md` y `README.md`. Commit `Document the featured projects and their pieces`.
- [ ] **Paso 6:** `git push origin main` (deploy automático en Vercel) y verificar en `https://maxcocito.vercel.app` que `/work/faro` sirve su pieza.
