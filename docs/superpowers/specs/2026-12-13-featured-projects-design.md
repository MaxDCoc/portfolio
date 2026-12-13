# Proyectos destacados con piezas interactivas

Fecha: 2026-12-13. Estado: borrador para aprobar.

## 1. Intención

Max quiere que sus proyectos se vean con la misma calidad que el capítulo 3D de LockIT!: más información y algo especial en cada uno, algo con lo que se pueda interactuar. El sitio es para conseguir un trabajo remoto. Quien lo mira es un recruiter o un líder técnico que tiene un par de minutos, así que cada pieza tiene que mostrar en segundos qué problema resolvió y cómo.

Inspiración que él eligió:
- Su landing de LockIT! (localhost:8081): slider antes/después, notificaciones que aparecen al scrollear, palabra gigante contorneada detrás.
- Blunt: puntos "+" sobre el producto que explican cada detalle técnico.
- Oxvo: pestañas de capítulos que se llenan con el scroll.
- Apocalypse Coffee: un párrafo cuyas palabras se iluminan al bajar.

## 2. Objetivos, no objetivos y anti-objetivos

**Objetivos**
- 10 proyectos destacados, cada uno con una pieza interactiva propia y su caso de estudio con más información.
- El capítulo de LockIT! gana puntos "+" sobre el locker, pestañas de capítulos y notificaciones por paso.
- El sitio cubre todo el CV: se suman DataLeak, la línea de embotellado y el embudo de ventas de Pareto.

**No objetivos**
- No se rediseña el resto de la página (hero, sobre mí, trayectoria, herramientas, contacto).
- No se cambian las rutas (`/work/<slug>`) ni los ids de sección.

**Anti-objetivos (cosas que harían fallar el trabajo aunque funcione)**
- Que el sitio cargue más lento. La primera carga no puede sumar más de 15 KB gzip de JS.
- Inventar datos. Cada número de una pieza sale del CV, de un README o del código del repo. Si un dato no existe, la pieza se adapta y no se rellena.
- Piezas que son solo decoración. Cada una tiene que explicar algo verdadero del proyecto.
- Scroll "secuestrado" fuera del capítulo de LockIT!.

## 3. Restricciones

- Stack actual: Vite, React 19, TypeScript estricto, CSS propio en `@layer`, GSAP + Lenis. No se agregan librerías de gráficos: los gráficos son SVG propios.
- three.js solo en LockIT!.
- Bilingüe (EN en `/`, ES en `/es/`), temas claro y oscuro, un solo acento `#FF8719`, fuentes Bricolage Grotesque y Doto.
- `prefers-reduced-motion`: toda animación queda en su estado final y las piezas siguen siendo usables.
- Accesibilidad: cada pieza se puede usar con teclado y tiene una descripción en texto de lo que muestra. Los tests de axe siguen sin violaciones serias.
- Copy: sin rayas largas ni teléfonos (los tests lo verifican). Faro, carpincho y flota-ops mantienen la voz neutra de sus READMEs (`neutral: true`, sin primera persona).
- Commits a nombre de MaxDCoc, sin coautoría.

## 4. Enfoques considerados

| Enfoque | Cómo es | Por qué sí o no |
|---|---|---|
| A. Vitrina fija con capítulos (estilo Oxvo) | La sección queda fija y los 10 proyectos pasan con el scroll | Impacta, pero 10 capítulos con el scroll secuestrado cansan y repiten la mecánica de LockIT! justo arriba |
| B. Paneo horizontal | Bajás y los proyectos se desplazan de costado | Mismo problema de largo y poco espacio para interactuar |
| **C. Grilla asimétrica + pieza completa en cada caso (elegido)** | 10 tarjetas de distinto tamaño con su pieza en miniatura; la pieza completa vive en el caso de estudio | Se escanea en segundos, la home no se alarga, lo pesado carga solo al abrir un caso, y LockIT! queda como el único momento de scroll fijo |

Max eligió C.

## 5. Diseño

### 5.1 Sección "Trabajo" en la home

Las tarjetas apiladas actuales se reemplazan por una grilla asimétrica de 10 tarjetas. Debajo siguen el índice con filtros y el buscador.

Orden y tamaño (escritorio, 4 columnas):
```
┌───────────────┬───────┬───────┐
│ SUSI (2x2)    │ Faro  │ Crowd │
│               ├───────┴───────┤
│               │ DataLeak (2x1)│
├───────┬───────┼───────┬───────┤
│Climax │carpin.│ChePre.│Subast.│
├───────┴───────┼───────┴───────┤
│ La Fabiana    │ VoltCare      │
└───────────────┴───────────────┘
```
- Tablet: 2 columnas, SUSI ocupa el ancho. Celular: una columna.
- Cada tarjeta tiene título, una línea de qué es, 2 o 3 tecnologías y la miniatura de su pieza.
- Las miniaturas son CSS o SVG livianos y se animan solo cuando la tarjeta está en pantalla (IntersectionObserver). Con movimiento reducido quedan quietas en su estado final.
- La tarjeta entera es un link al caso. Al pasar el mouse la miniatura avanza un paso, como adelanto de que en el caso se puede tocar.
- Fondos variados: no pueden ser 10 tarjetas iguales. Se usan el acento, el tono `--lcd`, el punteado y las superficies del sitio.
- Las portadas actuales (`Covers.tsx`) se reutilizan donde sirvan como base de la miniatura.

### 5.2 Caso de estudio

Orden nuevo de cada caso:
1. Título y bajada (ya existen).
2. **La pieza interactiva**, a lo ancho, con una línea que dice qué hacer ("Mové el día", "Hacé fallar un chequeo").
3. Datos del proyecto: rol, período, estado, equipo (ya existen).
4. "Qué construí" o "Qué hace", ampliado con los READMEs.
5. Una decisión que importó (donde exista).
6. Capturas, stack y links (ya existen).

Cada pieza es un componente propio que carga con `React.lazy` solo en su caso. Los textos de las piezas viven en `src/content/` como el resto del copy.

### 5.3 Las 10 piezas

| Proyecto | Miniatura en la home | Pieza en el caso | Fuente de los datos |
|---|---|---|---|
| SUSI | La cadena de seis pasos dibujándose | La cadena práctica, indicador, medición, evidencia, validación y tablero, recorrida con el ejemplo de la demo ("Medición de consumo de agua", ODS 6). "Promover a Medida" falla hasta que la medición está validada y tiene evidencia. Sello del Premio INARIA 2026. (Cambio de la planificación: el MVP no tiene IA, así que no se simula un copiloto) | README y `docs/demo-runbook.md` del repo SUSI |
| CrowdWisdom | El "+55%" tachado | Un control que pasa del mismo día al día siguiente y muestra la correlación entre conversación y retorno, de 0,15 a 0,01, con el beta de 2,25. Al lado, el resultado descartado y por qué | CV, caso actual y repo si tiene más lags |
| DataLeak | Tres capas Bronce, Plata, Oro | El pipeline medallón animado (23 tablas, chequeos de calidad), el resultado (Corrientes 1,55 veces, Resistencia 0,84) y tres preguntas reales al asistente Text-to-SQL con su respuesta (P01, P13 y P18, en la que se abstiene), más la evolución de 12 a 16 de 18 entre versiones | CV y `5to/Ciencia de Datos/tpi/tpi-data-leak/` (`asistente.md` y `reportes/`) |
| Faro | Barras de uptime | Una mini página de estado con 3 monitores. Se puede hacer fallar o recuperar un chequeo y se ve cómo la máquina de estados abre y cierra un incidente sin parpadear. Reproduce en el navegador las reglas reales | `incident` state machine del repo faro |
| Climax | Una fecha que salta +12, +18 y +3 meses | Se elige equipo, tipo de servicio y fecha, y se calcula la próxima visita con la regla real (instalación +12 meses, service +18, reparación +3), más la lista de oportunidades. (Cambio: las capturas solo muestran el inicio de sesión) | `backend/app/services/proxServ_logic.py` del repo climax |
| carpincho | Un `PING` → `PONG` | Una consola donde se escriben comandos (`SET`, `GET`, `DEL`, `INCR`, `EXPIRE`, `TTL`, `KEYS`, `PING`) y responde con el formato RESP de Redis. Aclara que es una simulación en el navegador de los comandos que implementa carpincho | Lista de comandos del repo carpincho |
| ChePrecio | Una etiqueta escaneándose | Una etiqueta de precio que se "escanea" y marca lo que extrae la IA (producto, precio, unidad), y la comparación entre comercios | Repo ChePrecio |
| Subastas | Un contador bajando | Una mini subasta: se puja, el contador llega a cero y se cierra sola, como hacen las notificaciones de keyspace de Redis. Al lado, el pipeline (tests, Semgrep, Docker Hub) que se enciende paso a paso, y el capstone de DevOps | Caso actual, CV y repo DevOps_Practica |
| La Fabiana | Una línea de indicador | Puntos "+" sobre la captura real del dashboard con los 4 indicadores y el pipeline sin dependencias, y link al dashboard en vivo. (Cambio: el repo no tiene los datos para redibujar los gráficos) | Captura existente y caso actual |
| VoltCare | Puntos agrupados | Puntos "+" sobre la captura real del dashboard de Power BI (MTTR, ingresos, preventivos, demanda) y el flujo API Go, scripts Python, JSON. (Cambio: los datos sintéticos no están versionados) | Captura existente y README de VoltCare-Analytics |

Reglas comunes a todas las piezas:
- Tienen un estado inicial que ya cuenta la historia sin tocar nada.
- Hay un botón "volver a empezar" cuando la pieza tiene estado.
- Las piezas que reproducen lógica (Faro, carpincho, Subastas) llevan una nota de que es una simulación de la lógica real, con link al código.

### 5.4 Capítulo de LockIT!

- **Puntos "+" sobre el locker 3D (estilo Blunt):** ESP32, servo y cerrojo, sensor de puerta, lector QR y teclado. Cada punto se proyecta desde la posición 3D a la pantalla y sigue al modelo. Al tocarlo se abre una tarjeta con qué es y qué hace. Con teclado se recorren con Tab.
- **Pestañas de capítulos (estilo Oxvo):** los seis pasos (App, API, Base de datos, Mensaje, Firmware, Puerta) en una barra que se llena con el scroll. Tocar una pestaña lleva a ese paso.
- **Notificaciones por paso (estilo landing de LockIT!):** en cada paso aparece la notificación que vería el usuario en la app ("Tu paquete llegó a tu locker", etc.), con los textos reales de la app.
- **En el caso de estudio de LockIT!:** un slider antes/después, de envío a domicilio a envío a locker, con el copy de la landing.

### 5.5 Contenido nuevo y actualizado

- **DataLeak (nuevo, destacado):** equipo de 6, materia Ciencia de Datos, noviembre de 2026. Sin link a código si el repo no es público.
- **Línea de embotellado (nueva, índice):** Raspberry Pi Pico 2W, CircuitPython, MQTT. Link al repo público.
- **Embudo de ventas de Pareto (nuevo, índice):** Next.js, GoHighLevel, webhooks y 150 tests. Sin link a código porque el repo es privado.
- **Subastas:** se suma el capstone. Fue el equipo DevOps de dos grupos de Desarrollo de Software y les armó los pipelines de CI/CD (gate de 60% de cobertura, Semgrep, test E2E contra un simulador, imágenes no root). El equipo sumó el deploy en AWS EC2, Grafana y pruebas de carga con k6.
- **Los 10 destacados:** "Qué construí" se amplía con lo que digan los READMEs, sin repetir lo que ya está.

## 6. Lo que decide quien lo construye

- El diseño visual exacto de cada pieza, siempre dentro del sistema actual (tokens, radios, tipografías).
- Qué ejemplo concreto usar en SUSI, ChePrecio y DataLeak, siempre que salga del material real.
- Si un dato de la tabla no aparece en la fuente, la pieza se simplifica y se avisa en el reporte final.

## 7. Verificación

- `npm test`: los tests de contenido siguen pasando y se agrega uno que verifica que los 10 destacados tienen pieza y textos en los dos idiomas.
- `npm run e2e`: cada caso destacado carga su pieza sin errores de consola, axe sin violaciones serias, sin scroll horizontal en celular, y la home sigue igual de liviana.
- Se compara el tamaño del JS inicial antes y después del build.
- Revisión visual en escritorio y celular, en claro y oscuro, en EN y ES.
- Se publica en Vercel recién cuando todo lo anterior pasa.
