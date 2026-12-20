import { l, type L } from './types'

/** The photos that take turns with the portrait of the hero. `plate` is what the blue display says meanwhile. */
export interface HeroPhoto {
  shot: string
  alt: L
  plate: { en: [string, string]; es: [string, string] }
}

export const HERO_PHOTOS: HeroPhoto[] = [
  {
    shot: 'me-medal',
    alt: l(
      'Maximiliano holding up the gold-coloured medal of the Huawei ICT Competition, with the Argentine flag over his shoulders',
      'Maximiliano con la medalla dorada de la Huawei ICT Competition y la bandera argentina sobre los hombros',
    ),
    plate: { en: ['Huawei ICT Competition', '2nd, Global Final'], es: ['Huawei ICT Competition', '2.º, final mundial'] },
  },
  {
    shot: 'me-inaria',
    alt: l('Maximiliano smiling with the glass trophy of the INARIA Award', 'Maximiliano sonriendo con el trofeo de vidrio del Premio INARIA'),
    plate: { en: ['INARIA Award 2026', '1st, with SUSI'], es: ['Premio INARIA 2026', '1.º, con SUSI'] },
  },
  {
    shot: 'me-shenzhen',
    alt: l(
      'Maximiliano pointing at the sign of the Huawei ICT Competition Global Final, with his contestant badge on',
      'Maximiliano señalando el cartel de la final mundial de la Huawei ICT Competition, con su credencial de participante',
    ),
    plate: { en: ['Shenzhen, China', 'Global Final'], es: ['Shenzhen, China', 'Final mundial'] },
  },
]
