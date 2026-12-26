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

- **Acento único: naranja `#FF8719`.** Nació en las puertas del locker y desde diciembre de 2026 es también el color del logo MHC (sección 16). El violeta del locker vive solo dentro del objeto 3D.
- **Un material, no un segundo acento: el azul del LCD `#2F66B3`.** Se usa solo en las pantallas (la del retrato del hero y la de la puerta de contacto), con el mismo bisel oscuro que la pantalla real. Nunca en botones ni en texto.
- **Dos temas** (claro "concreto" `#E9EBEE`, oscuro "turno de noche" `#0C0D11`). Sigue la preferencia del sistema y se puede cambiar con una transición circular.
- **Tipografía:** Bricolage Grotesque (variable en peso, ancho y tamaño óptico) para todo, y **Doto** (matriz de puntos) solo para cifras y para la pantalla LCD. Evité Inter, Space Grotesk y las serif de moda.
- **Forma:** botones y chips en píldora, tarjetas con radio 20 px, campos con 10 px. Un solo sistema.
- **Sin mayúsculas sostenidas, sin guiones largos, sin numeración decorativa.**

## 4. Estructura y familias de layout

1. **Hero personal**: rol, nombre grande, una frase, dos acciones y una sola prueba dura (2.º puesto en la final mundial de Huawei, enlazada a la trayectoria). A la derecha, el retrato parado sobre una puerta naranja de locker con su manija, y una etiqueta tipo placa de equipo con la ciudad y la hora local en vivo. Después del retrato pasan tres fotos de eventos (sección 22). En el celular la cara va primero. Sin WebGL.
2. **Sobre mí**: segunda sección, para que la información personal quede arriba. Un párrafo grande, dos columnas de texto y una ficha de cuatro datos: dónde vive, qué estudia, idiomas y qué busca.
3. **Proyecto final, LockIT!**: capítulo propio. Abre con qué es, su parte, el equipo y el paper, un enlace al caso y otro para saltar la historia. Después, escenario fijo con el locker 3D y los 6 pasos de un toque a una puerta abierta. "LockIT!" gigante va detrás del locker.
4. **Proyectos**: pila pegajosa de 3 casos + índice filtrable de 11 proyectos con vista previa al pasar el mouse. LockIT! no se repite acá.
5. **Trayectoria**: cuatro carpetas con solapa que se apilan, una por premio, con una pila de fotos adentro (sección 22). Debajo, tres celdas: el 1.º puesto en Argentina y Latinoamérica (la más fuerte), la beca de investigación y la certificación.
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
- Sumar capturas reales de CrowdWisdom si existen: su portada es tipográfica porque no hay imágenes en el repo.

## 28. El scroll en celulares (26 de diciembre de 2026)

Max avisó que en celulares a veces se trababa el scroll, sobre todo en los proyectos destacados. Eran cuatro causas distintas.

- **La página saltaba cuando aparecía la barra de direcciones.** La portada y los pasos del locker medían en `dvh`, que cambia con esa barra. Son ocho alturas seguidas: 80 px de barra corrían 572 px todo lo que está debajo. Ahora miden en `svh`, que no cambia. **Regla:** `dvh` solo en capas que no empujan a nada (el escenario fijo, que devuelve su propia altura, y la paleta).
- **El dedo esperaba a la página.** Lenis escucha cada toque con permiso para cancelarlo, y con la página ocupada no se movía nada. En pantallas táctiles ya no escucha toques: solo hace los saltos del menú, que se cortan al apoyar el dedo.
- **El locker 3D se cargaba para quien pasaba de largo.** Ir a Proyectos desde el menú congelaba el celular más de un segundo al llegar. Ahora hay que quedarse cerca del capítulo casi un segundo, y no cuenta si solo asoma el final arriba.
- **Tres lugares se quedaban con el dedo:** los stickers, la lista de Eike y la terminal de carpincho. Un sticker se mueve de costado; hacia arriba y abajo se mueve la página.

En computadora no cambia ninguna medida.

## 27. Michicho y Edén (26 de diciembre de 2026)

Max pidió sumar sus proyectos nuevos a los destacados, con todo lo que tienen los otros. Son Michicho, que ayuda a animales rescatados, y Edén, para centros de evacuados.

- **La grilla.** Pasa a trece tarjetas en seis filas y sigue sin huecos. No salió ninguna. Michicho es ancha, porque la perra necesita camino; Edén ocupa dos filas de alto, como el celular donde se usa. El orden de lectura y el del teclado coinciden en los tres anchos.
- **Los dibujos.** Son los de cada app, hechos de nuevo en SVG con sus colores: la perra y su casita, la isla con carpas y la canoa (`src/components/art/`). La tarjeta, la pieza y el video hablan de lo mismo.
- **Las vistas previas.** En Michicho la veterinaria sella dos aportes y la perra camina recién después de cada sello, hasta que se enciende su casita. En Edén es de noche: llega una canoa, las carpas se prenden de a una y sube la cantidad de personas.
- **Las piezas.** Repiten las reglas del código de cada una, con sus tests (`vetbill.ts`, `shelter.ts`):
  - Michicho: transferir y después contestar como la veterinaria. Un aporte sin confirmar no baja la deuda ni mueve a la perra, y no se puede ofrecer más de lo que falta.
  - Edén: hacer entrar familias, cortar la señal y hacer entrar a una más. Cuando vuelve, dos celulares dieron la misma carpa: la segunda familia queda registrada sin plaza y hay que buscarle otra. Al lado, la comida, el agua y los pañales del día.
- **Los videos.** Se grabaron en el modo de prueba de cada app, con datos inventados. En Edén el corte de señal es a propósito y el cielo se fijó de noche; la nota de abajo lo dice. El de Michicho es casi cuadrado, como el lugar de su tarjeta, para que se vean los montos.
- **La voz.** Se cuentan desde su documentación, sin primera persona, como Eike o Faro.
- **Sin enlace al código.** Los dos repositorios son privados: un enlace terminaría en un error. Si pasan a ser públicos, se suma en `links` y se saca la excepción de `tests/content.test.ts`.
- **Herramientas.** Se suman Drizzle, Leaflet y PowerSync.
- **Qué no se afirma.** Michicho no está publicada ni la usó un refugio, y a Edén le falta un centro piloto. Las dos cosas están dichas en sus páginas.

## 26. El botón de LockIT! (25 de diciembre de 2026)

Max pidió un botón que resalte más para ver la sección de LockIT!: sentía que siempre estaba escondido. Tenía razón. LockIT! no está en la grilla de proyectos, así que se llega a su página solo desde su capítulo, y ahí el botón era chico y de contorno, y no volvía a aparecer hasta después de los seis pasos.

- **Naranja de entrada.** Es el único enlace de la portada que nace naranja (`btn--accent`), el color de las puertas que tiene al lado. Los demás siguen siendo negros o de contorno, y por eso este se ve.
- **Siempre a mano.** En la computadora ocupa el lugar del cartel "Tocá una puerta" cuando empiezan los pasos, y acompaña hasta el final del capítulo. Hay uno solo a la vista en cada momento.
- **En el celular** las tarjetas ocupan todo, así que está al principio y al final, a lo ancho.
- **El nombre gigante cede un poco.** El botón es más alto que el anterior, así que "LockIT!" se achica apenas en pantallas bajas para que no queden pegados.

## 25. Cada idioma en su página, y el lector QR del locker (25 de diciembre de 2026)

Max avisó que en inglés quedaban cosas en español y al revés, y que el lector QR del locker 3D se veía roto.

- **Los títulos.** La animación por líneas guarda el texto con el que empezó y lo repone al terminar, después de que la página ya escribió el nuevo. Al cambiar de idioma, los títulos de cada sección volvían al anterior. Ahora un texto nuevo estrena su propio elemento (`Reveal.tsx`).
- **Los mensajes de las piezas.** DeployFlow y Faro guardaban la frase ya escrita; ahora guardan qué pasó y la frase se arma en el idioma de la página. Regla: en el estado de una pieza van datos, nunca frases.
- **Los nombres de los proyectos.** Siete nombres eran descripciones en inglés y se mostraban igual en español ("Bottling line control"). Ahora tienen los dos idiomas, con las palabras del CV en español. Los nombres propios quedan iguales, y el código obliga a decir cuál es cuál: `name()` o `l()`.
- **Los dibujos.** El árbol del C4.5 y el validador de DeployFlow también se traducen (y las palabras del árbol ya no quedan sobre las líneas), y las cifras de la tapa de CrowdWisdom llevan coma decimal en español.
- **La dirección sin idioma.** Quien eligió español y vuelve a la dirección principal entra en español. Antes solo se miraba el idioma del navegador, y solo la primera vez.
- **El lector QR.** El frente de su placa estaba justo en el plano de la pared, y dos superficies en el mismo plano parpadean porque no se sabe cuál va adelante. Ahora sobresale dos milímetros, como la pantalla y el teclado (`panel.ts`), y una prueba mide el modelo para que no vuelva a pasar.
- **Qué no se traduce.** Las capturas y los videos de las aplicaciones reales, los nombres de tecnologías y las columnas de la base de Climax.

## 24. Once destacados, y dos animaciones que se mudan a su página (24 de diciembre de 2026)

Max pidió sacar de los destacados a La Fabiana y a CrowdWisdom, y poner las animaciones de sus tarjetas en sus propias secciones.

- **Dónde quedan.** Los dos siguen en el índice de abajo, con su página completa.
- **La grilla.** Pasa a once tarjetas en cinco filas, sin huecos. SUSI arriba a la izquierda y DeployFlow abajo a la derecha hacen de contrapeso; ChePrecio sube a la primera pantalla y VoltCare pasa a ser simple.
- **Las animaciones.** Van en grande al lado del título de su página, en el lugar que estaba vacío en la computadora; en el celular van debajo de los botones. Se hacen al entrar, se repiten al pasar el mouse y cada 14 segundos mientras están a la vista, la misma pausa que en las tarjetas. Con movimiento reducido quedan quietas en su último cuadro.
- **Sin recuadro.** Son números grandes, así que se apoyan en la página como el título, sin tarjeta alrededor.
- **La línea de La Fabiana ahora es real.** Era un boceto; en su propia página, al lado del dashboard, se podía leer como un dato. Ahora es el costo administrativo de cada mes de 2023 y 2024, del repositorio del dashboard, y lo dice debajo.
- **La regla.** Un proyecto con animación que no está en la grilla la muestra en su página (`CaseMini.tsx`). Si vuelve a los destacados, la animación vuelve a su tarjeta sola.

## 23. Eike, Cuentas claras y el ChePrecio nuevo (24 de diciembre de 2026)

Max pidió sumar sus proyectos nuevos para que se vean como los otros, y actualizar los que cambiaron con sus videos y animaciones.

- **Qué cambió.** Se revisaron todos los repositorios públicos. Entran Eike y Cuentas claras (`analizador-servicios`). ChePrecio se rehízo entero, así que su ficha se escribió de nuevo: ya no lee etiquetas con una foto, compara precios y calcula cuánto cuesta cada cosa por año, por kilo o por litro. Los demás no tenían cambios.
- **La grilla.** Pasa a trece tarjetas y sigue sin huecos. Eike es ancha, porque su pantalla lo es; ChePrecio ocupa dos filas de alto, como un celular, y su video se ve casi entero; Cuentas claras es simple. El orden de lectura y el del teclado coinciden en los tres anchos.
- **Cada tarjeta con su color.** Son los de cada proyecto: el violeta y el papel de turno de Eike, el celeste y la etiqueta amarilla de ChePrecio, el verde de Cuentas claras. El naranja sigue siendo el único acento de la página.
- **Las vistas previas.** Eike imprime un número que avanza aunque se corte internet. ChePrecio divide el precio por los años y lo ubica entre barato y caro, con la cuenta real del lavarropas de su video. Cuentas claras cierra las deudas de su demo en los meses que da su plan (una prueba lo controla).
- **Las piezas.** Repiten las reglas del código de cada uno, con sus tests:
  - Eike: anotar gente, cortar internet y seguir. La lista reparte sus propios números y la página pública se entera cuando vuelve la conexión.
  - Cuentas claras: cuánto pagar por mes y cuál deuda va primero. Los resultados son los mismos que da la app, al peso.
  - ChePrecio: mover el precio y la duración de dos productos y ver cuál conviene, con los límites de la app.
- **Los videos.** ChePrecio se grabó con precios reales de ese día; Eike en su modo prueba, con el corte de internet hecho a propósito; Cuentas claras en su modo demo. Nunca se abrieron los documentos ni la base personal de Max.
- **La voz.** Eike y Cuentas claras se cuentan desde su README, sin primera persona, como Faro y carpincho.
- **Herramientas.** Se suman HTMX, SQLite y MCP.
- **Dos arreglos de paso.** En computadoras lentas el navegador avisa varias cosas juntas ("no se ve", "ahora sí") y el código leía solo la primera: un video podía quedar quieto para siempre, o las fotos y el locker 3D sin aparecer. Ahora vale el último aviso (`src/lib/seen.ts`, con su prueba). Y con movimiento reducido los títulos ya no esperan ocultos.
- **Qué no se afirma.** ChePrecio no está alojada y a Eike le falta la prueba en un consultorio. Las dos cosas están dichas en sus páginas.

## 22. Fotos y videos de los eventos (20 de diciembre de 2026)

Max pasó fotos y videos de la final de Huawei, INARIA, CoNaIISI y el Innovation Rally, y su foto nueva de LinkedIn para usar como principal. Pidió elegir con libertad la forma de mostrarlos, con prioridad en el diseño, el dinamismo y la fluidez.

- **El hero abre siempre con el retrato.** Se queda 6,5 segundos y después suben por delante de la puerta tres fotos: la medalla, el trofeo de INARIA y Shenzhen, 4,8 segundos cada una. La pantallita LCD, que muestra ciudad y hora, se reescribe y dice qué es cada foto. Así la explicación usa una pieza que ya estaba y no hace falta un texto encima de la imagen.
- **Cuándo no rota.** Con movimiento reducido o ahorro de datos queda el retrato, y el botón permite verlas igual. Fuera de pantalla se detiene, y al volver empieza otra vez por el retrato. Las fotos se piden recién cuando la página terminó de cargar.
- **La trayectoria es un archivo de carpetas.** Cada premio tiene su solapa, y al bajar una carpeta tapa a la anterior dejando la solapa a la vista. Tocar una solapa lleva a esa carpeta. En pantallas de menos de 900 px de ancho o 600 de alto van una debajo de la otra.
- **Las fotos son copias en papel.** Están apiladas y se tiran con el mouse o el dedo, con un toque o con el botón "Otra foto"; la de arriba va al fondo. Debajo, una línea dice qué es. El movimiento responde a la mano: nada pasa solo, salvo el video.
- **El video.** 6,7 segundos de la entrega de medallas, sin sonido, recortados del original a la parte en que el equipo levanta la bandera. Pesa 543 KB, tiene pausa y espera cuando no está arriba de la pila.
- **SUSI.** Su página suma la foto del premio y la de la charla.
- **Qué se retocó.** Recortes, el fondo del retrato, y la selfie, que estaba espejada. Nadie fue modificado. Se borronearon los códigos QR de las credenciales y el nombre que aparecía en una videollamada. Los archivos publicados no llevan ubicación ni otros datos de la cámara.
- **De quiénes son las caras.** Los textos no nombran a las otras personas. Los originales quedan fuera del repositorio (`assets-src/photos/` está ignorada).
- **Para sumar una foto.** Va a `assets-src/photos/`, con su recorte en `scripts/optimize-assets.mjs`; su texto alternativo y su línea, en `src/content/awards.ts` o `src/content/heroPhotos.ts`. Una prueba controla que exista, que tenga texto en los dos idiomas y que lo de la pantallita entre en 22 caracteres.

## 21. Escala en notebooks (20 de diciembre de 2026)

Max notó que la página recién se veía bien con el navegador al 90%. Su pantalla es Full HD con Windows al 125%, o sea una ventana de 1536 px: el diseño estaba dibujado para una de unos 1700 px y ahí todo quedaba un paso más grande.

- **Se escala entera desde un solo lugar.** El tamaño base (`html` en `base.css`) va del 90% al 100% según el ancho: 14,4 px hasta 1536 px, 16 px desde 1707 px. Como todo está en `rem`, textos, espacios y cajas bajan juntos.
- **Las medidas que estaban en píxeles pasaron a `rem`** (botones, ancho máximo, barra, radios de tarjeta). Bordes, sombras y puntos siguen en píxeles.
- **Porcentajes en los dos extremos**, así se respeta el tamaño de letra que cada uno eligió en su navegador. El texto para leer no baja de 12 px.
- **Celulares y tablets quedan igual:** solo aplica desde 900 px y con mouse o touchpad.
- De paso, la barra entra bien a 900 y 1280 px, donde antes sobresalía o partía "Ctrl K" en dos.
- **Los enlaces del menú paran donde corresponde.** Lenis ya descuenta `scroll-padding`, y el código lo descontaba otra vez: cada sección quedaba unos 145 px más abajo. El capítulo de LockIT! ahora queda entero en pantalla.
- **Contacto va un paso más chico que el resto** (pedido de Max): título, ardilla, textos, campos y columnas bajan juntos cerca de un 20%. Al entrar desde el menú ya se ven los primeros campos. En celulares no cambia: las letras están en el mínimo cómodo para leer y los campos necesitan 16 px para que iOS no haga zoom.
- **Saltar desde una página de proyecto llega a destino.** El scroll suave guardaba la altura de la página anterior y frenaba ahí; ahora mide la nueva antes de moverse.
- **El menú del celular volvió a funcionar.** Frena el scroll mientras está abierto, y el salto a la sección se pedía antes de soltarlo: el menú quedaba abierto y la página no se movía.
- **El "LockIT!" gigante se achica en ventanas bajas** hasta entrar debajo del texto. Antes tapaba los botones "Leer el caso" y "Saltar a más proyectos".

## 20. La ardilla de LockIT! en Contacto (20 de diciembre de 2026)

Pedido de Max: un personaje como el que se asoma entre las secciones de zuppo.webflow.io, pero con la cara de la ardilla de LockIT! vista de frente.

- **De dónde sale.** Son los trazos y los colores del manual de marca, en sus proporciones (el manual marca como mal uso deformarla) y sin agregados. De Zuppo se tomó la idea, no el dibujo.
- **Lo que se sacó.** La primera versión tenía brazos, pupilas y parpadeo, como el personaje de Zuppo. No convenció: Max pidió el estilo original y que los ojos solo se movieran.
- **Dónde va.** Detrás del formulario, a la derecha de "Abierto a trabajo remoto.". Ese lado estaba vacío, así que en pantallas de 900 px o más la página no se alarga. En pantallas más angostas tiene su propio lugar entre el texto y el formulario.
- **Para qué está.** Acompaña al formulario. Se asoma cuando se abre la puerta y mira hacia el formulario hasta que hay un puntero que seguir: gira la cara, y los ojos un poco más que el resto. Cuando alguien entra en un campo, mira ese campo. Si el mensaje sale, da unos saltitos.
- **Al enviar.** La página sube hasta donde se ven juntos la ardilla y el agradecimiento. Si no entran los dos, gana el agradecimiento (`thanksScroll` en `src/lib/gaze.ts`).
- **Accesibilidad.** Es decoración: está oculta para los lectores de pantalla, no recibe clics y lo que festeja ya lo dice el cartel. Con movimiento reducido aparece quieta, sin saltar ni seguir el puntero. No se imprime.
- **Peso.** Se descarga recién cuando se abre la puerta (unos 3 KB gzip). Si no llega, el formulario funciona igual. El puntero solo se escucha mientras la ardilla está a la vista.

## 19. Videos de los proyectos (20 de diciembre de 2026)

Segunda etapa de lo tomado de codybrowndesign.com: un clip corto y sin sonido del proyecto real, en su tarjeta y en su página. Empezó por La Fabiana como piloto; después se sumaron VoltCare, Faro, carpincho, SUSI, Climax, Subastas, LockIT!, DataLeak y DeployFlow.

- **Cuándo se ve.** Con mouse o teclado, al entrar en la tarjeta, y da vueltas mientras siga ahí. En el celular se reproduce una vez en la tarjeta que cruza el medio de la pantalla. La vista previa animada sigue siendo el estado de reposo.
- **La vista previa se repite.** Max no quería que los videos se comieran la animación de cada cuadrito. Las tarjetas a la vista se turnan para volver a hacerla: cada una descansa al menos 14 segundos, entre el arranque de dos pasan al menos 5 y nunca se mueven dos a la vez. Mientras hay un video abierto las demás esperan, y al cerrarse esa tarjeta repite la suya. Con movimiento reducido no se repite nada. La regla está en `src/lib/turns.ts`, con sus tests.
- **En la página de cada proyecto.** El bloque "Verlo en marcha" (`ClipPlayer.tsx`) lo reproduce mientras está a la vista y tiene un botón de pausa, porque dura más de cinco segundos. Debajo dice qué se ve y qué es inventado o simulado (`src/content/clips.ts`).
- **En el capítulo de LockIT!.** El paso App muestra la app real en un teléfono, entre el texto y el locker. En el celular ese paso va sin las etiquetas de tecnologías, para no tapar el locker.
- **Dónde va.** Se abre sobre la vista previa y llega a los bordes de la tarjeta. El texto nunca queda tapado.
- **Cuándo no.** Con movimiento reducido o ahorro de datos no hay video en las tarjetas, y en las páginas queda su último cuadro con un botón para verlo. Nada se descarga hasta que alguien se queda en la tarjeta, y la vista previa no se va hasta que el video está corriendo.
- **Cómo se graba.** `npm run clips` abre el proyecto real y lo filma cuadro por cuadro con un reloj falso, así sale fluido en cualquier máquina. Solo se muestra lo que el proyecto hace de verdad. Para sumar otro hace falta un guion en `scripts/clips.mjs`, donde dice qué tiene que estar corriendo, y su nota en `src/content/clips.ts`; la tarjeta lo encuentra por el nombre del archivo. VoltCare es un reporte de Power BI, así que sale de una grabación de pantalla de Max (`film`, en la carpeta `FILMS`).
- **Qué es inventado.** Los clientes de Climax, el paquete de LockIT! y quienes pujan en Subastas. En LockIT! también se simula la respuesta del locker, porque la placa no estaba conectada. Nunca se graba con datos de clientes reales.
- **Qué se repite o se simula.** En DataLeak la página, el modelo de demanda y sus datos son los reales; los planes del asistente son los que dio el modelo en la evaluación del proyecto (A02 y A07), servidos por un programa local para no gastar el cupo de nadie. Corre sobre una copia, sin los chats guardados. DeployFlow se graba en el modo simulado de su propio panel, pensado para una máquina sin Docker. Las dos cosas están dichas debajo de cada video.
- **El que falta.** CrowdWisdom: su página necesita archivos de datos que no están en el repositorio.
- **Peso.** Hasta 700 KB por clip, con una prueba que lo controla. Van de 75 KB (carpincho) a 635 KB (ChePrecio).

## 18. Formulario de contacto (19 de diciembre de 2026)

- **Por qué.** Contacto solo tenía un link `mailto:`, que no sirve a quien no usa un programa de correo. Ahora se puede escribir desde la página y el mensaje llega al email de Max.
- **Dónde vive.** Adentro del locker de Contacto. La puerta se abre al llegar; al enviar se cierra y la pantalla dice `MENSAJE ENVIADO`. El movimiento confirma la acción, no decora. El email y el botón para copiarlo siguen a la vista.
- **Cuando falla.** No se borra nada de lo escrito y aparece un link que abre el correo con el mensaje ya armado. Solo se da por enviado si la función lo confirma.
- **Cómo se manda.** `api/contact.ts`, una función de Vercel, valida otra vez con las reglas de `src/lib/contact.ts` y usa Resend. Texto plano, sin guardar nada, y los registros no llevan datos de quien escribe.
- **Accesibilidad.** Etiqueta arriba, error abajo y unido al campo, foco en el primer error. Con la puerta cerrada el formulario queda `inert` y el foco pasa a la confirmación. Los bordes de los campos y el texto de los errores tienen su propio tono para llegar al contraste en el fondo hundido.
- **Referencias.** codybrowndesign.com, por el formulario con campo trampa y email de respaldo.
- **Proceso.** Diseño en `docs/superpowers/specs/2026-12-19-contact-form-design.md`.

## 17. Stickers con historia (14 de diciembre de 2026)

- **Por qué.** El muro de stickers solo se arrastraba y no le contaba nada a nadie. Además estaba oculto para lectores de pantalla.
- **Qué hace ahora.** Arrastrar sigue igual. Un toque (o Enter con el teclado) abre una tarjetita con el dato detrás de cada sticker; los tres íconos también tienen el suyo. Se cierra con Escape, tocando afuera o arrastrando. Cada dato sale de textos que ya estaban en el sitio (Sobre mí, la trayectoria y LockIT!).
- **Dale Boca.** No tiene tarjeta: tira cohetes que explotan y confeti sobre toda la página, y prende el huevo de Pascua de Boca. Los dos colores son los exactos de la bandera que pasó Max, azul `#0000ff` y dorado `#ffc000`: cada papelito es una banderita, el aviso y la puerta detrás de la foto llevan las tres franjas, y todo lo que era naranja pasa a azul con dorado encima. Sobre fondos oscuros ese azul no se lee (2,2:1), así que ahí las palabras y las marcas chicas van en dorado. Es un canvas que se borra solo al terminar. Con movimiento reducido no hay animación, solo el aviso y los colores.
- **Accesibilidad.** Cada sticker es un botón con `aria-expanded`, y la tarjeta es una región `status` que se lee al abrirse.

## 16. Logo nuevo: la estrella MHC (14 de diciembre de 2026)

- **Por qué cambia.** El logo era la puerta del locker y Max no quiere que todo lo que lo representa quede encasillado en LockIT!. El nuevo lo representa a él.
- **Qué es.** Una estrella naranja (por Boca) con rayas de mecha en las puntas (el taladro de Gurren Lagann), una telaraña chica detrás del centro (Spider-Man) y la ligadura MHC calada: la M y la H comparten un palo, la H y la C otro, y la C se cierra en punta de mecha. Son guiños genéricos; no copia ningún logo de esas marcas.
- **Dos versiones.** La completa va en la barra. El favicon es la estrella con las rayas, sin letras ni telaraña, porque tres letras no se leen en 16 px.
- **Una sola fuente.** `src/lib/logo.ts` arma el SVG; `Logo.tsx` lo pone en la barra y un plugin de `vite.config.ts` sirve y emite `/favicon.svg` desde la misma función. Los colores son del logo y no cambian con el tema.
- **Proceso.** Diseño en `docs/superpowers/specs/2026-12-14-logo-design.md`, después de cinco rondas de variantes.

## 15. DeployFlow, el lab 2 de DevOps (14 de diciembre de 2026)

- **Por qué entra.** Max pidió sumarlo y contar el trabajo del equipo entero, no solo su parte. La ficha sale del README, el `PLAN.md`, el `AGENTS.md` y los commits de `lab2` en `DevOps_Practica`. La tarjeta de subastas sigue siendo el lab 1, el de Traefik.
- **Cómo se cuenta.** Los cuatro primeros puntos describen el sistema completo: la mensajería, los reintentos, la observabilidad y la demo. El último dice qué parte hizo cada uno sin nombrar a los compañeros: Max escribió el contrato, la API, el validador y la mensajería; el equipo hizo las trazas, las métricas y la plataforma con el dashboard.
- **La grilla.** Pasa a once tarjetas. DeployFlow ocupa un bloque de dos por dos abajo a la izquierda, en espejo con SUSI arriba, y La Fabiana y VoltCare quedan a su derecha.
- **La pieza.** Repite en el navegador las reglas del contrato: el validador (nombre del proyecto, etapas en orden, de 1 a 30 segundos, fallo en una etapa propia), la respuesta 202 antes del trabajo, la cola por orden de llegada y de uno a tres workers. La lógica vive en `src/pieces/logic/deployflow.ts` con sus tests.

## 14. Detalles tomados de las referencias (13 de diciembre de 2026)

Pedido de Max: sumar muchos más elementos estéticos de su landing de LockIT! y de los sitios que eligió, algo de cada uno. Los efectos viven en `src/components/fx/` y su lógica pura en `src/lib/fx.ts`, con tests.

**Qué tomé de cada sitio**

- **Landing de LockIT! (localhost:8081):** la marquesina que acelera con el scroll, cambia de sentido al subir y se inclina con la velocidad; el muro de stickers que se arrastran; el sello de texto que gira; los links del nav que se "decodifican" al pasar el mouse.
- **ai-robots.apps.mdxpreview.xyz:** no se pudo abrir. El dominio no resuelve (ni el subdominio, ni el dominio raíz, ni www), así que no hay nada tomado de ahí.
- **Apocalypse Coffee:** un manifiesto que se enciende palabra por palabra mientras se lee, con resaltador naranja, tachado y subrayado de marcador.
- **BLUNT:** ese mismo bloque entra y sale con un desvanecido en los bordes y un parallax leve.
- **IGIN:** la banda de la marquesina, inclinada y con los bordes curvos.
- **Oxvo (plantilla studio max commerce 3D):** la palabra gigante y hueca detrás del producto que cambia con cada capítulo. Ahora el nombre de cada paso aparece detrás del locker.
- **Awwwards:** al scrollear, el nav se condensa en una píldora flotante.
- **Webby (ganadores de sitios web):** en el índice de proyectos, una píldora se desliza hasta el filtro activo.
- **CSS Design Awards:** el sello circular que gira (más rápido cuando se scrollea) y la luz que sigue al puntero en las tarjetas destacadas.
- **Web Design Awards:** la fila de cifras grandes. En la carpeta de Huawei, 179 equipos, 48 países y más de 210.000 participantes cuentan hacia arriba la primera vez que se ven.
- **A' Design Award:** la etiqueta vertical tipo afiche en la celda del premio. Se sacó el 20 de diciembre de 2026, cuando los premios pasaron a ser carpetas.
- **Orpetron:** los anillos de puntaje, convertidos en un botón para volver arriba que muestra cuánto se leyó de la página. Se esconde al llegar al pie, donde ya hay otro.
- **Expo App Awards 2026:** la medalla que se inclina hacia el puntero (tarjetas destacadas). La marca "COCITO" gigante al pie se sacó el 14 de diciembre de 2026: hacía que el pie ocupara casi una pantalla.
- **Extras:** el nombre del hero pierde peso y se ensancha cerca del puntero (la tipografía cinética de las galerías de premios), la barra de scroll es naranja y la consola saluda con el link al código.

**Reglas que se mantuvieron**

- Una sola marquesina en toda la página.
- Con movimiento reducido todo queda quieto, y el texto está siempre completo en el DOM: los efectos pintan encima o lo acompañan con `aria-hidden`.
- Ningún listener de scroll en `window`: ScrollTrigger, IntersectionObserver y el ticker de GSAP.
- Ningún dato nuevo: las cifras del premio y los stickers salen del texto que ya estaba en Sobre mí y en la trayectoria.
- La primera carga sumó unos 4 KB gzip de JS. El muro de stickers, con sus tres íconos, se carga aparte.

**Se evaluó y no se hizo**

- El preloader con contador "100%" de la landing: demora la primera pintura.
- Un cursor propio: empeora la accesibilidad y no aporta.
- La línea roja de IGIN que cruza la página dibujándose con el scroll: competía con el capítulo de LockIT!, que ya es la pieza con scroll fuerte.

## 13. Proyectos destacados con piezas interactivas (13 de diciembre de 2026)

Pedido de Max: que los proyectos tengan más información y "cosas especiales", y que el capítulo de LockIT! crezca, tomando ideas de su landing de LockIT! y de los sitios que eligió (puntos "+" sobre el producto, pestañas que se llenan, notificaciones al scrollear, slider antes/después). Diseño completo en `docs/superpowers/specs/2026-12-13-featured-projects-design.md`.

**Qué cambió**

- **De la pila de tarjetas a una grilla.** La lista apilada que se fijaba al scrollear se reemplazó por diez proyectos destacados (once desde el 14 de diciembre, con DeployFlow) en una grilla asimétrica. Cada tarjeta tiene una vista previa animada del proyecto, que queda quieta en su último cuadro con movimiento reducido.
- **Una pieza interactiva por caso.** La pieza reemplaza la portada del caso y se carga en su propio archivo, así la home no descarga ninguna:
  - Faro: un monitor que abre un incidente al tercer chequeo fallido y lo cierra con dos buenos, con las reglas reales del repo.
  - carpincho: una consola que responde como `redis-cli`, con errores exactos y claves que vencen de verdad.
  - Subastas: una puja que arranca un reloj de 20 segundos y cierra sola, y el pipeline de CI que corre al hacer push.
  - SUSI: subir una práctica de nivel falla hasta que hay evidencia y la valida otra persona.
  - CrowdWisdom: mismo día contra día siguiente, para ver cómo cae la correlación.
  - DataLeak: las capas Bronze, Silver y Gold y tres preguntas reales al asistente, incluida una en la que se abstiene.
  - Climax: registrar un servicio calcula la próxima visita y la suma a la lista de servicios a contactar.
  - ChePrecio: escanear una etiqueta de ejemplo y compararla con la media del mercado. (Reemplazada el 24 de diciembre: ver sección 23.)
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
