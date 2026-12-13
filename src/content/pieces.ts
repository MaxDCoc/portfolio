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

/** Every piece's copy, so the content tests can check it like the rest of the site. */
export const PIECES_COPY = { voltcare: VOLTCARE, faro: FARO, carpincho: CARPINCHO, auctions: AUCTIONS }
