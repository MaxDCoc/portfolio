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

/** Every piece's copy, so the content tests can check it like the rest of the site. */
export const PIECES_COPY = { voltcare: VOLTCARE }
