/**
 * Labels inside the small previews on the home grid. Kept apart from the case-study pieces so the
 * home page does not download their copy. Every label comes from the project's own content.
 */
import { l } from './types'

export const MINI_COPY = {
  /** SUSI's practical chain, in the order the platform walks it. */
  susi: [
    l('Practice', 'Práctica'),
    l('Indicator', 'Indicador'),
    l('Measurement', 'Medición'),
    l('Evidence', 'Evidencia'),
    l('Validation', 'Validación'),
    l('Dashboard', 'Tablero'),
  ],
  faro: { down: l('Down', 'Caído'), up: l('Operational', 'Operativo') },
  crowdwisdom: {
    backtest: l('+55.0%', '+55,0%'),
    correlation: l('0.15 → 0.01', '0,15 → 0,01'),
    label: l('Correlation, same day to next day', 'Correlación, del mismo día al siguiente'),
  },
  /** The medallion layers keep their English names in both languages, as the project does. */
  dataleak: { layers: ['Bronze', 'Silver', 'Gold'], tables: l('23 tables', '23 tablas') },
  climax: {
    rules: [
      { label: l('Installation', 'Instalación'), months: 12 },
      { label: l('Service', 'Service'), months: 18 },
      { label: l('Repair', 'Reparación'), months: 3 },
    ],
    caption: l('Next visit, in months', 'Próxima visita, en meses'),
  },
  /** The sum the app does for a real washing machine, the one in its clip. */
  cheprecio: {
    steps: [
      { value: l('$727,272', '$727.272'), label: l('it costs', 'sale') },
      { value: l('11 years', '11 años'), label: l('it lasts', 'dura') },
      { value: l('$66,116', '$66.116'), label: l('per year', 'por año') },
    ],
    cheap: l('Cheap', 'Barato'),
    expensive: l('Expensive', 'Caro'),
    verdict: l('It is fine', 'Está bien'),
  },
  /** Canela is the example dog of the project: what she owes goes down with each transfer the vet confirms. */
  michicho: {
    owes: l('Canela still needs', 'A Canela le faltan'),
    left: [l('$225,000', '$225.000'), l('$130,000', '$130.000'), l('$0', '$0')],
    stamp: l('It arrived', 'Sí, llegó'),
  },
  /** Made-up families, one tent after the other: how many people sleep on the island. */
  eden: {
    people: [4, 7, 11, 13, 18],
    label: l('people sleep here tonight', 'personas duermen acá esta noche'),
  },
  /** Numbers of a made-up morning: the list goes on while there is no internet. */
  eike: {
    serving: l('Now on number', 'Van por el número'),
    offline: l('No internet', 'Sin internet'),
    online: l('All saved', 'Todo guardado'),
  },
  /** The demo debts of the project, in the order its plan closes them with 241,141 pesos a month. */
  'cuentas-claras': {
    debts: [
      { name: l('Mercado Pago', 'Mercado Pago'), months: 1 },
      { name: l('Credit card', 'Tarjeta'), months: 3 },
      { name: l('Bank loan', 'Préstamo'), months: 4 },
    ],
    total: 4,
    caption: l('Months until each debt closes', 'Meses hasta cerrar cada deuda'),
  },
  auctions: { closed: l('Closed', 'Cerrada') },
  /** Service and stage names stay as the project names them. */
  deployflow: { path: ['API', 'RabbitMQ', 'Worker'], stages: ['build', 'test', 'deploy'], accepted: '202' },
  'la-fabiana': {
    value: l('23.75%', '23,75%'),
    label: l('Administrative cost over revenue', 'Costo administrativo sobre ingresos'),
    target: l('Target 15% or less', 'Meta: 15% o menos'),
    months: l('Administrative cost by month, 2023 and 2024', 'Costo administrativo por mes, 2023 y 2024'),
  },
  voltcare: { label: l('RFM segments', 'Segmentos RFM') },
}
