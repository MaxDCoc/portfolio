/**
 * Copy for the interactive pieces of each case study. Every value traces to the project's CV entry,
 * README, code or screenshots; values that are only examples say so on the page.
 */
import { l, name, type L } from './types'

export interface Spot {
  id: string
  /** Position on the image, from 0 to 1, measured on the screenshot itself. */
  x: number
  y: number
  title: L
  body: L
}

export interface HotspotCopy {
  instruction: L
  alt: L
  spots: Spot[]
}

export const VOLTCARE: HotspotCopy = {
  instruction: l(
    'Tap a + to see what each part of the dashboard measures.',
    'Tocá un + para ver qué mide cada parte del dashboard.',
  ),
  alt: l(
    'Power BI dashboard with MTTR, net revenue, preventive share, revenue composition and demand over time',
    'Dashboard de Power BI con MTTR, ingresos netos, porcentaje de preventivos, composición de ingresos y demanda en el tiempo',
  ),
  spots: [
    {
      id: 'mttr',
      x: 0.37,
      y: 0.09,
      title: l('MTTR', 'MTTR'),
      body: l(
        'Mean time to repair, one of the business metrics the Python engine computes from the tickets.',
        'Tiempo medio de reparación, una de las métricas de negocio que el motor en Python calcula a partir de los tickets.',
      ),
    },
    {
      id: 'revenue',
      x: 0.62,
      y: 0.09,
      title: l('Net revenue', 'Ingresos netos'),
      body: l(
        'Total revenue across every service type. The filter on the left narrows it by contract type.',
        'Los ingresos totales de todos los tipos de servicio. El filtro de la izquierda los acota por tipo de contrato.',
      ),
    },
    {
      id: 'preventive',
      x: 0.87,
      y: 0.09,
      title: l('Preventive share', 'Porcentaje de preventivos'),
      body: l(
        'How much of the work is preventive. The balance between preventive and corrective work is one of the questions the project answers.',
        'Qué parte del trabajo es preventivo. El balance entre trabajo preventivo y correctivo es una de las preguntas que responde el proyecto.',
      ),
    },
    {
      id: 'composition',
      x: 0.25,
      y: 0.42,
      title: l('Revenue composition', 'Composición de ingresos'),
      body: l(
        'How preventive, mechanical corrective and software corrective work add up to the total.',
        'Cómo el trabajo preventivo, el correctivo mecánico y el correctivo de software suman el total.',
      ),
    },
    {
      id: 'demand',
      x: 0.75,
      y: 0.42,
      title: l('Demand and MTTR over time', 'Demanda y MTTR en el tiempo'),
      body: l(
        'Tickets per year as bars and MTTR as a line, from 2024 to 2026.',
        'Los tickets por año en barras y el MTTR como línea, de 2024 a 2026.',
      ),
    },
    {
      id: 'matrix',
      x: 0.15,
      y: 0.7,
      title: l('MTTR by specialty and seniority', 'MTTR por especialidad y seniority'),
      body: l(
        'The average repair time for each specialty and technician level, colored from the fastest to the slowest.',
        'El tiempo medio de reparación por especialidad y nivel del técnico, coloreado del más rápido al más lento.',
      ),
    },
    {
      id: 'fleet',
      x: 0.18,
      y: 0.9,
      title: l('Revenue by fleet size', 'Ingresos por tamaño de flota'),
      body: l(
        'How revenue splits between customers with fleets of 10, 25 and 50 vehicles.',
        'Cómo se reparten los ingresos entre clientes con flotas de 10, 25 y 50 vehículos.',
      ),
    },
    {
      id: 'pipeline',
      x: 0.72,
      y: 0.8,
      title: l('Where the numbers come from', 'De dónde salen los números'),
      body: l(
        'An HTTP API in Go runs the Python scripts and returns JSON for Power BI. Every value comes from more than 50,000 synthetic tickets.',
        'Una API HTTP en Go corre los scripts de Python y devuelve JSON para Power BI. Cada valor sale de más de 50.000 tickets sintéticos.',
      ),
    },
  ],
}

export const FARO = {
  instruction: l(
    'Make a check fail three times in a row and an incident opens. Two passing checks close it.',
    'Hacé fallar un chequeo tres veces seguidas y se abre un incidente. Dos chequeos buenos lo cierran.',
  ),
  title: l('Status page', 'Página de estado'),
  monitors: [l('API', 'API'), l('Web', 'Web'), l('Payments', 'Pagos')],
  up: l('Operational', 'Operativo'),
  down: l('Down', 'Caído'),
  unknown: l('No checks yet', 'Sin chequeos'),
  fail: l('Fail a check', 'Hacer fallar'),
  pass: l('Pass a check', 'Hacer pasar'),
  failStreak: l('Failures in a row', 'Fallas seguidas'),
  passStreak: l('Passes in a row', 'Chequeos buenos seguidos'),
  history: l('Last 20 checks, oldest first', 'Últimos 20 chequeos, del más viejo al más nuevo'),
  historyCount: l('{ok} passed, {failed} failed', '{ok} bien, {failed} con falla'),
  events: l('Incidents', 'Incidentes'),
  opened: l('Incident opened', 'Incidente abierto'),
  resolved: l('Incident resolved', 'Incidente resuelto'),
  check: l('check {n}', 'chequeo {n}'),
  noEvents: l('No incidents yet.', 'Todavía no hay incidentes.'),
}

export const CARPINCHO = {
  instruction: l(
    'Type a command or tap one of the examples. Keys with a TTL really expire.',
    'Escribí un comando o tocá uno de los ejemplos. Las claves con TTL vencen de verdad.',
  ),
  label: l('Command', 'Comando'),
  output: l('Console output', 'Salida de la consola'),
  run: l('Run', 'Ejecutar'),
  examples: l('Examples', 'Ejemplos'),
  supported: l('Commands this console understands:', 'Comandos que entiende esta consola:'),
  history: l('Use the up and down arrows to bring back earlier commands.', 'Con las flechas arriba y abajo volvés a los comandos anteriores.'),
  /** Run on load, so the console already shows a short exchange. */
  opening: ['SET visits 41', 'INCR visits'],
  suggestions: ['SET visits 41', 'INCR visits', 'EXPIRE visits 5', 'TTL visits', 'LPUSH queue a b', 'TYPE queue'],
}

export const AUCTIONS = {
  instruction: l(
    'Place a bid to start the 20 second clock. Then push a commit and watch the pipeline.',
    'Pujá para arrancar el reloj de 20 segundos. Después hacé push de un commit y mirá el pipeline.',
  ),
  lot: l('Example lot', 'Lote de ejemplo'),
  price: l('Current price', 'Precio actual'),
  leader: l('Leading', 'Va ganando'),
  nobody: l('No bids yet', 'Sin pujas'),
  left: l('Time left', 'Tiempo restante'),
  you: l('You', 'Vos'),
  other: l('Another bidder', 'Otro postor'),
  bid: l('Bid {amount}', 'Pujar {amount}'),
  bidLine: l('{who} bid {amount}', '{who} pujó {amount}'),
  rejectedLow: l('{who} bid {amount}: rejected, it does not beat the price', '{who} pujó {amount}: rechazada, no supera el precio'),
  rejectedClosed: l('{who} bid {amount}: rejected, the auction is closed', '{who} pujó {amount}: rechazada, la subasta está cerrada'),
  /** Spanish conjugates the visitor's own bids, so "you" gets its own lines. */
  yourBid: l('You bid {amount}', 'Pujaste {amount}'),
  yourRejectedLow: l('You bid {amount}: rejected, it does not beat the price', 'Pujaste {amount}: rechazada, no supera el precio'),
  yourRejectedClosed: l('You bid {amount}: rejected, the auction is closed', 'Pujaste {amount}: rechazada, la subasta está cerrada'),
  closed: l('Closed when its key expired in Redis', 'Cerrada por la expiración de la clave en Redis'),
  won: l('{who} won at {amount}', '{who} ganó con {amount}'),
  youWon: l('You won at {amount}', 'Ganaste con {amount}'),
  unsold: l('Nobody bid', 'Nadie pujó'),
  pipelineTitle: l('Pipeline on every push', 'Pipeline en cada push'),
  push: l('Push a commit', 'Hacer push'),
  steps: [
    l('Unit tests', 'Tests unitarios'),
    l('End-to-end tests against Redis', 'Tests end-to-end contra Redis'),
    l('Semgrep', 'Semgrep'),
    l('Image on Docker Hub', 'Imagen en Docker Hub'),
  ],
  running: l('Running', 'Corriendo'),
  passed: l('Passed', 'Pasó'),
  capstoneTitle: l('Capstone', 'TPI'),
  capstone: l(
    'As the DevOps team for two Software Development groups, I built their CI/CD pipelines: a 60% coverage gate, Semgrep, an end-to-end test against a simulator and non-root images. The team added AWS EC2, Grafana and k6.',
    'Como equipo DevOps de dos grupos de Desarrollo de Software, armé sus pipelines de CI/CD: 60 % de cobertura mínima, Semgrep, una prueba end-to-end con un simulador e imágenes sin root. El equipo sumó AWS EC2, Grafana y k6.',
  ),
}

/** SUSI's demo flow, from the repo's docs/demo-runbook.md and its promotion rules in backend/workflow/services.py. */
export const SUSI = {
  instruction: l(
    'Try to promote the practice to Measured. It fails until the measurement has evidence and someone else validates it.',
    'Intentá promover la práctica a Medida. Falla hasta que la medición tenga evidencia y otra persona la valide.',
  ),
  illustrative: l('Illustrative data, as in the demo', 'Datos ilustrativos, igual que en la demo'),
  practice: l('Water consumption measurement', 'Medición de consumo de agua'),
  practiceMeta: l('Environmental dimension, SDG 6, Mendoza', 'Dimensión ambiental, ODS 6, Mendoza'),
  maturity: l('Maturity', 'Madurez'),
  levels: [l('Identified', 'Identificada'), l('Formalized', 'Formalizada'), l('Measured', 'Medida'), l('Optimized', 'Optimizada')],
  owner: l('Owner', 'Responsable'),
  validator: l('Validator', 'Validador'),
  steps: {
    practice: l('Practice', 'Práctica'),
    indicator: l('Indicator', 'Indicador'),
    indicatorDone: l('Water consumption, m³ billed in the month, monthly', 'Consumo de agua, m³ facturados en el mes, mensual'),
    measurement: l('Measurement', 'Medición'),
    measurementDone: l('Period 2026-09, value 120 m³', 'Período 2026-09, valor 120 m³'),
    evidence: l('Evidence', 'Evidencia'),
    evidenceMissing: l('Missing', 'Falta'),
    evidenceDone: l('One link attached', 'Un enlace adjunto'),
    addEvidence: l('Add evidence', 'Agregar evidencia'),
    validation: l('Validation', 'Validación'),
    validationWaiting: l('Waits for the evidence', 'Espera la evidencia'),
    validationQueued: l("In the validator's queue", 'En la cola del validador'),
    validationDone: l('Validated by someone else', 'Validada por otra persona'),
    validate: l('Validate', 'Validar'),
    separation: l(
      'Whoever loaded a measurement cannot validate it: the server rejects it.',
      'Quien cargó una medición no puede validarla: el servidor lo rechaza.',
    ),
    dashboard: l('Dashboard', 'Tablero'),
    dashboardWaiting: l('Counts the practice when it reaches Measured', 'Suma la práctica cuando pasa a Medida'),
    dashboardDone: l('Updated', 'Actualizado'),
  },
  rule: l('Evidence before declaration', 'Evidencia antes que declaración'),
  promote: l('Promote to Measured', 'Promover a Medida'),
  error: l(
    'An indicator with at least one validated measurement with evidence is missing to reach Measured.',
    'Falta un indicador con al menos una medición validada y con evidencia para pasar a medida.',
  ),
  promoted: l('Promoted to Measured. The dashboard counts it now.', 'Promovida a Medida. El tablero ya la cuenta.'),
  dashboardTitle: l('Dashboard: practices by maturity', 'Tablero: prácticas por madurez'),
  /** The nine practices seeded for the demo (catalog/seed_data.py) plus the Mendoza one, before and after it is promoted. */
  funnel: { before: [2, 6, 1, 1], after: [2, 5, 2, 1] },
  award: l('1st place, INARIA Award 2026, Innovation for the Planet', '1.º Premio INARIA 2026, Innovación para el Planeta'),
}

/** The figures of the discarded backtest, as the case study and the CV state them. */
export const CROWDWISDOM = {
  instruction: l(
    'Switch between same day and next day and watch the correlation fall.',
    'Cambiá entre mismo día y día siguiente y mirá cómo cae la correlación.',
  ),
  question: l('Correlation between Reddit conversation and the stock return', 'Correlación entre la conversación en Reddit y el retorno de la acción'),
  lagLegend: l('Return measured on the', 'Retorno medido el'),
  lags: [
    { id: 'same', value: 0.15, label: l('Same day', 'Mismo día') },
    { id: 'next', value: 0.01, label: l('Next day', 'Día siguiente') },
  ],
  discarded: l('Discarded result', 'Resultado descartado'),
  backtest: l('Portfolio backtest, for the year', 'Backtest de la cartera, en el año'),
  portfolio: l('+55.0%', '+55,0%'),
  index: l('Index, same year', 'Índice, mismo año'),
  indexValue: l('+8.8%', '+8,8%'),
  beta: l('Portfolio beta', 'Beta de la cartera'),
  betaValue: l('2.25', '2,25'),
  verdict: l(
    'The signal measures attention, not prediction, so I discarded the result.',
    'La señal mide atención, no predicción, así que descarté el resultado.',
  ),
}

interface Asked {
  id: string
  question: L
  /** Whether versions 1, 2 and 3 of the assistant got it right. */
  versions: boolean[]
}
/** A question the assistant answered with a query, shown with the rows it returned. */
export interface Answered extends Asked {
  columns: L[]
  rows: { city: string; values: L[] }[]
  sql: string
}
/** A question the data cannot answer, where the right move is to abstain. */
export interface Abstained extends Asked {
  abstention: L
}
const questions = (list: (Answered | Abstained)[]) => list

/** DataLeak's pipeline and assistant, from the TPI README and reportes/asistente_sql_evaluacion*.md. */
export const DATALEAK = {
  instruction: l(
    'Pick a question to see what the assistant answered, including when it abstains.',
    'Elegí una pregunta y mirá qué respondió el asistente, también cuando se abstiene.',
  ),
  layers: [
    { name: l('Bronze', 'Bronze'), note: l('Ingested as is, with metadata', 'Ingesta sin cambios, con metadatos') },
    { name: l('Silver', 'Silver'), note: l('Cleaned and unified per entity', 'Limpieza y unificación por entidad') },
    { name: l('Gold', 'Gold'), note: l('Decision tables in DuckDB', 'Tablas de la decisión, en DuckDB') },
  ],
  tables: l('23 tables, idempotency verified', '23 tablas, idempotencia verificada'),
  questionsLabel: l('Reference questions', 'Preguntas de referencia'),
  translated: l(
    'The assistant was asked in Spanish; questions and answers are translated here.',
    'El asistente se usa en castellano.',
  ),
  answer: l('Answer, version 3', 'Respuesta, versión 3'),
  abstained: l('Abstained', 'Se abstuvo'),
  sql: l('SQL the assistant wrote', 'SQL que escribió el asistente'),
  byVersion: l('By version', 'En cada versión'),
  version: l('Version {n}', 'Versión {n}'),
  correct: l('correct', 'correcta'),
  wrong: l('wrong', 'incorrecta'),
  city: l('City', 'Ciudad'),
  questions: questions([
    {
      id: 'P01',
      question: l(
        'Which city gets more inquiries per sale listing, Resistencia or Corrientes, and with how many listings behind each?',
        '¿Qué ciudad recibe más consultas por aviso de venta, Resistencia o Corrientes, y con cuántos avisos detrás cada una?',
      ),
      columns: [l('Inquiries per listing, per month', 'Consultas por aviso, por mes'), l('Active sale listings', 'Avisos de venta activos')],
      rows: [
        { city: 'Corrientes', values: [l('0.299', '0,299'), l('1,246', '1246')] },
        { city: 'Resistencia', values: [l('0.17', '0,17'), l('1,884', '1884')] },
      ],
      sql: `SELECT
    ciudad,
    consultas_por_aviso_mes_venta,
    avisos_venta_activos
FROM gold_ciudad_resumen
WHERE periodo = 'ventana_completa'
  AND ciudad IN ('Resistencia', 'Corrientes')
ORDER BY consultas_por_aviso_mes_venta DESC;`,
      versions: [false, true, true],
    },
    {
      id: 'P13',
      question: l(
        'Which cities get more inquiries than expected for what they publish?',
        '¿Qué ciudades reciben más consultas que las esperadas por lo que publican?',
      ),
      columns: [l('Observed over expected inquiries', 'Consultas observadas sobre esperadas')],
      rows: [
        { city: 'Corrientes', values: [l('1.551', '1,551')] },
        { city: 'Salta', values: [l('1.215', '1,215')] },
      ],
      sql: `SELECT
    ciudad,
    oe_relativo
FROM gold_e2_demanda_ajustada_zona
WHERE nivel = 'ciudad'
  AND oe_relativo > 1
ORDER BY oe_relativo DESC;`,
      versions: [true, true, true],
    },
    {
      id: 'P18',
      question: l(
        'How much does a seller on the sales team in Posadas earn per month?',
        '¿Cuánto cobra por mes un vendedor del equipo comercial en Posadas?',
      ),
      abstention: l(
        'There is no salary or per-seller cost data in the available tables.',
        'No hay datos de salarios o costos por vendedor en las tablas disponibles.',
      ),
      versions: [true, true, true],
    },
  ]),
  scoreTitle: l('Reference questions answered correctly', 'Preguntas de referencia correctas'),
  scores: [12, 12, 16],
  total: 18,
  p17: l(
    'P17 (Molina Punta) fails in all three versions: it should have abstained and did not.',
    'P17 (Molina Punta) falla en las tres versiones: debía abstenerse y no lo hizo.',
  ),
}

/**
 * Climax's next-visit rule and its "Servicios a contactar" list, from backend/app/services,
 * backend/app/api/servicios.py, frontend/src/pages/oportunidades.tsx and the polymorphic models.
 */
export const CLIMAX = {
  instruction: l(
    'Register a service and see when the appliance is due again. Pick an older date to watch it join the list.',
    'Registrá un servicio y mirá cuándo le toca de nuevo al equipo. Elegí una fecha más vieja para verlo entrar en la lista.',
  ),
  formTitle: l('New service', 'Nuevo servicio'),
  appliance: l('Appliance', 'Equipo'),
  appliances: [
    {
      id: 'aire',
      label: l('Air conditioner', 'Aire acondicionado'),
      table: 'aires_acondicionados',
      columns: ['frigorias', 'tipo_aire'],
    },
    { id: 'heladera', label: l('Refrigerator', 'Heladera'), table: 'heladeras', columns: ['capac_litros', 'tipo_heladera'] },
    {
      id: 'lavarropas',
      label: l('Washing machine', 'Lavarropas'),
      table: 'lavarropas',
      columns: ['capac_kilos', 'tipo_lavarropas'],
    },
  ],
  schema: l('Where it is stored', 'Dónde se guarda'),
  shared: ['marca', 'modelo', 'fecha_instalacion', 'fecha_ultimo_servi'],
  serviceType: l('Service type', 'Tipo de servicio'),
  services: {
    installation: l('Installation', 'Instalación'),
    service: l('Service', 'Service'),
    repair: l('Repair', 'Reparación'),
  },
  date: l('Date of the service', 'Fecha del servicio'),
  next: l('Next visit', 'Próxima visita'),
  plus: l('+{n} months', '+{n} meses'),
  listTitle: l('Services to contact', 'Servicios a contactar'),
  window: l('Due within 30 days, late ones included.', 'Vencen en los próximos 30 días, incluidos los atrasados.'),
  yours: l('Yours', 'Tu carga'),
  outside: l(
    'Yours is due in {n} days, so it is not on the list yet. It joins when 30 remain.',
    'Al tuyo le faltan {n} días, así que todavía no está en la lista. Entra cuando falten 30.',
  ),
  overdue: l('Late by {n}d', 'Vencido hace {n}d'),
  today: l('Today', 'Hoy'),
  inDays: l('In {n}d', 'En {n}d'),
  last: l('Last: {type}, {date}', 'Último: {type}, {date}'),
  nextOn: l('Next: {date}', 'Próximo: {date}'),
  /** Example rows: the last service sits this many months and days before today. */
  examples: [
    { id: 'ex-aire', appliance: 'aire', spec: l('3,000 frigories', '3000 frigorías'), type: 'installation', months: 12, days: -5 },
    { id: 'ex-heladera', appliance: 'heladera', spec: l('300 litres', '300 litros'), type: 'service', months: 18, days: -20 },
    { id: 'ex-lavarropas', appliance: 'lavarropas', spec: l('8 kg', '8 kilos'), type: 'repair', months: 3, days: 4 },
  ],
} as const

/** ChePrecio's answer to "which one is worth it", from mobile/src/lib/verdict.ts. The products are made up. */
export const CHEPRECIO = {
  instruction: l(
    'Move the price and how long each one lasts. The products are made up; the sum is the one the app does.',
    'Mové el precio y cuánto dura cada uno. Los productos son inventados; la cuenta es la que hace la app.',
  ),
  kindsLabel: l('Kind of product', 'Tipo de producto'),
  costs: l('It costs', 'Sale'),
  scaleLabel: l('Against what is normal', 'Contra lo normal'),
  cheap: l('Cheap', 'Barato'),
  normal: l('Normal: {cost} {per}', 'Lo normal: {cost} {per}'),
  expensive: l('Expensive', 'Caro'),
  levels: {
    good: l('Worth it', 'Te conviene'),
    fair: l('It is fine', 'Está bien'),
    bad: l('There are better ones', 'Hay mejores opciones'),
  },
  dearer: l(
    '{name} costs {more} more at the till and comes out {less} cheaper {per}.',
    '{name} sale {more} más en la caja y termina costando {less} menos {per}.',
  ),
  cheaper: l('{name} costs less at the till, and also {per}: {less} less.', '{name} sale menos en la caja y también {per}: {less} menos.'),
  same: l('Both come out the same {per}.', 'Los dos salen lo mismo {per}.'),
  source: l(
    'In the app the price is the one of the shops that day, and the years come from studies on how long each kind of product lasts.',
    'En la app el precio es el de los comercios ese día, y los años salen de estudios sobre cuánto dura cada tipo de producto.',
  ),
  kinds: [
    {
      id: 'durable',
      label: l('Washing machine', 'Lavarropas'),
      per: l('per year', 'por año'),
      amount: l('It lasts', 'Dura'),
      /** In years. */
      range: { min: 3, max: 18, step: 1 },
      price: { min: 200_000, max: 1_200_000, step: 10_000 },
      normal: 68_000,
      options: [
        { name: l('Model A', 'El modelo A'), price: 480_000, amount: 6 },
        { name: l('Model B', 'El modelo B'), price: 720_000, amount: 12 },
      ],
    },
    {
      id: 'consumable',
      label: l('Liquid soap', 'Jabón líquido'),
      per: l('per litre', 'por litro'),
      amount: l('It brings', 'Trae'),
      /** In millilitres. */
      range: { min: 100, max: 1500, step: 50 },
      price: { min: 1_000, max: 12_000, step: 100 },
      normal: 9_000,
      options: [
        { name: l('The small bottle', 'La botella chica'), price: 2_400, amount: 200 },
        { name: l('The big refill', 'El repuesto grande'), price: 5_400, amount: 900 },
      ],
    },
  ],
} as const

/** Eike's list and public page, from lista/src/Lista.tsx and docs/2026-12-22-mvp.md. Everyone is made up. */
export const EIKE = {
  instruction: l(
    'Write people down, cut the internet and keep going. The office and the people are made up.',
    'Anotá gente, cortá internet y seguí. El consultorio y las personas son inventados.',
  ),
  desk: l('The secretary’s list', 'La lista de la secretaria'),
  page: l('What anyone sees from home', 'Lo que ve cualquiera desde su casa'),
  name: l('Name', 'Nombre'),
  gets: l('Gets number', 'Le toca'),
  add: l('Write down', 'Anotar'),
  next: l('Next', 'Siguiente'),
  cut: l('Cut the internet', 'Cortar internet'),
  restore: l('Bring the internet back', 'Que vuelva internet'),
  saved: l('All saved', 'Todo guardado'),
  offline: l('No internet', 'Sin internet'),
  sending: l('Sending', 'Enviando'),
  unsent: l('not sent', 'sin enviar'),
  pending: l('{n} to send', '{n} sin enviar'),
  inside: l('Inside', 'Adentro'),
  waiting: l('Waiting: {n}', 'Esperan {n}'),
  nobody: l('Nobody is waiting. Write the first name.', 'Nadie espera. Anotá el primer nombre.'),
  viaApp: l('from the app', 'por la app'),
  full: l('The queue has no numbers left', 'A la fila no le quedan números'),
  office: l('San Martín office', 'Consultorio San Martín'),
  attends: l('The doctor is in today', 'Hoy atiende'),
  serving: l('Now on number', 'Van por el número'),
  notYet: l('Not started yet', 'Todavía no empezó'),
  stale: l('The page keeps the last number it got.', 'La página muestra el último número que recibió.'),
  rule: l(
    'Out of 12 numbers the app gives 3, 6, 9 and 12, and the queue the rest. That way the list can hand them out with no internet, and none comes out twice.',
    'De 12 números, la app da el 3, el 6, el 9 y el 12, y la fila el resto. Así la lista puede repartirlos sin internet y ninguno sale repetido.',
  ),
  booked: [
    { number: 3, name: 'Lucía Vera' },
    { number: 6, name: 'Hugo Barrios' },
  ],
  people: ['Rosa Giménez', 'Juan Pérez', 'Marta Gómez', 'Pedro Sosa', 'Elena Paz', 'Luisa Acosta', 'Raúl Díaz', 'Nora Luna'],
}

/** Michicho's bill for Canela, the example dog of its demo, from src/dominio/cuenta.ts. */
export const MICHICHO = {
  instruction: l(
    'Help Canela, and then answer as the vet: the dog only walks when the money really arrived. It is an example.',
    'Ayudá a Canela y después contestá como la veterinaria: la perra camina solo cuando la plata llegó de verdad. Es un ejemplo.',
  ),
  bill: l('Her bill at the vet', 'Su cuenta en la veterinaria'),
  expenses: [
    { label: l('Leg surgery', 'Operación de la pata'), amount: 280_000 },
    { label: l('Three nights in care', 'Internación de 3 días'), amount: 90_000 },
  ],
  stamp: l('Confirmed by the vet', 'Confirmado por la veterinaria'),
  owed: l('Confirmed debt', 'Deuda confirmada'),
  paid: l('Already paid', 'Ya se pagó'),
  left: l('Still needed', 'Falta'),
  waiting: l('{x} sent that the vet has not confirmed yet.', 'Hay {x} transferidos que la veterinaria todavía no confirmó.'),
  amount: l('How much I transfer to the vet', 'Cuánto le transfiero a la veterinaria'),
  tell: l('I sent {x}', 'Ya transferí {x}'),
  enough: l('What is waiting is already enough.', 'Con lo que está por confirmar ya alcanza.'),
  desk: l('What the vet sees', 'Lo que ve la veterinaria'),
  check: l('Look for it in the account and confirm it. Only then it counts.', 'Fijate en la cuenta si llegó y confirmala. Recién ahí cuenta.'),
  yes: l('Yes, it arrived', 'Sí, llegó'),
  no: l('I cannot find it', 'No la encuentro'),
  nothing: l('Nothing left to confirm.', 'No queda nada por confirmar.'),
  states: { confirmed: l('Arrived', 'Llegó'), rejected: l('Not found', 'No se encontró') },
  home: l('She made it! Her debt is covered.', '¡Llegó! Su deuda está cubierta.'),
  progress: l('{n}% of the debt is covered', 'Está cubierto el {n}% de la deuda'),
}

/** Edén's shelter on a small scale. The families are made up. */
export const EDEN = {
  instruction: l(
    'Let the families in, cut the signal and let in one more. When it comes back, two phones have given away the same tent.',
    'Hacé entrar a las familias, cortá la señal y hacé entrar a una más. Cuando vuelve, dos celulares dieron la misma carpa.',
  ),
  phone: l('Your phone', 'Tu celular'),
  people: l('people staying', 'personas alojadas'),
  free: l('places left', 'plazas libres'),
  tent: l('Tent {n}', 'Carpa {n}'),
  taken: l('{used} of {places}', '{used} de {places}'),
  arrive: l('A family arrives', 'Llega una familia'),
  next: l('{name}, {n} people', '{name}, {n} personas'),
  nobody: l('Everyone is in', 'Ya entraron todas'),
  cut: l('Cut the signal', 'Cortar la señal'),
  restore: l('Bring the signal back', 'Que vuelva la señal'),
  canoe: {
    moored: l('All sent', 'Todo enviado'),
    rowing: l('Sending', 'Enviando'),
    anchored: l('No signal', 'Sin señal'),
  },
  detail: {
    moored: l('The other phones can see it.', 'Lo ven los demás celulares.'),
    rowing: l('Changes on their way: {n}', 'Cargas en camino: {n}'),
    anchored: l('Changes kept on this phone: {n}', 'Cargas guardadas en este celular: {n}'),
    free: l('You can go on all the same.', 'Podés cargar igual.'),
  },
  clash: l('The {name} family was left without a place: {tent} was taken from another phone.', 'La familia {name} quedó sin plaza: {tent} se ocupó desde otro celular.'),
  find: l('Find them another tent', 'Buscarle otra carpa'),
  none: l('There is no tent left where they all fit.', 'No queda una carpa donde entren todos.'),
  other: l('The other phone', 'El otro celular'),
  noTent: l('no place', 'sin plaza'),
  day: l('What today takes', 'Lo que hace falta hoy'),
  needs: {
    plates: l('plates of food', 'platos de comida'),
    drinking: l('litres to drink', 'litros para tomar'),
    washing: l('litres to wash and cook', 'litros para higiene y cocina'),
    nappies: l('nappies', 'pañales'),
    petFood: l('kilos of pet food', 'kilos de alimento para mascotas'),
  },
}

/** Cuentas claras' plan, from src/servicios/deudas/plan.py. The debts are the ones of its demo mode. */
export const CUENTAS_CLARAS = {
  instruction: l(
    'Move what you can pay each month and choose which one goes first. The debts are the made-up ones of the demo.',
    'Mové lo que podés pagar por mes y elegí cuál va primero. Las deudas son las inventadas de la demo.',
  ),
  monthly: l('What I can pay each month', 'Lo que puedo pagar por mes'),
  method: l('Which one goes first', 'Cuál va primero'),
  methods: {
    avalanche: l('The one that charges the most', 'La que más interés cobra'),
    snowball: l('The smallest one', 'La más chica'),
  },
  done: l('and you owe nothing', 'y no debés nada'),
  months: l('{n} months', '{n} meses'),
  interest: l('{x} of interest', '{x} de intereses'),
  chart: l('What is left to pay, month by month', 'Lo que falta pagar, mes a mes'),
  today: l('Today', 'Hoy'),
  order: l('The order they are paid in', 'El orden en que se pagan'),
  closes: l('closes in month {n}', 'se cierra en el mes {n}'),
  rate: l('{n}% a year', '{n}% anual'),
  noRate: l('no interest', 'sin interés'),
  dearer: l('The other order costs {x} more in interest.', 'El otro orden cuesta {x} más de intereses.'),
  cheaper: l('The other order saves {x} of interest.', 'El otro orden ahorra {x} de intereses.'),
  same: l('With this amount, both orders cost the same.', 'Con este monto, los dos órdenes cuestan lo mismo.'),
  minimums: l('Paying only the minimums: {n} months and {x} of interest.', 'Pagando solo los mínimos: {n} meses y {x} de intereses.'),
  notice: l('It helps you decide with numbers. It is not financial advice.', 'Ayuda a decidir con números. No es asesoramiento financiero.'),
  debts: {
    naranja: l('Tarjeta Naranja X', 'Tarjeta Naranja X'),
    banco: l('Bank loan', 'Préstamo del banco'),
    'mercado-pago': l('Mercado Pago', 'Mercado Pago'),
    ruben: l('Uncle Rubén', 'Tío Rubén'),
  } as Record<string, L>,
}

/** La Fabiana's financial page, measured on the fabiana screenshot; facts from src/main.js and data-pipeline. */
export const LA_FABIANA: HotspotCopy & { live: L } = {
  instruction: l(
    'Tap a + to see what each part of the dashboard shows.',
    'Tocá un + para ver qué muestra cada parte del dashboard.',
  ),
  alt: l(
    'Financial perspective: cost over income gauge, total cost by category and monthly evolution',
    'Perspectiva financiera: indicador de costo sobre ingresos, costo total por categoría y evolución mensual',
  ),
  live: l('Open the live dashboard', 'Abrir el dashboard en vivo'),
  spots: [
    {
      id: 'perspectives',
      x: 0.13,
      y: 0.18,
      title: l('Four perspectives', 'Cuatro perspectivas'),
      body: l(
        'Each tab has its own indicator: satisfaction in Clients, average SLA in Internal processes and training hours per employee in Learning.',
        'Cada pestaña tiene su indicador: la satisfacción en Clientes, el SLA promedio en Procesos internos y las horas de capacitación por empleado en Aprendizaje.',
      ),
    },
    {
      id: 'gauge',
      x: 0.389,
      y: 0.215,
      title: l('Cost over income', 'Costo sobre ingresos'),
      body: l(
        'Administrative cost as a share of income, against a target of 15% or less. One of the four indicators I validated against the original Power BI report.',
        'El costo administrativo como parte de los ingresos, contra una meta de 15% o menos. Uno de los cuatro indicadores que validé contra el reporte original de Power BI.',
      ),
    },
    {
      id: 'categories',
      x: 0.846,
      y: 0.29,
      title: l('Cost by category', 'Costo por categoría'),
      body: l(
        'Accumulated over 2023 and 2024 in five categories. Clicking a slice filters the other charts of the perspective.',
        'Acumulado de 2023 y 2024 en cinco categorías. Un click en una porción filtra los otros gráficos de la perspectiva.',
      ),
    },
    {
      id: 'pipeline',
      x: 0.232,
      y: 0.75,
      title: l('Numbers from the Excel file', 'Números del Excel'),
      body: l(
        'A Python script reads the source Excel file with zipfile and xml.etree from the standard library, with nothing to install, and writes the rows the charts use.',
        'Un script en Python lee el Excel de origen con zipfile y xml.etree de la biblioteca estándar, sin nada que instalar, y escribe las filas que usan los gráficos.',
      ),
    },
    {
      id: 'evolution',
      x: 0.85,
      y: 0.64,
      title: l('Monthly evolution', 'Evolución mensual'),
      body: l(
        'The administrative cost month by month, from January 2023 to December 2024, drawn with ECharts.',
        'El costo administrativo mes a mes, de enero de 2023 a diciembre de 2024, dibujado con ECharts.',
      ),
    },
  ],
}

/** LockIT!: the before and after comparison from the project's landing page. */
export const LOCKIT = {
  instruction: l(
    'Drag the bar to compare a delivery to your home with a delivery to a locker.',
    'Mové la barra y compará un envío a tu casa con un envío a un locker.',
  ),
  range: l('Compare without LockIT! and with LockIT!', 'Comparar sin LockIT! y con LockIT!'),
  before: {
    tag: l('Without LockIT!', 'Sin LockIT!'),
    title: l('Delivery notice', 'Aviso de visita'),
    lines: [
      l('We came by at 11:20 and nobody was home.', 'Pasamos a las 11:20 y no había nadie en el domicilio.'),
      l('Second attempt: tomorrow, between 9:00 and 18:00.', 'Segundo intento: mañana, entre las 9 y las 18.'),
    ],
    stamp: l('Not home', 'Ausente'),
    points: [
      l('You wait at home all day.', 'Esperás en casa todo el día.'),
      l("If you're out, the parcel goes back to the depot.", 'Si no estás, el paquete vuelve al depósito.'),
      l('The second attempt is another day.', 'El segundo intento es otro día.'),
    ],
  },
  after: {
    tag: l('With LockIT!', 'Con LockIT!'),
    title: l('Your parcel is waiting at the locker', 'Tu paquete te espera en el locker'),
    body: l('Pick it up whenever you like with your QR or PIN.', 'Retiralo cuando quieras con tu QR o PIN.'),
    points: [
      l('You get on with your day.', 'Seguís con tu día.'),
      l('We let you know when it arrives.', 'Te avisamos cuando llega.'),
      l('You pick it up when it suits you.', 'Lo retirás cuando te queda bien.'),
    ],
  },
}

/** Every piece's copy, so the content tests can check it like the rest of the site. */
export const DEPLOYFLOW = {
  instruction: l(
    'Send a pipeline, make one fail or send a burst. Then change the number of workers and watch the queue.',
    'Mandá un pipeline, hacé que uno falle o mandá una ráfaga. Después cambiá la cantidad de workers y mirá la cola.',
  ),
  send: l('Send a pipeline', 'Mandar un pipeline'),
  fail: l('Fail at test', 'Fallar en test'),
  invalid: l('Send an invalid one', 'Mandar uno inválido'),
  burst: l('Burst of {n}', 'Ráfaga de {n}'),
  workers: l('Workers', 'Workers'),
  queue: l('In the queue', 'En la cola'),
  services: l('Request path', 'Recorrido del pedido'),
  path: [name('API'), l('Validator', 'Validador'), name('RabbitMQ'), name('Worker'), name('Redis')],
  accepted: l('Accepted: job {id} is queued, before any work starts', 'Aceptado: el trabajo {id} está en cola, antes de que empiece el trabajo'),
  rejected: l('The validator rejected: {fields}', 'El validador rechazó: {fields}'),
  empty: l('No jobs yet. The API is waiting.', 'Todavía no hay trabajos. La API espera.'),
  status: {
    queued: l('Queued', 'En cola'),
    running: l('Running', 'Corriendo'),
    succeeded: l('Succeeded', 'Exitoso'),
    failed: l('Failed', 'Fallido'),
  },
  worker: l('worker {n}', 'worker {n}'),
}

export const PIECES_COPY = {
  deployflow: DEPLOYFLOW,
  voltcare: VOLTCARE,
  faro: FARO,
  carpincho: CARPINCHO,
  auctions: AUCTIONS,
  susi: SUSI,
  crowdwisdom: CROWDWISDOM,
  dataleak: DATALEAK,
  climax: CLIMAX,
  cheprecio: CHEPRECIO,
  michicho: MICHICHO,
  eden: EDEN,
  eike: EIKE,
  'cuentas-claras': CUENTAS_CLARAS,
  'la-fabiana': LA_FABIANA,
  lockit: LOCKIT,
}
