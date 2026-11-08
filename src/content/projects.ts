import { l } from './types'
import type { Project } from './types'
import { PROJECT_SLUGS, type ProjectSlug } from './slugs'

/**
 * Every claim below comes from the CV, the project READMEs or the code itself.
 * Where the CV credits a teammate ("with a teammate", "with a team") the copy says "we"
 * or uses a neutral subject, so it never claims more than the CV does.
 */
const GH = 'https://github.com/MaxDCoc'

export const PROJECTS: Record<ProjectSlug, Project> = {
  lockit: {
    slug: 'lockit',
    title: 'LockIT!',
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
    title: 'CrowdWisdom',
    featured: true,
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
    title: 'Climax',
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
    title: 'ChePrecio',
    featured: true,
    period: l('2026', '2026'),
    kinds: ['mobile', 'web'],
    tagline: l(
      'Photograph a supermarket label and an AI tells you whether the price is expensive, normal or cheap.',
      'Fotografiá la etiqueta de un supermercado y una IA te dice si el precio está caro, normal o barato.',
    ),
    context: l(
      'Shelf labels are the only price most shoppers see. ChePrecio reads the label with the phone camera and puts that price in context against market data.',
      'La etiqueta de la góndola es el único precio que ve la mayoría. ChePrecio lee la etiqueta con la cámara del celular y pone ese precio en contexto contra datos del mercado.',
    ),
    role: l('Full stack developer', 'Desarrollador full stack'),
    status: null,
    team: null,
    stack: ['NestJS', 'TypeORM', 'PostgreSQL', 'Supabase', 'React Native', 'Expo', 'TypeScript', 'Anthropic API', 'GitHub Actions', 'Railway'],
    metrics: [
      { value: l('3', '3'), label: l('verdicts: expensive, normal, cheap', 'veredictos: caro, normal, barato') },
      { value: l('1', '1'), label: l('photo to read a label', 'foto para leer una etiqueta') },
    ],
    highlights: {
      en: [
        'A mobile app (React Native with Expo) where you photograph a label and get a verdict compared with the market.',
        'A NestJS API with TypeORM and Passport-based JWT authentication, validating tokens against a remote JWKS.',
        'Versioned migrations and image storage on Supabase.',
        'Anthropic’s vision API extracts the product data from the photographed label.',
        'Prices are compared against Argentina’s SEPA and Precios Claros data.',
        'GitHub Actions runs continuous integration and deploys to Railway.',
      ],
      es: [
        'Una app móvil (React Native con Expo) donde fotografiás una etiqueta y recibís un veredicto comparado con el mercado.',
        'Una API en NestJS con TypeORM y autenticación JWT con Passport, que valida los tokens contra un JWKS remoto.',
        'Migraciones versionadas y almacenamiento de imágenes en Supabase.',
        'La API de visión de Anthropic extrae los datos del producto desde la etiqueta fotografiada.',
        'Los precios se comparan con los datos de SEPA y Precios Claros de Argentina.',
        'GitHub Actions corre la integración continua y despliega en Railway.',
      ],
    },
    decision: {
      title: l('Let a vision model read the label', 'Dejar que un modelo de visión lea la etiqueta'),
      body: l(
        'The app photographs the label and Anthropic’s vision API returns the product data. The backend then compares it with market prices, so the user gets one answer instead of a spreadsheet.',
        'La app fotografía la etiqueta y la API de visión de Anthropic devuelve los datos del producto. El backend los compara con los precios del mercado, así el usuario recibe una respuesta y no una planilla.',
      ),
    },
    links: [{ kind: 'code', href: `${GH}/ChePrecio`, label: l('Source on GitHub', 'Código en GitHub') }],
  },

  'la-fabiana': {
    slug: 'la-fabiana',
    title: 'La Fabiana dashboard',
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
    title: 'VoltCare Analytics',
    featured: false,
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
    title: 'Real-time auctions, DevOps',
    featured: false,
    period: l('2026', '2026'),
    kinds: ['infra', 'web'],
    tagline: l(
      'A real-time auction platform containerised, load balanced and shipped through a CI/CD pipeline.',
      'Una plataforma de subastas en tiempo real en contenedores, con balanceo de carga y un pipeline de CI/CD.',
    ),
    context: l(
      'A practice project for the DevOps course at UTN FRRe: take a real-time app and run it the way a production system is run.',
      'Un trabajo práctico de la cátedra de DevOps de la UTN FRRe: tomar una app en tiempo real y operarla como se opera un sistema en producción.',
    ),
    role: l('DevOps and backend', 'DevOps y backend'),
    status: null,
    team: null,
    stack: ['NestJS', 'Socket.IO', 'Redis', 'React', 'Docker Compose', 'Traefik', 'GitHub Actions', 'Semgrep'],
    metrics: [{ value: l('3', '3'), label: l('API replicas behind Traefik', 'réplicas de la API detrás de Traefik') }],
    highlights: {
      en: [
        'The platform is containerised with Docker Compose and scaled to three API replicas behind Traefik, with sticky sessions and health checks.',
        'Socket.IO uses the Redis adapter, and Redis keyspace notifications close auctions automatically.',
        'The GitHub Actions pipeline runs unit and end-to-end tests against a live Redis instance, static security analysis with Semgrep, and publishes Docker Hub images versioned per commit.',
      ],
      es: [
        'La plataforma está en contenedores con Docker Compose y escalada a tres réplicas de la API detrás de Traefik, con sesiones sticky y health checks.',
        'Socket.IO usa el adaptador de Redis, y las notificaciones de keyspace de Redis cierran las subastas automáticamente.',
        'El pipeline de GitHub Actions corre tests unitarios y end-to-end contra una instancia real de Redis, análisis estático de seguridad con Semgrep, y publica imágenes en Docker Hub versionadas por commit.',
      ],
    },
    decision: null,
    links: [{ kind: 'code', href: `${GH}/DevOps_Practica`, label: l('Source on GitHub', 'Código en GitHub') }],
  },

  susi: {
    slug: 'susi',
    title: 'SUSI',
    featured: false,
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
    status: l('MVP built, research ongoing', 'MVP construido, investigación en curso'),
    team: l('Research team at CInApTIC, UTN FRRe', 'Equipo de investigación del CInApTIC, UTN FRRe'),
    stack: ['Python', 'Django', 'React', 'ECharts', 'PostgreSQL', 'Supabase', 'Docker'],
    metrics: [{ value: l('18', '18'), label: l('publications reviewed to shape the design', 'publicaciones revisadas para dar forma al diseño') }],
    highlights: {
      en: [
        'The research team selected me to design and build the MVP of SUSI, a sustainability-indicator management platform for UTN.',
        'The model follows one path: practice, indicator, measurement, evidence, validation, dashboard.',
        'It is based on Green Software principles, and measures the software’s own footprint with the Software Carbon Intensity (SCI) metric.',
        'A Django and Django REST Framework backend with audit history and object-level permissions, a React and ECharts frontend, PostgreSQL on Supabase, deployed with Docker.',
        'The design builds on a review of 18 international publications on digital sustainability management in universities, done with another fellow.',
      ],
      es: [
        'El equipo de investigación me eligió para diseñar y construir el MVP de SUSI, una plataforma de gestión de indicadores de sostenibilidad para la UTN.',
        'El modelo sigue un solo camino: práctica, indicador, medición, evidencia, validación, tablero.',
        'Se basa en principios de Green Software y mide la huella del propio software con la métrica Software Carbon Intensity (SCI).',
        'Backend en Django y Django REST Framework con historial de auditoría y permisos por objeto, frontend en React y ECharts, PostgreSQL en Supabase, desplegado con Docker.',
        'El diseño parte de una revisión de 18 publicaciones internacionales sobre la gestión digital de la sostenibilidad en universidades, hecha junto con otro becario.',
      ],
    },
    decision: null,
    links: [{ kind: 'code', href: `${GH}/SUSI`, label: l('Source on GitHub', 'Código en GitHub') }],
  },

  bienal: {
    slug: 'bienal',
    title: 'Bienal del Chaco',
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
    title: 'Web GIS viewer',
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
    title: 'C4.5 from scratch',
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
    title: 'Car repair shop system',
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
export const FEATURED: Project[] = PROJECT_LIST.filter((p) => p.featured)
/** LockIT! is the final degree project and has its own chapter on the home page, so the work lists leave it out. */
export const FINAL_PROJECT: Project = PROJECTS.lockit
export const REST: Project[] = PROJECT_LIST.filter((p) => !p.featured && p !== FINAL_PROJECT)

export const isSlug = (s: string): s is ProjectSlug => (PROJECT_SLUGS as readonly string[]).includes(s)

export function nextProject(slug: ProjectSlug): Project {
  const i = PROJECT_SLUGS.indexOf(slug)
  return PROJECTS[PROJECT_SLUGS[(i + 1) % PROJECT_SLUGS.length]]
}
