import { l, type L } from './types'

/** A photo, or a film, in the pile of an award. `note` is the line under the pile. */
export type Print = { alt: L; note: L } & ({ shot: string; film?: undefined } | { film: string; shot?: undefined })

export interface Award {
  id: 'huawei' | 'inaria' | 'conaiisi' | 'rally'
  prints: Print[]
}

/** The folders of the track record, in order. Their words are in ui.ts; here is what each one has inside. */
export const AWARDS: Award[] = [
  {
    id: 'huawei',
    prints: [
      {
        film: 'huawei-medals',
        alt: l(
          'Video: on stage, with the Argentine flag held in front of the team, Maximiliano is given his medal',
          'Video: en el escenario, con la bandera argentina delante del equipo, Maximiliano recibe su medalla',
        ),
        note: l('The medals of the Global Final.', 'La entrega de medallas de la final mundial.'),
      },
      {
        shot: 'huawei-team',
        alt: l(
          'The four people of the UTN Resistencia team on the stage of the Global Final, medals in hand, behind an Argentine flag',
          'Las cuatro personas del equipo de la UTN Resistencia en el escenario de la final mundial, medallas en mano, detrás de una bandera argentina',
        ),
        note: l('The UTN Resistencia team at the Global Final.', 'El equipo de la UTN Resistencia en la final mundial.'),
      },
      {
        shot: 'huawei-ceremony',
        alt: l(
          'Maximiliano between two teammates in the ceremony hall, the three of them holding up their medals',
          'Maximiliano entre dos personas del equipo en el salón de la ceremonia, los tres mostrando su medalla',
        ),
        note: l('With my teammates, at the ceremony.', 'Con mi equipo, en la ceremonia.'),
      },
      {
        shot: 'huawei-medal',
        alt: l('The medal close up, with the stage of the ceremony out of focus behind it', 'La medalla de cerca, con el escenario de la ceremonia desenfocado detrás'),
        note: l('The medal, with the stage behind it.', 'La medalla, con el escenario de fondo.'),
      },
    ],
  },
  {
    id: 'inaria',
    prints: [
      {
        shot: 'inaria-group',
        alt: l(
          'Maximiliano with the trophy, between two people; one of them holds the certificate awarded to SUSI',
          'Maximiliano con el trofeo, entre dos personas; una de ellas sostiene el certificado que recibió SUSI',
        ),
        note: l('The trophy and the certificate for SUSI.', 'El trofeo y el certificado para SUSI.'),
      },
      {
        shot: 'inaria-speech',
        alt: l('Maximiliano speaking into a microphone on the stage of the INARIA Award', 'Maximiliano hablando con un micrófono en el escenario del Premio INARIA'),
        note: l('Saying a few words at the award ceremony.', 'Unas palabras en la entrega del premio.'),
      },
      {
        shot: 'inaria-trophy',
        alt: l('The glass trophy on a table. Its plate reads INARIA Award, 2026, SUSI', 'El trofeo de vidrio sobre una mesa. En la placa se lee Premio INARIA, 2026, SUSI'),
        note: l('The trophy.', 'El trofeo.'),
      },
    ],
  },
  {
    id: 'conaiisi',
    prints: [
      {
        shot: 'conaiisi-talk',
        alt: l(
          'Maximiliano presenting next to a projected slide titled “De la teoría a la práctica”',
          'Maximiliano exponiendo junto a una diapositiva titulada “De la teoría a la práctica”',
        ),
        note: l('Presenting how the SUSI framework became software.', 'Contando cómo el framework de SUSI se convirtió en software.'),
      },
      {
        shot: 'conaiisi-susi',
        alt: l(
          'Maximiliano and another person on either side of the title slide of SUSI',
          'Maximiliano y otra persona a los lados de la diapositiva de título de SUSI',
        ),
        note: l('The first slide of the SUSI talk.', 'La primera diapositiva de la charla sobre SUSI.'),
      },
    ],
  },
  {
    id: 'rally',
    prints: [
      {
        shot: 'rally-award',
        alt: l('Maximiliano holding the certificate of the rally, between two people', 'Maximiliano con el certificado del rally, entre dos personas'),
        note: l('With the certificate, at UTN Resistencia.', 'Con el certificado, en la UTN Resistencia.'),
      },
      {
        shot: 'rally-team',
        alt: l('The three people of the team smiling in a classroom, around a table with laptops', 'Las tres personas del equipo sonriendo en un aula, alrededor de una mesa con notebooks'),
        note: l('The team at work, in a classroom.', 'El equipo trabajando, en un aula.'),
      },
    ],
  },
]
