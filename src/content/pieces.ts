/**
 * Copy for the interactive pieces of each case study. Every value traces to the project's CV entry,
 * README, code or screenshots; values that are only examples say so on the page.
 */
import { l, type L } from './types'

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

/** Every piece's copy, so the content tests can check it like the rest of the site. */
export const PIECES_COPY = {
  voltcare: VOLTCARE,
  faro: FARO,
  carpincho: CARPINCHO,
  auctions: AUCTIONS,
  susi: SUSI,
  crowdwisdom: CROWDWISDOM,
  dataleak: DATALEAK,
}
