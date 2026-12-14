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
  cheprecio: [l('Product', 'Producto'), l('Price', 'Precio'), l('Unit', 'Unidad')],
  auctions: { closed: l('Closed', 'Cerrada') },
  /** Service and stage names stay as the project names them. */
  deployflow: { path: ['API', 'RabbitMQ', 'Worker'], stages: ['build', 'test', 'deploy'], accepted: '202' },
  'la-fabiana': {
    value: l('23.75%', '23,75%'),
    label: l('Administrative cost over revenue', 'Costo administrativo sobre ingresos'),
    target: l('Target 15% or less', 'Meta: 15% o menos'),
  },
  voltcare: { label: l('RFM segments', 'Segmentos RFM') },
}
