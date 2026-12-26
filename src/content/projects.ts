import { l, name } from './types'
import type { Project } from './types'
import { PROJECT_SLUGS, type ProjectSlug } from './slugs'

/**
 * Every claim below comes from the CV, the project READMEs or the code itself.
 * Where the CV credits a teammate ("with a teammate", "with a team") the copy says "we"
 * or uses a neutral subject, so it never claims more than the CV does.
 * Faro, carpincho, flota-ops, Eike and Cuentas claras are described from their READMEs, in a neutral
 * voice (`neutral: true`).
 */
const GH = 'https://github.com/MaxDCoc'

export const PROJECTS: Record<ProjectSlug, Project> = {
  lockit: {
    slug: 'lockit',
    title: name('LockIT!'),
    featured: false,
    period: l('Jun 2026 - present', 'Jun 2026 - actualidad'),
    kinds: ['embedded', 'mobile', 'web'],
    tagline: l(
      'A smart locker network for last-mile delivery, from the database to the servo that opens the door.',
      'Una red de lockers inteligentes para la última milla, desde la base de datos hasta el servo que abre la puerta.',
    ),
    context: l(
      'Lockers let the courier drop a parcel and the buyer collect it later, so neither has to wait for the other. LockIT! is the platform behind them: the API, the apps and the device itself.',
      'Los lockers permiten que el repartidor deje un paquete y el comprador lo retire después, así ninguno espera al otro. LockIT! es la plataforma detrás: la API, las apps y el dispositivo.',
    ),
    role: l('Backend, mobile app and hardware prototype', 'Backend, app móvil y prototipo de hardware'),
    status: l('In progress. Capstone project at UTN FRRe.', 'En desarrollo. Proyecto final en la UTN FRRe.'),
    team: l('5 people, Scrum, 13 sprints, 75 user stories', '5 personas, Scrum, 13 sprints, 75 historias de usuario'),
    stack: ['NestJS', 'Prisma', 'PostgreSQL', 'React Native', 'Expo', 'TypeScript', 'Docker', 'ESP32', 'C++', 'MQTT'],
    metrics: [
      { value: l('14', '14'), label: l('Prisma models on PostgreSQL', 'modelos de Prisma en PostgreSQL') },
      { value: l('3', '3'), label: l('roles, one mobile codebase', 'roles, un solo código móvil') },
      { value: l('75', '75'), label: l('user stories across 13 sprints', 'historias de usuario en 13 sprints') },
    ],
    highlights: {
      en: [
        'Backend: a REST API in NestJS with a domain-modular architecture and 14 Prisma models on PostgreSQL, JWT authentication and role-based guards for buyers, couriers and merchants.',
        'The shipment lifecycle is a state machine with an event log. Couriers are assigned with concurrency control, and pickup codes are single use with an expiry.',
        'Mobile: a React Native (Expo) client in strict TypeScript with file-based routing and Zustand. Three role-specific experiences run on Android, iOS and web from a single codebase.',
        'Hardware: I designed and built the whole prototype. A 3D-printed locker, an ESP32 programmed in C++, a QR scanner, a matrix keypad, a servo-driven lock and a door sensor, talking to the platform over MQTT with TLS and webhooks.',
        'Team: five people working in Scrum, 13 sprints and 75 user stories.',
      ],
      es: [
        'Backend: API REST en NestJS con arquitectura modular por dominio y 14 modelos de Prisma sobre PostgreSQL, autenticación JWT y guards por rol para compradores, repartidores y comercios.',
        'El ciclo de vida del envío es una máquina de estados con registro de eventos. La asignación de repartidores usa control de concurrencia, y los códigos de retiro son de un solo uso y vencen.',
        'Móvil: cliente React Native (Expo) en TypeScript estricto, con routing basado en archivos y Zustand. Tres experiencias por rol corren en Android, iOS y web desde un único código.',
        'Hardware: diseñé y construí el prototipo completo. Un locker impreso en 3D, un ESP32 programado en C++, un lector de QR, un teclado matricial, una cerradura accionada por servo y un sensor de puerta, que se comunican con la plataforma por MQTT con TLS y webhooks.',
        'Equipo: cinco personas trabajando con Scrum, 13 sprints y 75 historias de usuario.',
      ],
    },
    decision: {
      title: l('Changing the backend without breaking the apps', 'Cambiar el backend sin romper las apps'),
      body: l(
        'We moved the backend from Next.js to NestJS. I did it with another team member and kept the public contract intact: the same routes, the same response envelopes and the same JWT claims, so sessions that were already open stayed valid.',
        'Migramos el backend de Next.js a NestJS. Lo hice junto con otro integrante y mantuvimos intacto el contrato público: las mismas rutas, los mismos envelopes de respuesta y los mismos claims JWT, así las sesiones abiertas siguieron siendo válidas.',
      ),
    },
    links: [],
  },

  crowdwisdom: {
    slug: 'crowdwisdom',
    title: name('CrowdWisdom'),
    featured: false,
    period: l('2026', '2026'),
    kinds: ['data', 'web', 'research'],
    tagline: l(
      'Five containerised services that test whether Reddit conversation predicts stock moves. The signal turned out to measure attention, not prediction.',
      'Cinco servicios en contenedores que prueban si la conversación en Reddit predice los movimientos de las acciones. La señal resultó medir atención, no predicción.',
    ),
    context: l(
      'People discuss stocks on Reddit all day. CrowdWisdom asks whether that conversation says anything about what prices do next, and measures it end to end with a local language model.',
      'La gente habla de acciones en Reddit todo el día. CrowdWisdom pregunta si esa conversación dice algo sobre lo que harán los precios, y lo mide de punta a punta con un modelo de lenguaje local.',
    ),
    role: l('Engineer, built with one teammate', 'Ingeniero, construido junto con un compañero'),
    status: l('Submitted to CoNaIISI 2026', 'Enviado a CoNaIISI 2026'),
    team: l('2 people', '2 personas'),
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'TimescaleDB', 'Docker', 'Ollama', 'scikit-learn', 'pandas'],
    metrics: [
      { value: l('~5,600', '~5.600'), label: l('tickers ingested', 'tickers ingeridos') },
      { value: l('3.4M', '3,4 M'), label: l('market candles', 'velas de mercado') },
      { value: l('~70k', '~70 mil'), label: l('mentions labelled by a local LLM', 'menciones etiquetadas por un LLM local') },
    ],
    highlights: {
      en: [
        'We built five containerised microservices that talk to each other only through Postgres: social and news ingestion, market ingestion, a sentiment engine, a backtester and an API.',
        'Market ingestion covers about 5,600 tickers and 3.4 million candles.',
        'Almost 70,000 stock mentions from 2024 were labelled by a language model running locally through Ollama: a sentiment score, a confidence value, and sarcasm and spam flags, with no dependency on third-party APIs.',
        'The backtester uses a temporal train/test split, an embargo based on the label horizon, and scaling fitted on the training set only. A multinomial logistic regression in scikit-learn estimates the signal weights.',
        'The first result looked excellent and was discarded after verification. The decision below explains why.',
      ],
      es: [
        'Construimos cinco microservicios en contenedores que se comunican solo a través de Postgres: ingesta social y de noticias, ingesta de mercado, un motor de sentimiento, un backtester y una API.',
        'La ingesta de mercado cubre unos 5.600 tickers y 3,4 millones de velas.',
        'Casi 70.000 menciones de acciones de 2024 fueron etiquetadas por un modelo de lenguaje que corre en local con Ollama: puntaje de sentimiento, nivel de confianza y marcas de sarcasmo y spam, sin depender de APIs de terceros.',
        'El backtester usa una partición temporal entre entrenamiento y prueba, un embargo según el horizonte de la etiqueta y escalado ajustado solo con el set de entrenamiento. Una regresión logística multinomial en scikit-learn estima los pesos de la señal.',
        'El primer resultado parecía excelente y se descartó tras verificarlo. La decisión de abajo explica por qué.',
      ],
    },
    decision: {
      title: l('Throwing away a good result', 'Descartar un buen resultado'),
      body: l(
        'The first backtest looked great: a portfolio returning +55.0% for the year against +8.8% for the index. Before trusting it I checked the correlation between conversation and return. It falls from 0.15 on the same day to 0.01 on the next day, and the portfolio carried a beta of 2.25. The signal measures attention, not prediction, so I discarded the result.',
        'El primer backtest se veía muy bien: una cartera con +55,0% en el año contra +8,8% del índice. Antes de confiar en él revisé la correlación entre conversación y retorno. Cae de 0,15 el mismo día a 0,01 al día siguiente, y la cartera tenía un beta de 2,25. La señal mide atención, no predicción, así que descarté el resultado.',
      ),
    },
    links: [],
  },

  climax: {
    slug: 'climax',
    title: name('Climax'),
    featured: true,
    period: l('2026', '2026'),
    kinds: ['web', 'mobile'],
    tagline: l(
      'A mobile-first app for an independent refrigeration technician who ran his business from WhatsApp and memory.',
      'Una app mobile-first para un técnico de refrigeración independiente que manejaba su negocio desde WhatsApp y de memoria.',
    ),
    context: l(
      'Climax is a field-service app: clients, the appliances installed at each one, the history of every service and a reminder of when each appliance needs attention again.',
      'Climax es una app de servicio técnico en campo: clientes, los equipos instalados en cada uno, el historial de cada servicio y un aviso de cuándo cada equipo necesita atención de nuevo.',
    ),
    role: l('Full stack developer', 'Desarrollador full stack'),
    status: l('Live. Login required.', 'En producción. Requiere login.'),
    team: null,
    stack: ['Python', 'FastAPI', 'SQLAlchemy', 'Alembic', 'PostgreSQL', 'Supabase', 'React', 'TypeScript', 'Tailwind CSS', 'PWA', 'GitHub Actions'],
    metrics: [
      { value: l('~5', '~5'), label: l('clients a day, managed over WhatsApp before', 'clientes por día, antes manejados por WhatsApp') },
      { value: l('3', '3'), label: l('appliance types, one polymorphic model', 'tipos de equipo, un modelo polimórfico') },
      { value: l('6', '6'), label: l('pytest suites running in CI', 'suites de pytest corriendo en CI') },
    ],
    highlights: {
      en: [
        'I gathered the requirements from an independent technician who managed around five clients a day over WhatsApp and from memory.',
        'The app is a mobile-first PWA that records clients, appliances and service history.',
        'Appliances use polymorphic inheritance (air conditioners, refrigerators, washing machines) and the schema is versioned with Alembic.',
        'A rule computes the next maintenance date from the service type and surfaces recurring-work opportunities.',
        'Supabase Auth handles login. Six pytest suites run on GitHub Actions.',
      ],
      es: [
        'Relevé los requisitos con un técnico independiente que atendía unos cinco clientes por día por WhatsApp y de memoria.',
        'La app es una PWA mobile-first que registra clientes, equipos e historial de servicios.',
        'Los equipos usan herencia polimórfica (aires acondicionados, heladeras, lavarropas) y el esquema está versionado con Alembic.',
        'Una regla calcula la próxima fecha de mantenimiento según el tipo de servicio y detecta oportunidades de trabajo recurrente.',
        'Supabase Auth maneja el login. Seis suites de pytest corren en GitHub Actions.',
      ],
    },
    decision: {
      title: l('Validating sessions without a shared secret', 'Validar sesiones sin un secreto compartido'),
      body: l(
        'Supabase Auth issues the sessions. The FastAPI backend checks every JWT against Supabase’s public JWKS, so the API never stores a secret that could leak.',
        'Supabase Auth emite las sesiones. El backend en FastAPI verifica cada JWT contra el JWKS público de Supabase, así la API nunca guarda un secreto que pueda filtrarse.',
      ),
    },
    links: [
      { kind: 'live', href: 'https://climax-phi.vercel.app', label: l('Live app (login)', 'App en vivo (login)') },
      { kind: 'code', href: `${GH}/climax`, label: l('Source on GitHub', 'Código en GitHub') },
    ],
  },

  cheprecio: {
    slug: 'cheprecio',
    title: name('ChePrecio'),
    featured: true,
    period: l('2026', '2026'),
    kinds: ['mobile', 'web', 'data'],
    tagline: l(
      'An app to buy better in Argentina: where a product is cheapest today, and which one is really worth it.',
      'Una app para comprar mejor en Argentina: dónde está más barato hoy un producto y cuál te conviene de verdad.',
    ),
    context: l(
      'The same product changes price from one shop to the next, and the one that costs less at the till is not always the one that costs less in the end. ChePrecio answers two questions: where it is cheapest, counting nearby branches, online shops and the card and wallet promos of the day, and which one is worth it, by what each kilo, litre or year of use really costs.',
      'El mismo producto cambia de precio de un comercio a otro, y el que sale menos en la caja no siempre es el que termina costando menos. ChePrecio responde dos preguntas: dónde está más barato, contando las sucursales cercanas, las tiendas online y las promos de tarjetas y billeteras del día, y cuál conviene, según lo que cuesta de verdad cada kilo, cada litro o cada año de uso.',
    ),
    role: l('Full stack developer', 'Desarrollador full stack'),
    status: l(
      'In development. It works from end to end and is not hosted yet.',
      'En desarrollo. Funciona de punta a punta y todavía no está alojada.',
    ),
    team: null,
    stack: ['React Native', 'NestJS', 'PostgreSQL', 'Expo', 'TypeScript', 'TypeORM', 'Supabase', 'Claude API', 'GitHub Actions'],
    metrics: [
      { value: l('21', '21'), label: l('online shops compared', 'tiendas online comparadas') },
      { value: l('90%', '90%'), label: l('of categories guessed right, over 6,698 known products', 'de rubros bien adivinados, sobre 6.698 productos conocidos') },
      { value: l('425', '425'), label: l('automated tests', 'pruebas automáticas') },
    ],
    highlights: {
      en: [
        'Search by name or by barcode. Each product shows its lowest price of the day, what it costs elsewhere and the promos that apply.',
        'What lasts is compared by year of use, with lifespans taken from published studies, and what gets used up by kilo or by litre. The verdict always comes with its sum.',
        'Prices come from SEPA, the official open data, and from 21 online shops. They load every day, almost all of them with GitHub Actions.',
        'The category of a product is guessed from its name, and that guess is measured: 90% right over 6,698 products whose category is known.',
        'Claude can recognise a product from a photo. The app only offers it when the server has a key.',
        'An optional account, alerts when a price drops, a shopping list, light and dark themes, and a first-time tutorial made of four short games.',
      ],
      es: [
        'Buscás por nombre o por código de barras. Cada producto muestra su precio más bajo del día, cuánto sale en otros lugares y las promos que le corresponden.',
        'Lo que dura se compara por año de uso, con vidas útiles sacadas de estudios publicados, y lo que se gasta, por kilo o por litro. El veredicto siempre viene con la cuenta.',
        'Los precios salen de SEPA, los datos abiertos oficiales, y de 21 tiendas online. Se cargan todos los días, casi todos con GitHub Actions.',
        'El rubro de un producto se adivina por su nombre, y esa adivinanza está medida: 90% de aciertos sobre 6.698 productos de rubro conocido.',
        'Claude puede reconocer un producto por una foto. La app solo lo ofrece cuando el servidor tiene una clave.',
        'Cuenta opcional, avisos cuando baja un precio, lista de compras, temas claro y oscuro, y un tutorial de cuatro juegos cortos para la primera vez.',
      ],
    },
    decision: {
      title: l('Cheap and worth it are two different answers', 'Barato y conveniente son dos respuestas distintas'),
      body: l(
        'A washing machine that costs more can be the cheaper one if it lasts longer. So the app answers twice: it compares the price with other shops, and it divides that price by the years it lasts, or by what the package brings, to compare it with what is normal for its kind. That is why it can say that a product is a good choice at a bad price.',
        'Un lavarropas que sale más puede ser el más barato si dura más. Por eso la app responde dos veces: compara el precio con el de otros comercios, y divide ese precio por los años que dura, o por lo que trae el envase, para compararlo con lo normal de su tipo. Por eso puede decir que algo es una buena opción a mal precio.',
      ),
    },
    links: [{ kind: 'code', href: `${GH}/ChePrecio`, label: l('Source on GitHub', 'Código en GitHub') }],
  },

  michicho: {
    slug: 'michicho',
    title: name('Michicho'),
    featured: true,
    neutral: true,
    period: l('Dec 2026', 'Dic 2026'),
    kinds: ['web'],
    tagline: l(
      'Helps rescued animals in Argentina: their vet bill, an adoption, a trip or the way back home.',
      'Ayuda a animales rescatados de Argentina: su deuda en la veterinaria, una adopción, un traslado o la vuelta a casa.',
    ),
    context: l(
      'Whoever rescues an animal often ends up owing the vet, and whoever wants to help cannot tell if the debt is real or if the money arrived. In Michicho the vet confirms both things, and the money goes straight to the vet without passing through the app. The name joins michi and pichicho, two everyday words for a cat and a dog.',
      'Quien rescata a un animal suele quedar debiendo en la veterinaria, y quien quiere ayudar no sabe si la deuda es cierta ni si la plata llegó. En Michicho la veterinaria confirma las dos cosas, y la plata va directo a ella sin pasar por la app. El nombre junta michi y pichicho.',
    ),
    role: l('Personal project, maintainer', 'Proyecto personal, mantenedor'),
    status: l(
      'Works from end to end with made-up data. It is not published yet, and no shelter has used it so far.',
      'Funciona de punta a punta con datos inventados. Todavía no está publicada ni la usó un refugio.',
    ),
    team: null,
    stack: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Drizzle', 'Zod', 'Leaflet', 'Web Push'],
    metrics: [
      { value: l('121', '121'), label: l('automated tests of its rules', 'pruebas automáticas de sus reglas') },
      { value: l('30', '30'), label: l('days to show the receipt of what a rescuer received', 'días para mostrar el ticket de lo que recibió quien rescata') },
      { value: l('49', '49'), label: l('steps in the guided tour of its demo', 'pasos en el recorrido guiado de su demo') },
    ],
    highlights: {
      en: [
        'A debt only counts with the stamp of an approved vet, and a transfer only once whoever received it confirms it.',
        'A rescuer can also receive money, but has to prove who they are and show the receipt of what they spent within 30 days.',
        'Lost and found animals are matched by area, traits and the colours of the photo.',
        'It also covers adoption, transport, foster homes, the health booklet and a QR code for the collar.',
        'In a flood it gathers who needs help and who can give it, and the emergency guides open with no signal.',
        'If there is a key, Claude drafts the animal’s file from a few notes. Without one, the app’s own rules do it.',
      ],
      es: [
        'Una deuda cuenta solo con el sello de una veterinaria aprobada, y un aporte solo cuando lo confirma quien lo recibió.',
        'Quien rescata también puede recibir plata, pero tiene que probar quién es y mostrar en 30 días el ticket de lo que gastó.',
        'Cruza animales perdidos y encontrados por zona, señas y colores de la foto.',
        'También cubre adopción, traslados, hogares de tránsito, libreta sanitaria y un QR para el collar.',
        'En una inundación junta a quienes necesitan ayuda con quienes pueden darla, y las guías de emergencia se abren sin señal.',
        'Si hay una clave, Claude arma el borrador de la ficha con unas pocas notas. Si no, lo hacen reglas propias.',
      ],
    },
    decision: {
      title: l('The app never holds the money', 'La app nunca tiene la plata'),
      body: l(
        'Collecting the donations would have been simpler to build and harder to trust. Michicho shows the vet’s own account instead, and people transfer to it. What the app keeps is the proof: the vet stamps the debt, and stamps each transfer when it arrives. Until then it shows as waiting and does not lower what is left.',
        'Juntar las donaciones era más fácil de programar y más difícil de creer. Michicho muestra la cuenta de la propia veterinaria y cada persona le transfiere a ella. Lo que guarda la app es la prueba: la veterinaria sella la deuda y sella cada aporte cuando llega. Hasta entonces figura como pendiente y no baja lo que falta.',
      ),
    },
    links: [],
  },

  eden: {
    slug: 'eden',
    title: name('Edén'),
    featured: true,
    neutral: true,
    period: l('Dec 2026', 'Dic 2026'),
    kinds: ['web'],
    tagline: l(
      'For evacuation centres: who is staying, what they need and how much room is left, even with no signal.',
      'Para centros de evacuados: quién está alojado, qué necesita y cuánto lugar queda, también sin señal.',
    ),
    context: l(
      'When a river rises, a school or a sports hall fills with families in a few hours, and often there is no signal either. Edén runs on the phones of the people in charge. It registers who arrives, finds them a place to sleep and works out the food, water and nappies of the day.',
      'Cuando crece el río, una escuela o un polideportivo se llena de familias en pocas horas, y muchas veces tampoco hay señal. Edén corre en los celulares de quienes están a cargo. Registra a quien llega, le busca un lugar para dormir y calcula la comida, el agua y los pañales del día.',
    ),
    role: l('Personal project, maintainer', 'Proyecto personal, mantenedor'),
    status: l(
      'Works and is tested with made-up data. It needs a pilot centre before it can hold real people’s data.',
      'Funciona y está probada con datos inventados. Falta un centro piloto antes de cargar personas reales.',
    ),
    team: null,
    stack: ['React', 'NestJS', 'PostgreSQL', 'PowerSync', 'SQLite', 'TypeScript', 'Docker', 'Playwright'],
    metrics: [
      { value: l('163', '163'), label: l('automated tests, 41 of them in a real browser', 'pruebas automáticas, 41 de ellas en un navegador real') },
      { value: l('6', '6'), label: l('digits of the PIN that encrypts what the phone keeps', 'números del PIN que cifra lo que guarda el celular') },
      { value: l('180', '180'), label: l('days until the data loses the names', 'días hasta que los datos pierden los nombres') },
    ],
    highlights: {
      en: [
        'It installs as an app and keeps working with no signal: each phone writes to its own encrypted database and sends the changes when the signal is back.',
        'A family is registered in four steps, scanning their IDs or from a spreadsheet.',
        'It suggests the tent or room with the tightest fit, and never splits a family.',
        'The same rules, written once in TypeScript, run on the phone and on the server.',
        'PostgreSQL decides what each role can read. The province only gets totals, and the public page shows no names.',
        'Without an account, anyone can see what each centre needs today and say they are bringing it.',
      ],
      es: [
        'Se instala como app y sigue andando sin señal: cada celular escribe en su propia base cifrada y manda los cambios cuando la señal vuelve.',
        'Una familia se registra en cuatro pasos, escaneando el DNI o desde una planilla.',
        'Sugiere el módulo o la carpa donde sobra menos lugar, y nunca separa a una familia.',
        'Las mismas reglas, escritas una sola vez en TypeScript, corren en el celular y en el servidor.',
        'PostgreSQL decide qué puede leer cada rol. La provincia recibe solo totales, y la página pública no muestra nombres.',
        'Sin una cuenta, cualquiera ve qué necesita hoy cada centro y avisa que lo lleva.',
      ],
    },
    decision: {
      title: l('No record is ever lost', 'Nunca se pierde un registro'),
      body: l(
        'Two phones with no signal can give away the same last place, or register the same person. Edén does not pick a winner in silence. The server lets one change in at a time: the second family stays registered without a place, and the team gets a notice to find them another. Two files that look like the same person are both kept until someone decides.',
        'Dos celulares sin señal pueden dar el mismo último lugar, o cargar a la misma persona. Edén no elige a un ganador en silencio. El servidor deja entrar los cambios de a uno: la segunda familia queda registrada sin plaza y al equipo le llega un aviso para buscarle otra. Dos fichas que parecen de la misma persona se conservan hasta que alguien decide.',
      ),
    },
    links: [],
  },

  eike: {
    slug: 'eike',
    title: name('Eike'),
    featured: true,
    neutral: true,
    period: l('Dec 2026', 'Dic 2026'),
    kinds: ['web'],
    tagline: l(
      'Turns for small doctor’s offices: take a number from home and follow the queue until it is your turn.',
      'Turnos para consultorios chicos: sacás número desde tu casa y seguís la fila hasta que te toca.',
    ),
    context: l(
      'In an office that works by order of arrival, people queue early without knowing which number is inside or whether the doctor is coming. Eike does not replace that queue. It puts it in order, and lets anyone see from home if the doctor is in today and which number is being seen.',
      'En un consultorio que atiende por orden de llegada, la gente hace fila temprano sin saber por qué número van ni si el médico viene. Eike no reemplaza esa fila. La ordena, y deja que cualquiera vea desde su casa si hoy atiende y por qué número van.',
    ),
    role: l('Personal project, maintainer', 'Proyecto personal, mantenedor'),
    status: l(
      'First version finished. The test in a real office is pending.',
      'Primera versión terminada. Falta la prueba en un consultorio real.',
    ),
    team: null,
    stack: ['Django', 'React', 'PostgreSQL', 'HTMX', 'TypeScript', 'Service Worker', 'GitHub Actions'],
    metrics: [
      { value: l('490', '490'), label: l('automated tests', 'pruebas automáticas') },
      { value: l('30', '30'), label: l('days until a turn loses its name and account', 'días hasta que un turno pierde el nombre y la cuenta') },
      { value: l('4', '4'), label: l('digits to join from the counter, new after each use', 'dígitos para anotarse en el mostrador, nuevos en cada uso') },
    ],
    highlights: {
      en: [
        'The public page says if the doctor is in today and which number is being seen, with no account.',
        'Patients take a turn with their ID, a mobile number and a code sent by WhatsApp. In test mode those messages are simulated.',
        'The secretary’s list, in React and TypeScript, keeps working with no internet: it saves every change in the browser and sends it when the connection is back, without repeating a number.',
        'The doctor confirms the day with one tap on a link. Until that happens, the page asks people to call before going.',
        'Whoever is already in the queue can join from a phone with a four-digit code from the counter.',
        'It stores a name, an ID and a mobile number, and nothing about anyone’s health.',
      ],
      es: [
        'La página pública dice si hoy atiende y por qué número van, sin crear una cuenta.',
        'El paciente saca turno con su DNI, un celular y una clave que llega por WhatsApp. En el modo prueba esos mensajes son simulados.',
        'La lista de la secretaria, en React y TypeScript, sigue andando sin internet: guarda cada cambio en el navegador y lo manda cuando vuelve la conexión, sin repetir números.',
        'El médico confirma el día con un toque en un enlace. Mientras no lo haga, la página pide llamar antes de ir.',
        'Quien ya está en la fila puede anotarse desde el celular con un código de cuatro dígitos del mostrador.',
        'Guarda nombre, DNI y celular, y nada sobre la salud de nadie.',
      ],
    },
    decision: {
      title: l('If two numbers clash, the queue wins', 'Si dos números chocan, gana la fila'),
      body: l(
        'The numbers of the day are shared out beforehand: some belong to the app and the rest to the queue, spread evenly. That lets the list hand out its own with no connection. If two people still end up with the same one, the person in the queue keeps it, because they already heard it out loud. The other gets the next free number, and their page tells them.',
        'Los números del día se reparten de antes: algunos son de la app y el resto de la fila, bien intercalados. Así la lista puede dar los suyos sin conexión. Si igual dos personas quedan con el mismo, lo conserva quien está en la fila, porque ya se lo dijeron en voz alta. La otra recibe el siguiente libre, y su página se lo avisa.',
      ),
    },
    links: [{ kind: 'code', href: `${GH}/eike`, label: l('Source on GitHub', 'Código en GitHub') }],
  },

  'cuentas-claras': {
    slug: 'cuentas-claras',
    title: name('Cuentas claras'),
    featured: true,
    neutral: true,
    period: l('Dec 2026', 'Dic 2026'),
    kinds: ['web', 'data'],
    tagline: l(
      'It reads bills and card statements, says why one went up and makes a plan to get out of debt.',
      'Lee boletas y resúmenes de tarjeta, dice por qué subió cada uno y arma un plan para salir de las deudas.',
    ),
    context: l(
      'A bill comes with a higher total and no explanation. Cuentas claras reads the PDF, splits the rise into its causes and points out what is worth checking. It works as a web panel on the computer itself, or as a set of tools for talking about it with Claude.',
      'Una boleta llega con un total más alto y sin explicación. Cuentas claras lee el PDF, separa el aumento en sus causas y marca lo que conviene revisar. Se usa como un panel web en la propia computadora, o como herramientas para conversarlo con Claude.',
    ),
    role: l('Personal project, maintainer', 'Proyecto personal, mantenedor'),
    status: l('Public on GitHub, with CI and a demo mode', 'Público en GitHub, con CI y un modo demo'),
    team: null,
    stack: ['Python', 'React', 'MCP', 'SQLite', 'TypeScript', 'Vite', 'GitHub Actions'],
    metrics: [
      { value: l('26', '26'), label: l('tools for Claude, over MCP', 'herramientas para Claude, por MCP') },
      { value: l('305', '305'), label: l('automated tests', 'pruebas automáticas') },
      { value: l('5', '5'), label: l('companies whose documents it reads', 'empresas cuyos documentos lee') },
    ],
    highlights: {
      en: [
        'It reads bills from SECHEEP and Aguas de Corrientes, and statements from Mercado Pago, ARQ and Brubank.',
        'It says why a bill went up: use, price, fixed charges, taxes and items that came or went. The causes always add up to the whole difference.',
        'Only one thing is called a probable error: the same charge twice in a day with two operation numbers. Everything else is marked for review.',
        'The debt plan compares starting with the dearest one, starting with the smallest one or paying only the minimums, with the months and the interest of each.',
        'It also covers the budget, what happens if something changes, due dates, a letter to negotiate, and subscriptions measured in months of debt.',
        'Python with exact decimals and SQLite, and a React panel with its charts drawn by hand in SVG.',
      ],
      es: [
        'Lee boletas de SECHEEP y Aguas de Corrientes, y resúmenes de Mercado Pago, ARQ y Brubank.',
        'Dice por qué subió una boleta: consumo, precio, cargos fijos, impuestos y conceptos que aparecieron o se fueron. Las causas siempre suman la diferencia completa.',
        'Una sola cosa se marca como error probable: el mismo cobro dos veces en un día con dos números de operación. Lo demás queda para revisar.',
        'El plan de deudas compara empezar por la más cara, empezar por la más chica o pagar solo los mínimos, con los meses y los intereses de cada camino.',
        'También cubre el presupuesto, qué pasa si algo cambia, los vencimientos, una carta para negociar y las suscripciones medidas en meses de deuda.',
        'Python con decimales exactos y SQLite, y un panel en React con los gráficos dibujados a mano en SVG.',
      ],
    },
    decision: {
      title: l('Claude talks, the code does the sums', 'Claude conversa, el código hace las cuentas'),
      body: l(
        'The figures never come from the model. Claude asks the MCP server, which answers with the same calculations as the panel, over the same database and covered by the same tests. Claude only explains the result. Amounts are exact decimals from the PDF to the screen.',
        'Los números nunca salen del modelo. Claude le pregunta al server MCP, que responde con las mismas cuentas que el panel, sobre la misma base y cubiertas por las mismas pruebas. Claude solo explica el resultado. Los montos son decimales exactos desde el PDF hasta la pantalla.',
      ),
    },
    links: [{ kind: 'code', href: `${GH}/analizador-servicios`, label: l('Source on GitHub', 'Código en GitHub') }],
  },

  'la-fabiana': {
    slug: 'la-fabiana',
    title: l('La Fabiana dashboard', 'Dashboard de La Fabiana'),
    featured: false,
    period: l('2026', '2026'),
    kinds: ['web', 'data'],
    tagline: l(
      'A Power BI report rebuilt as an interactive web dashboard for a care home for older adults.',
      'Un reporte de Power BI reconstruido como dashboard web interactivo para una residencia de adultos mayores.',
    ),
    context: l(
      'A care home in Resistencia tracked its management indicators in a Power BI report. The dashboard moves them to the web, where anyone on the team can open them.',
      'Una residencia de Resistencia seguía sus indicadores de gestión en un reporte de Power BI. El dashboard los lleva a la web, donde cualquiera del equipo puede abrirlos.',
    ),
    role: l('Data and frontend developer', 'Desarrollador de datos y frontend'),
    status: l('Live', 'En producción'),
    team: null,
    stack: ['JavaScript', 'Vite', 'ECharts', 'Python', 'Vercel'],
    metrics: [{ value: l('4', '4'), label: l('indicators validated against the original report', 'indicadores validados contra el reporte original') }],
    highlights: {
      en: [
        'I migrated the Power BI report to an interactive web dashboard built with Vite and ECharts.',
        'A Python pipeline reads the source Excel file using only the standard library (zipfile and xml.etree), with no external dependencies.',
        'I validated the resulting indicators against the original report: cost-to-income ratio, satisfaction, average SLA and training hours per employee.',
        'The dashboard is deployed to Vercel.',
      ],
      es: [
        'Migré el reporte de Power BI a un dashboard web interactivo construido con Vite y ECharts.',
        'Un pipeline en Python lee el Excel de origen usando solo la biblioteca estándar (zipfile y xml.etree), sin dependencias externas.',
        'Validé los indicadores resultantes contra el reporte original: relación costo-ingresos, satisfacción, SLA promedio y horas de capacitación por empleado.',
        'El dashboard está desplegado en Vercel.',
      ],
    },
    decision: {
      title: l('A pipeline with no dependencies', 'Un pipeline sin dependencias'),
      body: l(
        'The extraction script reads the Excel file with zipfile and xml.etree from the Python standard library. Nothing to install, so it runs anywhere Python does.',
        'El script de extracción lee el Excel con zipfile y xml.etree de la biblioteca estándar de Python. No hay nada que instalar, así que corre en cualquier lugar con Python.',
      ),
    },
    links: [
      { kind: 'live', href: 'https://dashboard-la-fabiana.vercel.app', label: l('Live dashboard', 'Dashboard en vivo') },
      { kind: 'code', href: `${GH}/Dashboard-La-Fabiana`, label: l('Source on GitHub', 'Código en GitHub') },
    ],
  },

  voltcare: {
    slug: 'voltcare',
    title: name('VoltCare Analytics'),
    featured: true,
    period: l('2026', '2026'),
    kinds: ['data', 'web'],
    tagline: l(
      'A data engine, a Go API and Power BI dashboards for an electric-vehicle maintenance provider.',
      'Un motor de datos, una API en Go y dashboards de Power BI para un proveedor de mantenimiento de vehículos eléctricos.',
    ),
    context: l(
      'A synthetic but coherent data environment for a B2B maintenance provider, with the business metrics exposed over an API so BI tools can consume them.',
      'Un entorno de datos sintético pero coherente para un proveedor B2B de mantenimiento, con las métricas de negocio expuestas por una API que las herramientas de BI pueden consumir.',
    ),
    role: l('Data and backend developer', 'Desarrollador de datos y backend'),
    status: null,
    team: null,
    stack: ['Python', 'pandas', 'NumPy', 'Go', 'Docker', 'Power BI'],
    metrics: [{ value: l('50,000+', '+50.000'), label: l('synthetic service tickets', 'tickets de servicio sintéticos') }],
    highlights: {
      en: [
        'A data generation and analysis engine over a synthetic dataset of more than 50,000 service tickets.',
        'Business metrics: MTTR, the balance between preventive and corrective work, and RFM segmentation.',
        'An HTTP API in Go orchestrates the Python scripts and returns JSON.',
        'Packaged with Docker and fed into Power BI dashboards.',
      ],
      es: [
        'Un motor de generación y análisis de datos sobre un dataset sintético de más de 50.000 tickets de servicio.',
        'Métricas de negocio: MTTR, balance entre mantenimiento preventivo y correctivo, y segmentación RFM.',
        'Una API HTTP en Go orquesta los scripts de Python y devuelve JSON.',
        'Empaquetado con Docker y conectado a dashboards de Power BI.',
      ],
    },
    decision: null,
    links: [{ kind: 'code', href: `${GH}/VoltCare-Analytics`, label: l('Source on GitHub', 'Código en GitHub') }],
  },

  auctions: {
    slug: 'auctions',
    title: l('Real-time auctions and DevOps', 'Subastas en tiempo real y DevOps'),
    featured: true,
    period: l('2026', '2026'),
    kinds: ['infra', 'web'],
    tagline: l(
      'A real-time auction platform containerised, load balanced and shipped through a CI/CD pipeline.',
      'Una plataforma de subastas en tiempo real en contenedores, con balanceo de carga y un pipeline de CI/CD.',
    ),
    context: l(
      'A practice project for the DevOps course at UTN FRRe: take a real-time app and run it the way a production system is run. In the capstone, our DevOps team then supported two Software Development groups.',
      'Un trabajo práctico de la cátedra de DevOps de la UTN FRRe: tomar una app en tiempo real y operarla como se opera un sistema en producción. En el TPI, nuestro equipo DevOps acompañó después a dos grupos de Desarrollo de Software.',
    ),
    role: l('DevOps and backend', 'DevOps y backend'),
    status: null,
    team: null,
    stack: ['NestJS', 'Socket.IO', 'Redis', 'React', 'Docker Compose', 'Traefik', 'GitHub Actions', 'Semgrep', 'AWS EC2', 'Grafana', 'k6'],
    metrics: [
      { value: l('3', '3'), label: l('API replicas behind Traefik', 'réplicas de la API detrás de Traefik') },
      { value: l('2', '2'), label: l('development groups served in the capstone', 'grupos de desarrollo atendidos en el TPI') },
      { value: l('60%', '60 %'), label: l('coverage gate in their pipelines', 'de cobertura mínima en sus pipelines') },
    ],
    highlights: {
      en: [
        'The platform is containerised with Docker Compose and scaled to three API replicas behind Traefik, with sticky sessions and health checks.',
        'Socket.IO uses the Redis adapter, and Redis keyspace notifications close auctions automatically.',
        'The GitHub Actions pipeline runs unit and end-to-end tests against a live Redis instance, static security analysis with Semgrep, and publishes Docker Hub images versioned per commit.',
        'Capstone: as the DevOps team for two Software Development groups, I built their CI/CD pipelines, with a 60% coverage gate, Semgrep, an end-to-end test against a simulator of another module and non-root images. The team added deployment to AWS EC2, Grafana and k6 load tests.',
      ],
      es: [
        'La plataforma está en contenedores con Docker Compose y escalada a tres réplicas de la API detrás de Traefik, con sesiones sticky y health checks.',
        'Socket.IO usa el adaptador de Redis, y las notificaciones de keyspace de Redis cierran las subastas automáticamente.',
        'El pipeline de GitHub Actions corre tests unitarios y end-to-end contra una instancia real de Redis, análisis estático de seguridad con Semgrep, y publica imágenes en Docker Hub versionadas por commit.',
        'TPI: como equipo DevOps de dos grupos de Desarrollo de Software, armé sus pipelines de CI/CD, con 60 % de cobertura mínima, Semgrep, una prueba end-to-end con un simulador de otro módulo e imágenes sin root. El equipo sumó el despliegue en AWS EC2, Grafana y pruebas de carga con k6.',
      ],
    },
    decision: null,
    links: [{ kind: 'code', href: `${GH}/DevOps_Practica`, label: l('Source on GitHub', 'Código en GitHub') }],
  },

  deployflow: {
    slug: 'deployflow',
    title: name('DeployFlow'),
    featured: true,
    period: l('Oct 2026', 'Oct 2026'),
    kinds: ['infra'],
    tagline: l(
      'A simulated CI/CD platform where the API answers at once, RabbitMQ carries the work and one trace follows it through every service.',
      'Una plataforma de CI/CD simulada donde la API responde al instante, RabbitMQ lleva el trabajo y una sola traza lo sigue por todos los servicios.',
    ),
    context: l(
      'The second practical work of the DevOps course at UTN FRRe, on observability and messaging. The CI/CD platform is the vehicle: the goal is to show asynchronous messaging and distributed tracing working together, in a demo anyone can follow.',
      'El segundo trabajo práctico de la cátedra de DevOps de la UTN FRRe, sobre observabilidad y mensajería. La plataforma de CI/CD es el vehículo: el objetivo es mostrar mensajería asíncrona y trazas distribuidas funcionando juntas, en una demo que cualquiera pueda seguir.',
    ),
    role: l('API, validator and messaging, in a team', 'API, validador y mensajería, en equipo'),
    status: null,
    team: l('A team split into four parts around one shared contract', 'Un equipo dividido en cuatro partes alrededor de un contrato compartido'),
    stack: ['Python', 'FastAPI', 'RabbitMQ', 'Redis', 'OpenTelemetry', 'Jaeger', 'Prometheus', 'React', 'Docker Compose', 'nginx'],
    metrics: [
      { value: l('8', '8'), label: l('services in one Compose file, each with a health check', 'servicios en un solo Compose, cada uno con health check') },
      { value: l('202', '202'), label: l('the API answers before any work starts', 'la API responde antes de que empiece el trabajo') },
      { value: l('3', '3'), label: l('attempts before a job goes to the dead letter queue', 'intentos antes de que un trabajo vaya a la cola de muertos') },
    ],
    highlights: {
      en: [
        'A request goes to the API, a second API validates it, and the job is published to a durable RabbitMQ exchange. The API answers 202 with a job id and a trace id right away; a worker then runs build, test and deploy, and the state lives in Redis.',
        'Failures are handled on purpose. A requested failure ends the job as failed. An unexpected error goes to a retry queue with a 5 second delay, up to three attempts, and then to a dead letter queue: a job can run twice, but it is never lost.',
        'One trace id crosses the API, the validator, the queue and the worker. OpenTelemetry sends the spans to Jaeger, the trace context travels in the message headers, Prometheus scrapes every service and RabbitMQ, and the JSON logs carry the same id.',
        'The demo is built to be watched: a React dashboard served by nginx shows each message moving between services, one step at a time, with live Jaeger and Prometheus panels, and a simulated mode for a machine without Docker. A script runs the five demo steps: a success, a failure, a burst of 30 requests and a scale out to three workers.',
        'The team split the work into four parts with their own folders around one contract: the API, messaging, observability and the platform with the dashboard. I wrote the contract and test doubles at the start, then the API and validator and the messaging: queue, Redis state, worker and retry queue. My teammates built the tracing, the metrics and the demo platform.',
      ],
      es: [
        'Un pedido llega a la API, otra API lo valida y el trabajo se publica en un exchange durable de RabbitMQ. La API responde 202 con un id de trabajo y un id de traza al instante; después un worker corre build, test y deploy, y el estado vive en Redis.',
        'Los fallos están pensados. Un fallo pedido termina el trabajo como fallido. Un error inesperado va a una cola de reintento con 5 segundos de espera, hasta tres intentos, y después a una cola de muertos: un trabajo puede correr dos veces, pero nunca se pierde.',
        'Un mismo id de traza cruza la API, el validador, la cola y el worker. OpenTelemetry manda los spans a Jaeger, el contexto de la traza viaja en los headers del mensaje, Prometheus scrapea cada servicio y RabbitMQ, y los logs JSON llevan el mismo id.',
        'La demo está hecha para mirarse: un dashboard en React servido por nginx muestra cada mensaje viajando entre servicios, paso a paso, con paneles en vivo de Jaeger y Prometheus, y un modo simulado para una máquina sin Docker. Un script corre los cinco pasos de la demo: un caso exitoso, un fallo, una ráfaga de 30 pedidos y el escalado a tres workers.',
        'El equipo dividió el trabajo en cuatro partes con carpetas propias alrededor de un contrato: la API, la mensajería, la observabilidad y la plataforma con el dashboard. Al principio escribí el contrato y los dobles de prueba, después la API y el validador y la mensajería: cola, estado en Redis, worker y cola de reintento. Mis compañeros hicieron las trazas, las métricas y la plataforma de la demo.',
      ],
    },
    decision: {
      title: l('A duplicate, never a lost job', 'Un duplicado, nunca un trabajo perdido'),
      body: l(
        'Before the worker acknowledges a message that failed, it publishes a copy to the retry queue. If that publish fails, it does not acknowledge, and RabbitMQ delivers the message again. The worst case is a job that runs twice; a job is never lost.',
        'Antes de confirmar un mensaje que falló, el worker publica una copia en la cola de reintento. Si esa publicación falla, no confirma, y RabbitMQ vuelve a entregar el mensaje. El peor caso es un trabajo que corre dos veces; nunca se pierde uno.',
      ),
    },
    links: [{ kind: 'code', href: `${GH}/DevOps_Practica/tree/main/lab2`, label: l('Source on GitHub', 'Código en GitHub') }],
  },

  dataleak: {
    slug: 'dataleak',
    title: name('DataLeak'),
    featured: true,
    period: l('Nov 2026', 'Nov 2026'),
    kinds: ['data', 'research'],
    tagline: l(
      'A data pipeline, a demand model and an AI assistant that knows when not to answer.',
      'Un pipeline de datos, un modelo de demanda y un asistente de IA que sabe cuándo no responder.',
    ),
    context: l(
      'The final project of the Data Science course at UTN FRRe: where should a real-estate sales team open in Northeast Argentina?',
      'El trabajo final de Ciencia de Datos en la UTN FRRe: dónde abrir un equipo comercial inmobiliario en el NEA.',
    ),
    role: l('One of six team members', 'Integrante de un equipo de seis'),
    status: null,
    team: l('Team of 6, Data Science course, UTN FRRe', 'Equipo de 6, Ciencia de Datos, UTN FRRe'),
    stack: ['Python', 'pandas', 'DuckDB', 'scikit-learn', 'Embeddings', 'RAG', 'Text-to-SQL', 'LLM'],
    metrics: [
      { value: l('23', '23'), label: l('tables with idempotency verified', 'tablas con idempotencia verificada') },
      { value: l('16/18', '16/18'), label: l('reference questions answered correctly', 'preguntas de referencia correctas') },
      { value: l('0.43 → 0.64', '0,43 → 0,64'), label: l('retrieval hit@5 with embeddings', 'acierto@5 de la búsqueda con embeddings') },
    ],
    highlights: {
      en: [
        'In a team of 6, we built a medallion pipeline (Bronze, Silver, Gold) in Python and DuckDB, with data-quality checks, a data contract and idempotency verified across 23 tables.',
        'Inquiries per listing were modeled with a linear Poisson model against HGB trees, on a time-based split: Corrientes gets 1.55 times the inquiries its supply predicts, and Resistencia 0.84.',
        'A read-only Text-to-SQL assistant answers in plain language and abstains when the data cannot answer: 16 of 18 reference questions correct.',
        'Retrieval with citations over real-estate brokerage regulations: hit@5 went from 0.43 to 0.64 with embeddings.',
        'An agent only creates tasks after a person approves them: 15 of 15 plans correct.',
      ],
      es: [
        'En un equipo de 6, construimos un pipeline medallion (Bronze, Silver, Gold) en Python y DuckDB, con validaciones de calidad, un contrato de datos e idempotencia verificada en 23 tablas.',
        'Las consultas por aviso se modelaron con Poisson lineal frente a árboles HGB, con partición temporal: Corrientes recibe 1,55 veces las consultas esperadas por su oferta, y Resistencia 0,84.',
        'Un asistente Text-to-SQL de solo lectura responde en lenguaje natural y se abstiene cuando los datos no alcanzan: 16 de 18 preguntas de referencia correctas.',
        'Búsqueda con citas sobre las normas de corretaje inmobiliario: el acierto@5 pasó de 0,43 a 0,64 con embeddings.',
        'Un agente solo crea tareas después de que una persona las aprueba: 15 de 15 planes correctos.',
      ],
    },
    decision: {
      title: l('The assistant only sees a copy it cannot break', 'El asistente solo ve una copia que no puede romper'),
      body: l(
        'The assistant writes SQL, so it runs against a separate database with only the 9 tables it may read, through a read-only connection. Every query is checked before it runs (a single SELECT, allowed tables only) and is capped at 200 rows, 10 seconds and 512 MB. The check once rejected a valid query, and that trade was accepted.',
        'El asistente escribe SQL, así que corre contra una base aparte con solo las 9 tablas que puede leer, con una conexión de solo lectura. Cada consulta se valida antes de ejecutarse (un solo SELECT, solo tablas permitidas) y tiene un límite de 200 filas, 10 segundos y 512 MB. La validación llegó a rechazar una consulta válida, y se aceptó ese costo.',
      ),
    },
    links: [],
  },

  bottling: {
    slug: 'bottling',
    title: l('Bottling line control', 'Control de línea de embotellado'),
    featured: false,
    period: l('2026', '2026'),
    kinds: ['embedded'],
    tagline: l(
      'An IoT system that controls a bottling conveyor and stops it when it detects a jam.',
      'Un sistema IoT que controla la cinta de una embotelladora y la detiene cuando detecta un atasco.',
    ),
    context: l(
      'A project for the Automation Technologies course at UTN FRRe, built on a Raspberry Pi Pico 2W.',
      'Un trabajo de la cátedra Tecnologías para la Automatización de la UTN FRRe, sobre una Raspberry Pi Pico 2W.',
    ),
    role: l('Developer', 'Desarrollador'),
    status: null,
    team: null,
    stack: ['Raspberry Pi Pico 2W', 'CircuitPython', 'MQTT'],
    metrics: [],
    highlights: {
      en: [
        'Two control loops: one sets the conveyor speed, by hand with a rotary encoder or automatically by bottle type, and the other watches the flow with an infrared sensor.',
        'Three ways to detect a jam: bottles arriving off their expected interval, no bottle for too long, and a sensor that stays blocked for more than 30 seconds.',
        'State, speed and mode are published over MQTT, and after a jam the line only restarts with a deliberate triple press.',
        'The repository includes a web simulator of the belt and the board, with a fault injector to test the jam logic without hardware.',
      ],
      es: [
        'Dos lazos de control: uno fija la velocidad de la cinta, a mano con un encoder rotativo o automáticamente según el tipo de botella, y el otro vigila el flujo con un sensor infrarrojo.',
        'Tres formas de detectar un atasco: botellas que llegan fuera del intervalo esperado, ninguna botella durante demasiado tiempo, y un sensor que queda bloqueado más de 30 segundos.',
        'El estado, la velocidad y el modo se publican por MQTT, y después de un atasco la línea solo vuelve a arrancar con una triple pulsación deliberada.',
        'El repositorio incluye un simulador web de la cinta y la placa, con un inyector de fallas para probar la detección de atascos sin hardware.',
      ],
    },
    decision: null,
    links: [
      {
        kind: 'code',
        href: `${GH}/Lab-Automatizacion-Cinta-Tranportadora-Botellas`,
        label: l('Source on GitHub', 'Código en GitHub'),
      },
    ],
  },

  'pareto-funnel': {
    slug: 'pareto-funnel',
    title: l('Sales funnel, Pareto Talent', 'Embudo de ventas, Pareto Talent'),
    featured: false,
    period: l('2026', '2026'),
    kinds: ['web'],
    tagline: l(
      'A sales funnel connected to GoHighLevel through webhooks, with 150 tests.',
      'Un embudo de ventas conectado a GoHighLevel por webhooks, con 150 tests.',
    ),
    context: l(
      'The final project of the Pareto Talent Bootcamp.',
      'El proyecto final del Bootcamp de Pareto Talent.',
    ),
    role: l('Developer', 'Desarrollador'),
    status: null,
    team: null,
    stack: ['Next.js', 'GoHighLevel', 'Webhooks'],
    metrics: [{ value: l('150', '150'), label: l('automated tests', 'tests automatizados') }],
    highlights: {
      en: [
        'A sales funnel built with Next.js and connected to GoHighLevel through webhooks.',
        'Covered by 150 automated tests.',
      ],
      es: [
        'Un embudo de ventas construido con Next.js y conectado a GoHighLevel por webhooks.',
        'Cubierto por 150 tests automatizados.',
      ],
    },
    decision: null,
    links: [],
  },

  susi: {
    slug: 'susi',
    title: name('SUSI'),
    featured: true,
    period: l('2026 - present', '2026 - actualidad'),
    kinds: ['research', 'web', 'data'],
    tagline: l(
      'A platform that turns university sustainability practices into measured, validated indicators.',
      'Una plataforma que convierte las prácticas de sostenibilidad universitarias en indicadores medidos y validados.',
    ),
    context: l(
      'SUSI is the Integrated University Sustainability System. It grew out of a literature review and was built as the MVP for UTN, following Green Software principles.',
      'SUSI es el Sistema Universitario de Sustentabilidad Integral. Surgió de una revisión bibliográfica y se construyó como MVP para la UTN, siguiendo principios de Green Software.',
    ),
    role: l('Designer and developer of the MVP', 'Diseño y desarrollo del MVP'),
    status: l(
      'INARIA Award 2026 winner, presented at CoNaIISI 2026',
      'Ganador del Premio INARIA 2026, presentado en CoNaIISI 2026',
    ),
    team: l('Research team at CInApTIC, UTN FRRe', 'Equipo de investigación del CInApTIC, UTN FRRe'),
    stack: ['Python', 'Django', 'React', 'ECharts', 'PostgreSQL', 'Supabase', 'Docker'],
    metrics: [
      { value: l('1st', '1.º'), label: l('INARIA Award 2026, Innovation for the Planet', 'Premio INARIA 2026, Innovación para el Planeta') },
      { value: l('200+', '200+'), label: l('projects entered in the award', 'proyectos presentados al premio') },
      { value: l('18', '18'), label: l('publications reviewed to shape the design', 'publicaciones revisadas para dar forma al diseño') },
    ],
    highlights: {
      en: [
        'The research team selected me to design and build the MVP of SUSI, a sustainability-indicator management platform for UTN.',
        'The model follows one path: practice, indicator, measurement, evidence, validation, dashboard.',
        'It is based on Green Software principles, and measures the software’s own footprint with the Software Carbon Intensity (SCI) metric.',
        'A Django and Django REST Framework backend with audit history and object-level permissions, a React and ECharts frontend, PostgreSQL on Supabase, deployed with Docker.',
        'The design builds on a review of 18 international publications on digital sustainability management in universities, done with another fellow.',
        'SUSI won first place in the Innovation for the Planet category of the INARIA Award for Argentine AI 2026, out of more than 200 projects, together with the UTN teams in Resistencia, Haedo and Rafaela. I presented the platform at CoNaIISI 2026.',
      ],
      es: [
        'El equipo de investigación me eligió para diseñar y construir el MVP de SUSI, una plataforma de gestión de indicadores de sostenibilidad para la UTN.',
        'El modelo sigue un solo camino: práctica, indicador, medición, evidencia, validación, tablero.',
        'Se basa en principios de Green Software y mide la huella del propio software con la métrica Software Carbon Intensity (SCI).',
        'Backend en Django y Django REST Framework con historial de auditoría y permisos por objeto, frontend en React y ECharts, PostgreSQL en Supabase, desplegado con Docker.',
        'El diseño parte de una revisión de 18 publicaciones internacionales sobre la gestión digital de la sostenibilidad en universidades, hecha junto con otro becario.',
        'SUSI ganó el primer puesto en la categoría Innovación para el Planeta del Premio INARIA a la IA Argentina 2026, entre más de 200 proyectos, junto con los equipos de la UTN en Resistencia, Haedo y Rafaela. Presenté la plataforma en CoNaIISI 2026.',
      ],
    },
    decision: null,
    links: [{ kind: 'code', href: `${GH}/SUSI`, label: l('Source on GitHub', 'Código en GitHub') }],
  },

  'flota-ops': {
    slug: 'flota-ops',
    title: name('flota-ops'),
    featured: false,
    neutral: true,
    period: l('2026', '2026'),
    kinds: ['data', 'infra'],
    tagline: l(
      'Six n8n workflows and a Python ETL that run the paperwork of a repair shop serving company fleets.',
      'Seis flujos de n8n y un ETL en Python que llevan el papeleo de un taller que atiende flotas de empresas.',
    ),
    context: l(
      'A repair shop tracks expiry dates in spreadsheets, takes bookings over WhatsApp and receives a supplier price list that changes format every day. In flota-ops those tasks run on their own. All the data is fictional.',
      'Un taller lleva los vencimientos en planillas, toma los turnos por WhatsApp y recibe una lista de precios del proveedor que cambia de formato cada día. En flota-ops esas tareas corren solas. Todos los datos son ficticios.',
    ),
    role: l('Personal project', 'Proyecto personal'),
    status: l('Public on GitHub, with CI', 'Público en GitHub, con CI'),
    team: null,
    stack: ['n8n', 'Python', 'FastAPI', 'pandas', 'PostgreSQL', 'Docker Compose', 'GitHub Actions'],
    metrics: [
      {
        value: l('6', '6'),
        label: l('n8n workflows, each run twice in a row to check that nothing duplicates', 'flujos de n8n, cada uno corrido dos veces seguidas para comprobar que nada se duplica'),
      },
    ],
    highlights: {
      en: [
        'n8n orchestrates: schedules, a booking webhook, branches, waits and email notices. Python cleans the data, and SQL merges and queries it.',
        'Running a workflow again does not duplicate anything. Notices carry a key per client and time window, and upserts with ON CONFLICT keep rows unique.',
        'The supplier price list is cleaned with pandas. Invalid lines go to a rejects table with the reason, and the rest of the batch still loads.',
        'HTTP calls retry with a wait, and every workflow points to one error workflow that logs the failure and alerts operations.',
        'Tests cover the ETL and the endpoints. A script checks that every workflow file is valid, wired to the error workflow and free of secrets. All of it runs on GitHub Actions.',
      ],
      es: [
        'n8n orquesta: horarios, un webhook de turnos, ramas, esperas y avisos por email. Python limpia los datos, y SQL los fusiona y consulta.',
        'Volver a correr un flujo no duplica nada. Los avisos llevan una clave por cliente y ventana de tiempo, y los upserts con ON CONFLICT evitan filas repetidas.',
        'La lista de precios del proveedor se limpia con pandas. Las líneas inválidas van a una tabla de rechazos con su motivo, y el resto del lote se carga igual.',
        'Las llamadas HTTP reintentan con espera, y todos los flujos apuntan a un flujo de errores que registra la falla y avisa a operaciones.',
        'Los tests cubren el ETL y los endpoints. Un script verifica que cada archivo de flujo sea válido, esté conectado al flujo de errores y no tenga secretos. Todo corre en GitHub Actions.',
      ],
    },
    decision: {
      title: l('Each piece does its own job', 'Cada pieza hace lo suyo'),
      body: l(
        'n8n does not clean data or compute anything the database can do. Python transforms, SQL merges and queries, and n8n only orchestrates. The thresholds live in a configuration table, not inside the workflows.',
        'n8n no limpia datos ni calcula nada que pueda hacer la base. Python transforma, SQL fusiona y consulta, y n8n solo orquesta. Los umbrales viven en una tabla de configuración, no dentro de los flujos.',
      ),
    },
    links: [{ kind: 'code', href: `${GH}/flota-ops`, label: l('Source on GitHub', 'Código en GitHub') }],
  },

  faro: {
    slug: 'faro',
    title: name('Faro'),
    featured: true,
    neutral: true,
    period: l('Nov 2026', 'Nov 2026'),
    kinds: ['web', 'infra'],
    tagline: l(
      'An uptime monitor with public status pages: a job queue in Postgres, an incident state machine and live updates.',
      'Un monitor de disponibilidad con páginas de estado públicas: cola de trabajos en Postgres, máquina de estados de incidentes y actualizaciones en vivo.',
    ),
    context: l(
      'Faro runs HTTP and TCP checks from a separate worker process and publishes the state of each service on a public page. The first version was written with an AI assistant as a starting point. The repository says so, and lists what is still left to build by hand.',
      'Faro corre chequeos HTTP y TCP desde un proceso worker separado y publica el estado de cada servicio en una página pública. La primera versión se escribió con un asistente de IA como punto de partida. El repositorio lo dice, y enumera lo que todavía falta construir a mano.',
    ),
    role: l('Personal project, maintainer', 'Proyecto personal, mantenedor'),
    status: l('Public on GitHub. CI runs on Node 20, 22 and 24.', 'Público en GitHub. El CI corre en Node 20, 22 y 24.'),
    team: null,
    stack: ['TypeScript', 'Fastify', 'PostgreSQL', 'React', 'Vite', 'Zod', 'Docker Compose', 'Prometheus'],
    metrics: [
      { value: l('168', '168'), label: l('tests that run against a real PostgreSQL', 'pruebas que corren contra un PostgreSQL real') },
      { value: l('90', '90'), label: l('days of uptime history on the status page', 'días de historial de disponibilidad en la página de estado') },
    ],
    highlights: {
      en: [
        'HTTP(S) and TCP checks run from a separate worker. Due checks are claimed with FOR UPDATE SKIP LOCKED and a lease, so several workers can run safely.',
        'A pure, unit-tested incident state machine opens an incident after consecutive failures, resolves it after consecutive successes and does not flap.',
        'Slack, Discord and webhook notifications go through a transactional outbox, with exponential backoff and idempotency keys.',
        'The public status page shows 90-day uptime bars and updates live over Server-Sent Events.',
        'Hashed API keys protect every write endpoint, the API is documented with OpenAPI and both processes expose Prometheus metrics.',
      ],
      es: [
        'Los chequeos HTTP(S) y TCP corren desde un worker separado. Los chequeos pendientes se toman con FOR UPDATE SKIP LOCKED y un lease, así varios workers pueden correr sin pisarse.',
        'Una máquina de estados de incidentes, pura y con pruebas unitarias, abre un incidente tras fallas consecutivas, lo resuelve tras éxitos consecutivos y no oscila.',
        'Las notificaciones a Slack, Discord y webhooks salen por un outbox transaccional, con backoff exponencial y claves de idempotencia.',
        'La página de estado pública muestra barras de disponibilidad de 90 días y se actualiza en vivo por Server-Sent Events.',
        'Claves de API con hash protegen cada endpoint de escritura, la API está documentada con OpenAPI y los dos procesos exponen métricas de Prometheus.',
      ],
    },
    decision: {
      title: l('The queue is a table in Postgres', 'La cola es una tabla en Postgres'),
      body: l(
        'The usual answer is a queue service in front of the workers, which is one more thing to run, secure and monitor. Faro keeps the queue in the same Postgres that stores everything else. SKIP LOCKED lets several workers share the table without claiming the same check, and a lease gives a check back to the queue when a worker dies halfway.',
        'La respuesta habitual es un servicio de colas delante de los workers, que es una cosa más para operar, asegurar y monitorear. Faro guarda la cola en el mismo Postgres que guarda todo lo demás. SKIP LOCKED deja que varios workers compartan la tabla sin tomar el mismo chequeo, y un lease devuelve el chequeo a la cola cuando un worker muere a mitad de camino.',
      ),
    },
    links: [{ kind: 'code', href: `${GH}/faro`, label: l('Source on GitHub', 'Código en GitHub') }],
  },

  carpincho: {
    slug: 'carpincho',
    title: name('carpincho'),
    featured: true,
    neutral: true,
    period: l('Nov 2026', 'Nov 2026'),
    kinds: ['infra'],
    tagline: l(
      'A Redis-compatible in-memory database server in Go: the RESP2 protocol, a sharded keyspace and append-only-file persistence.',
      'Un servidor de base de datos en memoria compatible con Redis, en Go: protocolo RESP2, keyspace en shards y persistencia en un archivo append-only.',
    ),
    context: l(
      'carpincho speaks the Redis wire protocol, so redis-cli and go-redis work against it unchanged. It is a learning-grade project, not a replacement for Redis. It was built with AI assistance as a scaffold to take over, as its README states, and none of the roadmap items is implemented yet.',
      'carpincho habla el protocolo de Redis, así que redis-cli y go-redis funcionan contra él sin cambios. Es un proyecto para aprender, no un reemplazo de Redis. Se construyó con asistencia de IA como base para hacerlo propio, como dice su README, y todavía no hay ningún ítem del roadmap implementado.',
    ),
    role: l('Personal project, maintainer', 'Proyecto personal, mantenedor'),
    status: l('Public on GitHub, with CI', 'Público en GitHub, con CI'),
    team: null,
    stack: ['Go', 'RESP2', 'TCP', 'Docker', 'GitHub Actions'],
    metrics: [
      { value: l('256', '256'), label: l('keyspace shards, one lock each', 'shards del keyspace, un lock cada uno') },
      {
        value: l('88-97%', '88-97%'),
        label: l('of Redis 7.4.11 requests per second, without pipelining', 'de las solicitudes por segundo de Redis 7.4.11, sin pipelining'),
      },
    ],
    highlights: {
      en: [
        'A streaming RESP2 parser and writer with pipelining and inline commands, hardened with Go native fuzz tests.',
        'Strings, lists, hashes, sets, key expiry and pub/sub, with replies and error texts that match Redis.',
        'The keyspace is split into 256 shards with one lock each. Under a 16-core read-heavy mix that measured about 11 times faster than a single global lock.',
        'An append-only file with three fsync policies, group commit, a replay that tolerates a truncated tail and background compaction.',
        'Checked against the real tools: redis-cli and redis-benchmark 7.4.11, compared with Redis 7.4.11 in a like-for-like container setup.',
      ],
      es: [
        'Un parser y un writer de RESP2 en streaming, con pipelining y comandos inline, endurecidos con los fuzz tests nativos de Go.',
        'Strings, listas, hashes, sets, expiración de claves y pub/sub, con respuestas y textos de error iguales a los de Redis.',
        'El keyspace está dividido en 256 shards con un lock cada uno. Con una carga de mayoría de lecturas en 16 núcleos midió unas 11 veces más rápido que un único lock global.',
        'Un archivo append-only con tres políticas de fsync, group commit, una recuperación que tolera una cola truncada y compactación en segundo plano.',
        'Verificado con las herramientas reales: redis-cli y redis-benchmark 7.4.11, comparado con Redis 7.4.11 en contenedores en igualdad de condiciones.',
      ],
    },
    decision: {
      title: l('Shards instead of one lock', 'Shards en lugar de un solo lock'),
      body: l(
        'One global lock is simple, and it makes every command wait for the previous one. carpincho splits the keyspace into 256 shards, each with its own lock, and always takes the locks in the same order when a command touches several keys. The benchmark in the repository puts the gain at about 11 times on 16 cores.',
        'Un único lock global es simple, y hace que cada comando espere al anterior. carpincho divide el keyspace en 256 shards, cada uno con su lock, y toma los locks siempre en el mismo orden cuando un comando toca varias claves. El benchmark del repositorio ubica la ganancia en unas 11 veces con 16 núcleos.',
      ),
    },
    links: [{ kind: 'code', href: `${GH}/carpincho`, label: l('Source on GitHub', 'Código en GitHub') }],
  },

  bienal: {
    slug: 'bienal',
    title: name('Bienal del Chaco'),
    featured: false,
    period: l('2024', '2024'),
    kinds: ['web'],
    tagline: l(
      'An event management platform with real-time voting through QR codes.',
      'Una plataforma de gestión de eventos con votación en tiempo real mediante códigos QR.',
    ),
    context: l(
      'A full-stack web platform for the management of a public event, built with a team.',
      'Una plataforma web full stack para la gestión de un evento público, construida con un equipo.',
    ),
    role: l('Full stack developer, team project', 'Desarrollador full stack, proyecto en equipo'),
    status: null,
    team: l('Team project', 'Proyecto en equipo'),
    stack: ['SvelteKit', 'Node.js', 'Express', 'MySQL', 'Tailwind CSS', 'JWT', 'Cloudinary'],
    metrics: [],
    highlights: {
      en: [
        'Visitors vote in real time by scanning QR codes.',
        'JWT authentication with bcrypt password hashing.',
        'Image processing and hosting with sharp and Cloudinary, and in-memory caching to reduce query load.',
      ],
      es: [
        'Los visitantes votan en tiempo real escaneando códigos QR.',
        'Autenticación JWT con hash de contraseñas con bcrypt.',
        'Procesamiento y alojamiento de imágenes con sharp y Cloudinary, y caché en memoria para reducir la carga de consultas.',
      ],
    },
    decision: null,
    links: [],
  },

  'gis-viewer': {
    slug: 'gis-viewer',
    title: l('Web GIS viewer', 'Visor GIS web'),
    featured: false,
    period: l('2025', '2025'),
    kinds: ['web', 'data'],
    tagline: l(
      'A map viewer with layer styling, spatial queries and PDF export, on a containerised GeoServer and PostGIS stack.',
      'Un visor de mapas con estilos de capas, consultas espaciales y exportación a PDF, sobre un stack de GeoServer y PostGIS en contenedores.',
    ),
    context: l(
      'A web GIS viewer built with a team, on a GeoServer and PostGIS infrastructure containerised with Docker.',
      'Un visor GIS web construido con un equipo, sobre una infraestructura de GeoServer y PostGIS en contenedores con Docker.',
    ),
    role: l('Developer, team project', 'Desarrollador, proyecto en equipo'),
    status: null,
    team: l('Team project', 'Proyecto en equipo'),
    stack: ['React', 'OpenLayers', 'GeoServer', 'PostGIS', 'Docker'],
    metrics: [],
    highlights: {
      en: [
        'Layer management and styling.',
        'Spatial queries.',
        'A dynamic legend and PDF export.',
      ],
      es: [
        'Gestión y estilos de capas.',
        'Consultas espaciales.',
        'Leyenda dinámica y exportación a PDF.',
      ],
    },
    decision: null,
    links: [],
  },

  c45: {
    slug: 'c45',
    title: l('C4.5 from scratch', 'C4.5 desde cero'),
    featured: false,
    period: l('2026', '2026'),
    kinds: ['data', 'research'],
    tagline: l(
      'A C4.5 decision tree written without any tree library, compared with Random Forest on the UCI Heart Disease dataset.',
      'Un árbol de decisión C4.5 escrito sin ninguna biblioteca de árboles, comparado con Random Forest sobre el dataset Heart Disease de UCI.',
    ),
    context: l(
      'The artificial intelligence course project at UTN: implement the algorithm itself, then test it honestly against a reference implementation.',
      'El trabajo práctico de inteligencia artificial de la UTN: implementar el algoritmo en sí y probarlo con honestidad contra una implementación de referencia.',
    ),
    role: l('Author', 'Autor'),
    status: l('In progress. Course project at UTN FRRe.', 'En desarrollo. Trabajo práctico en la UTN FRRe.'),
    team: null,
    stack: ['Python', 'pandas', 'scikit-learn', 'pytest', 'anywidget'],
    metrics: [],
    highlights: {
      en: [
        'The tree uses gain ratio, handles numeric and nominal attributes, deals with missing values through fractional splitting and supports pessimistic-error pruning.',
        'The pipeline is developed and validated on Iris first, then pointed at Heart Disease.',
        'Experiments cover parameter sweeps, nested cross-validation and robustness to missing data.',
        'A web interface built with anywidget lets you explore the data, the tree and the comparison inside a notebook.',
        'pytest covers the tree with the Play Tennis example, Iris and property checks.',
      ],
      es: [
        'El árbol usa razón de ganancia, maneja atributos numéricos y nominales, trata los valores faltantes con reparto fraccionario y soporta poda por error pesimista.',
        'El pipeline se desarrolla y valida primero con Iris y después se aplica a Heart Disease.',
        'Los experimentos incluyen barridos de parámetros, validación cruzada anidada y robustez frente a datos faltantes.',
        'Una interfaz web hecha con anywidget permite explorar los datos, el árbol y la comparación dentro de un notebook.',
        'pytest cubre el árbol con el ejemplo Play Tennis, Iris y chequeos de propiedades.',
      ],
    },
    decision: null,
    links: [{ kind: 'code', href: `${GH}/TPI_IA_2026`, label: l('Source on GitHub', 'Código en GitHub') }],
  },

  taller: {
    slug: 'taller',
    title: l('Car repair shop system', 'Sistema para taller mecánico'),
    featured: false,
    period: l('2024', '2024'),
    kinds: ['web'],
    tagline: l(
      'A shop management web app built with Blazor and Entity Framework Core on SQL Server.',
      'Una app web de gestión de taller construida con Blazor y Entity Framework Core sobre SQL Server.',
    ),
    context: l(
      'An object-oriented design exercise that became a working web application for a car repair shop.',
      'Un ejercicio de diseño orientado a objetos que terminó siendo una aplicación web funcional para un taller mecánico.',
    ),
    role: l('Developer', 'Desarrollador'),
    status: null,
    team: null,
    stack: ['C#', '.NET', 'Blazor', 'Entity Framework Core', 'SQL Server'],
    metrics: [],
    highlights: {
      en: [
        'A web application built with Blazor and Entity Framework Core on SQL Server.',
        'The domain model lives in its own project, with an object-oriented design.',
      ],
      es: [
        'Una aplicación web construida con Blazor y Entity Framework Core sobre SQL Server.',
        'El modelo de dominio vive en su propio proyecto, con un diseño orientado a objetos.',
      ],
    },
    decision: null,
    links: [],
  },
}

export const PROJECT_LIST: Project[] = PROJECT_SLUGS.map((s) => PROJECTS[s])
/** The order of the featured grid on the home page, from the largest cell to the last row. */
export const FEATURED_ORDER: ProjectSlug[] = [
  'susi',
  'faro',
  'cheprecio',
  'climax',
  'michicho',
  'carpincho',
  'eden',
  'auctions',
  'dataleak',
  'cuentas-claras',
  'voltcare',
  'deployflow',
  'eike',
]
export const FEATURED: Project[] = FEATURED_ORDER.map((s) => PROJECTS[s])
/** LockIT! is the final degree project and has its own chapter on the home page, so the work lists leave it out. */
export const FINAL_PROJECT: Project = PROJECTS.lockit
export const REST: Project[] = PROJECT_LIST.filter((p) => !p.featured && p !== FINAL_PROJECT)

export const isSlug = (s: string): s is ProjectSlug => (PROJECT_SLUGS as readonly string[]).includes(s)

export function nextProject(slug: ProjectSlug): Project {
  const i = PROJECT_SLUGS.indexOf(slug)
  return PROJECTS[PROJECT_SLUGS[(i + 1) % PROJECT_SLUGS.length]]
}
