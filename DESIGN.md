# Decisiones de diseño y construcción

Documento vivo. Registra qué se decidió y por qué, para que cualquier cambio futuro parta de acá. Última revisión: 16 de noviembre de 2026 (ver secciones 11 y 12).

## 1. Lectura del encargo

Portfolio de desarrollador para **equipos de contratación internacionales y reclutadores** (trabajo remoto), con lenguaje **editorial suizo + panel de instrumentos** y **un único momento cinematográfico en WebGL**: el locker de LockIT!, modelado por Max, animado pieza por pieza.

Diales de la skill de taste: `DESIGN_VARIANCE 8`, `MOTION_INTENSITY 8`, `VISUAL_DENSITY 4`.

## 2. Referencias: qué miré y qué tomé

Vistas en vivo en el navegador:

- **Brittany Chiang** (brittanychiang.com): claridad total. Nombre, rol, experiencia y proyectos en la primera pantalla. Lo tomé como piso: nada de lo bonito puede costar claridad.
- **Bruno Simon** (bruno-simon.com): el portfolio 3D más famoso, un mundo para conducir. Memorable, pero pesado y con pantalla de carga. Tomé la lección contraria: un solo objeto 3D, liviano (160 KB) y cargado en diferido.
- **Joffrey Spitzer** (joffreyspitzer.com, Codrops feb 2026): grilla suiza, navegación en 4 columnas, tipografía enorme, índice de casos a la derecha.

Leídas en Codrops 2026 (no vistas en vivo): Corentin Bernadou (layouts suizos, WebGL con criterio), Tomasz Szmajda (3D a 60 FPS en móviles), Trionn (Lenis sincronizado con el ticker de GSAP). De ahí salió la arquitectura de scroll.

Del video de Soy Dalto ("Analizando portfolios de seguidores, por eso no consiguen trabajo", 27 min): **YouTube bloqueó la transcripción**, así que no puedo citar lo que dice. Uso solo el título como brújula: un portfolio tiene que convencer, no solo verse bien.

Señales de contratación (búsquedas sobre qué mira un reclutador en ~30 segundos): qué hacés y con qué stack, 3 a 5 proyectos fuertes, demos en vivo que funcionen, casos de estudio con decisiones y resultados medibles, contacto fácil, que funcione en móvil.

## 3. Identidad

- **Acento único: naranja del locker `#FF8719`.** Es el color real de las puertas del modelo. El violeta del locker vive solo dentro del objeto 3D.
- **Un material, no un segundo acento: el azul del LCD `#2F66B3`.** Se usa solo en las pantallas (la del retrato del hero y la de la puerta de contacto), con el mismo bisel oscuro que la pantalla real. Nunca en botones ni en texto.
- **Dos temas** (claro "concreto" `#E9EBEE`, oscuro "turno de noche" `#0C0D11`). Sigue la preferencia del sistema y se puede cambiar con una transición circular.
- **Tipografía:** Bricolage Grotesque (variable en peso, ancho y tamaño óptico) para todo, y **Doto** (matriz de puntos) solo para cifras y para la pantalla LCD. Evité Inter, Space Grotesk y las serif de moda.
- **Forma:** botones y chips en píldora, tarjetas con radio 20 px, campos con 10 px. Un solo sistema.
- **Sin mayúsculas sostenidas, sin guiones largos, sin numeración decorativa.**

## 4. Estructura y familias de layout

1. **Hero personal**: rol, nombre grande, una frase, dos acciones y una sola prueba dura (2.º puesto en la final mundial de Huawei, enlazada a la trayectoria). A la derecha, el retrato parado sobre una puerta naranja de locker con su manija, y una etiqueta tipo placa de equipo con la ciudad y la hora local en vivo. En el celular la cara va primero. Sin WebGL.
2. **Sobre mí**: segunda sección, para que la información personal quede arriba. Un párrafo grande, dos columnas de texto y una ficha de cuatro datos: dónde vive, qué estudia, idiomas y qué busca.
3. **Proyecto final, LockIT!**: capítulo propio. Abre con qué es, su parte, el equipo y el paper, un enlace al caso y otro para saltar la historia. Después, escenario fijo con el locker 3D y los 6 pasos de un toque a una puerta abierta. "LockIT!" gigante va detrás del locker.
4. **Proyectos**: pila pegajosa de 3 casos + índice filtrable de 11 proyectos con vista previa al pasar el mouse. LockIT! no se repite acá.
5. **Trayectoria**: bento con 6 celdas exactas.
6. **Herramientas**: ficha técnica con los 9 grupos a la vista, uno por fila, con logos reales (Simple Icons). Sin pestañas: se puede escanear, buscar con Ctrl+F e imprimir.
7. **Contacto**: la puerta del locker se abre y revela el email.

## 5. La pieza firme

El `.blend` de Max (93 objetos, ~2.700 polígonos) se exporta a GLB con Blender en modo headless y se optimiza a 160 KB. La puerta mediana venía abierta 62° en el archivo: el script la cierra rotando sobre la bisagra. Cada puerta es un pivote animable. La pantalla LCD 16x2 del locker se redibuja con una fuente 5x7 propia y muestra el texto de cada paso. Con el scroll: el caparazón se vuelve translúcido y se ve el ESP32 por dentro, y al final el servo suelta la puerta. three.js y el modelo ya no cargan con la página: se piden cuando el capítulo está a menos de una pantalla, y el render fijo cubre la espera.

## 6. Interacciones

Click en las puertas del locker, arrastre para rotar, enlace para saltar la historia de LockIT!, paleta de comandos (Ctrl/Cmd + K), tema con transición circular, idioma ES/EN con URLs propias (`/es/...`), botones magnéticos, filtros con animación Flip, puerta de contacto que se abre, huevo de Pascua de Boca.

## 7. Técnica

Vite + React + TypeScript estricto. three.js sin R3F (control del loop de render), GSAP + ScrollTrigger + Lenis sincronizados en un solo ticker. CSS propio con `@layer` (sin Tailwind: la identidad es a medida). El chunk de three y el GLB se cargan en diferido; el texto del hero se ve al instante.

## 8. Reglas de contenido

Todo dato sale del CV, de los README o del código. Cuando el CV dice "con un compañero", el texto dice "nosotros" o usa sujeto neutro. Faro, carpincho y flota-ops se describen desde sus README con voz neutra (`neutral: true` en `projects.ts`): la página dice "Qué hace" y no "Qué construí", y en Faro y carpincho repite lo que el propio README aclara, que la primera versión se escribió con asistencia de IA. Una prueba unitaria impide que esas fichas usen la primera persona. Lo que no consta (estado de un proyecto) queda en `null` y no se muestra. El teléfono del CV **no** se publica. En español el rol dice "Desarrollador" y no "Ingeniero": el título se recibe en 2027 y en Argentina "Ingeniero" es un título habilitante.

## 9. Verificación (medida, no supuesta)

- Tipos estrictos sin errores. 23 pruebas unitarias. 42 chequeos end-to-end en Edge contra la build de producción (16 de noviembre), incluido **axe (WCAG 2.1 A y AA) en inicio claro, oscuro, en español y en un caso de estudio**, sin violaciones serias ni críticas.
- **Lighthouse no se volvió a medir después de los rediseños** (esta máquina no tiene Chrome y el Edge sin GPU se cuelga). La última medición es del 7 de noviembre, anterior a los dos rediseños: accesibilidad 100, buenas prácticas 100, SEO 100. Rendimiento 67 en escritorio y 51 en móvil, medido en un Edge sin GPU (el 3D se dibuja por software) y con CPU simulada 4 veces más lenta: sobreestima el costo real del WebGL. Aun así se tomaron medidas: el 3D se carga cuando el navegador está ocioso, los shaders se compilan en paralelo, GSAP SplitText y Flip son diferidos, las páginas de caso y Herramientas van en su propio chunk, la fuente principal se precarga, y los equipos con ahorro de datos o muy poca memoria reciben el render fijo en vez de la escena viva.
- Pesos (build del 16 de noviembre, comprimidos con gzip): JS inicial 160 KB más 54 KB de GSAP y Lenis, CSS 10 KB, escena 3D 161 KB (diferida), modelo 160 KB, fuente principal 131 KB, imágenes entre 5 y 115 KB.
- Respeta `prefers-reduced-motion`: sin scroll suave, sin balanceo del locker, titulares visibles de inmediato.

## 10. Pendientes que dependen de Max

- Elegir dominio y definir `VITE_SITE_URL` (activa canonical, hreflang, sitemap y OG absolutos).
- Verificar los textos marcados en `src/content/projects.ts` con su rol exacto en proyectos de equipo.
- Confirmar "Abierto a trabajo remoto" como estado de disponibilidad.
- Revisar que la captura del LockIT! del stand sea suya.
- Confirmar el dato "Busco: trabajo remoto en full stack o embebidos" de Sobre mí (es una inferencia).
- Confirmar "Desarrollador" en lugar de "Ingeniero" en la versión en español.
- Decidir si Faro, carpincho y flota-ops se quedan en el índice y con qué redacción (hoy siguen a sus README).
- Sumar capturas reales de ChePrecio y de CrowdWisdom si existen: sus portadas son tipográficas porque no hay imágenes en el repo.

## 13. Proyectos destacados con piezas interactivas (13 de diciembre de 2026)

Pedido de Max: que los proyectos tengan más información y "cosas especiales", y que el capítulo de LockIT! crezca, tomando ideas de su landing de LockIT! y de los sitios que eligió (puntos "+" sobre el producto, pestañas que se llenan, notificaciones al scrollear, slider antes/después). Diseño completo en `docs/superpowers/specs/2026-12-13-featured-projects-design.md`.

**Qué cambió**

- **De la pila de tarjetas a una grilla.** La lista apilada que se fijaba al scrollear se reemplazó por diez proyectos destacados en una grilla asimétrica. Cada tarjeta tiene una vista previa animada del proyecto, que queda quieta en su último cuadro con movimiento reducido.
- **Una pieza interactiva por caso.** La pieza reemplaza la portada del caso y se carga en su propio archivo, así la home no descarga ninguna:
  - Faro: un monitor que abre un incidente al tercer chequeo fallido y lo cierra con dos buenos, con las reglas reales del repo.
  - carpincho: una consola que responde como `redis-cli`, con errores exactos y claves que vencen de verdad.
  - Subastas: una puja que arranca un reloj de 20 segundos y cierra sola, y el pipeline de CI que corre al hacer push.
  - SUSI: subir una práctica de nivel falla hasta que hay evidencia y la valida otra persona.
  - CrowdWisdom: mismo día contra día siguiente, para ver cómo cae la correlación.
  - DataLeak: las capas Bronze, Silver y Gold y tres preguntas reales al asistente, incluida una en la que se abstiene.
  - Climax: registrar un servicio calcula la próxima visita y la suma a la lista de servicios a contactar.
  - ChePrecio: escanear una etiqueta de ejemplo y compararla con la media del mercado.
  - La Fabiana y VoltCare: capturas reales con puntos "+" que explican cada indicador.
  - LockIT!: el slider antes/después de su landing.
- **Capítulo de LockIT!:** puntos "+" que siguen a las piezas del modelo 3D (ESP32, servo y pestillo, reed switch, teclado y lector QR), visibles en la portada del capítulo y en el paso Firmware. Las pestañas de pasos se llenan con el scroll y llevan a cada paso. En App, Mensaje y Puerta aparece una notificación de la app que se va sola a los cinco segundos.
- **El CV completo:** se sumaron DataLeak, la línea de embotellado y el embudo de ventas de Pareto.

**Por qué así**

- Quien mira tiene un par de minutos. Cada pieza muestra en segundos qué problema resolvió el proyecto, y su lógica es la del repo (con tests), no una animación decorativa.
- Ningún dato es inventado: cada número sale del CV, de un README o del código. Lo que es de ejemplo lo dice en pantalla.
- La primera carga sumó 8,3 KB gzip de JS (el límite era 15). three.js sigue solo en LockIT!.

**Se evaluó y no se hizo**

- Secuestrar el scroll fuera del capítulo de LockIT!.
- Librerías de gráficos: los gráficos son SVG propios.

## 12. Mejora integral del 16 de noviembre de 2026

Pedido de Max: mejorar todo el portfolio. Se hizo una auditoría con capturas (escritorio, celular, tema claro y oscuro) antes de tocar nada, en modo "preservar y elevar": la identidad no cambia.

**Defectos corregidos**

- **La pila de proyectos se transparentaba.** La tarjeta que quedaba abajo bajaba su opacidad, y si la de arriba también estaba bajando se leía un texto a través del otro. Ahora las tarjetas son siempre opacas y un velo del color de la página las oscurece (`--dim`).
- **La portada de CrowdWisdom se cortaba** en la página del caso y la cifra tachada no se leía. Todo el dibujo depende ahora de una sola unidad que sigue el lado más corto del marco, y el tachado es una barra diagonal que deja ver los dígitos.
- **El LCD de la puerta de contacto se veía espejado** al abrirse. La puerta mantiene su propio espacio 3D y la pantalla se oculta cuando muestra el dorso.
- **Las cifras en matriz de puntos** usan puntos más gruesos en tamaños chicos.
- **Aire entre secciones:** el máximo bajó de 12 a 10 rem y el cierre del capítulo de LockIT! ya no deja media pantalla vacía.
- **El pie decía "hecho a mano".** Ahora dice con qué está hecho, sin esa afirmación.

**Mejoras**

- **Hero:** el retrato ocupa más lugar, la placa pasó a ser un LCD de dos líneas como el del locker real, y la prueba de Huawei va sobre una línea fina en vez de dentro de una tarjeta.
- **Herramientas:** de pestañas a ficha técnica completa (ver sección 4), con las tecnologías que sumó el CV general y un grupo nuevo de automatización e integración.
- **Proyectos:** se sumaron Faro, carpincho y flota-ops al índice, con capturas reales de Faro y de flota-ops tomadas de sus repositorios.
- **Una página HTML por dirección.** La build escribe `/es/`, `/work/<slug>` y `/es/work/<slug>` con su título, descripción, idioma y, cuando hay dominio, su canonical y hreflang. Un enlace compartido muestra el proyecto correcto y no la portada.
- **Actividad de GitHub:** no cuenta el repo del perfil (un robot lo actualiza a diario) y guarda la respuesta media hora.

**Se evaluó y no se hizo**

- Cambiar la tipografía, el acento o el orden de las secciones: funcionan y son reconocibles.
- Agregar más animación al hero: la única pieza con movimiento fuerte sigue siendo el locker.

## 11. Rediseño del 8 de noviembre de 2026

Pedido de Max: el locker no va en el hero, va en una sección que hable solo del proyecto final, y la información personal estaba demasiado abajo.

- **Orden nuevo:** hero personal, Sobre mí, proyecto final, proyectos, trayectoria, herramientas, contacto. Un reclutador ve primero quién es y una prueba concreta, después su proyecto más fuerte y recién ahí el resto.
- **El hero dejó de depender del 3D.** La pintura más grande es su nombre y su foto, con una animación de entrada que solo usa `transform` para no demorar el LCP. three.js ya no compite con la primera pantalla.
- **La puerta naranja del retrato** reutiliza el color y la forma del locker: el hilo visual entre "quién soy" y "lo que construí" sin repetir el modelo.
- **LockIT! salió de la pila de proyectos** para no contarlo dos veces. La paleta de comandos y la página del caso lo siguen teniendo.
- **La imagen para redes** (`public/og.jpg`) ahora muestra el retrato sobre la puerta, igual que el hero.
- **Navegación:** Sobre mí, Proyecto final, Proyectos, Trayectoria, Contacto, en el orden de la página. Entre 900 y 1199 px la búsqueda queda solo como ícono para que entren los cinco enlaces.
