import type { ProjectSlug } from './slugs'
import { l, type L } from './types'

export interface ClipNote {
  /** Size it was recorded at (the viewport in scripts/clips.mjs), to reserve its place on the page. */
  size: [number, number]
  /** What it shows, and what in it is sample data or staged for the video. */
  note: L
}

/** One note per file in src/assets/clips. */
export const CLIP_NOTES: Partial<Record<ProjectSlug, ClipNote>> = {
  lockit: {
    size: [360, 720],
    note: l(
      'The real app, with a made-up parcel: the code to pick it up, and the door confirmed as open. In this recording the answer of the locker is simulated.',
      'La app real, con un paquete inventado: el código para retirarlo y la puerta confirmada como abierta. En esta grabación la respuesta del locker es simulada.',
    ),
  },
  'la-fabiana': {
    size: [440, 400],
    note: l(
      'The published dashboard: the costs month by month, the clients section and its two themes.',
      'El dashboard publicado: los costos mes a mes, la sección de clientes y sus dos temas.',
    ),
  },
  voltcare: {
    size: [368, 306],
    note: l(
      'The Power BI report: a filter changes the numbers, and the repair time opens up branch by branch. The data is synthetic.',
      'El reporte de Power BI: un filtro cambia los números y el tiempo de reparación se abre rama por rama. Los datos son sintéticos.',
    ),
  },
  climax: {
    size: [440, 366],
    note: l(
      'The real app with invented customers: an overdue service gets done, the next date sets itself and the customer leaves the list.',
      'La app real con clientes inventados: se hace un servicio vencido, la próxima fecha se calcula sola y el cliente sale de la lista.',
    ),
  },
  auctions: {
    size: [660, 550],
    note: l(
      'The last seconds of a test auction: the bids compete, the screen updates live and Redis closes it when the time is up.',
      'Los últimos segundos de una subasta de prueba: las pujas compiten, la pantalla se actualiza en vivo y Redis la cierra cuando se acaba el tiempo.',
    ),
  },
  dataleak: {
    size: [440, 396],
    note: l(
      'The real page of the agent: it measures how much more people search in Corrientes than its supply explains, and a task waits until a person approves it. The plans are the ones the model gave in the evaluation of the project, repeated for the video.',
      'La página real del agente: mide cuánto más se busca en Corrientes de lo que explica su oferta, y una tarea espera hasta que una persona la aprueba. Los planes son los que dio el modelo en la evaluación del proyecto, repetidos para el video.',
    ),
  },
  deployflow: {
    size: [700, 464],
    note: l(
      'The dashboard of the project: thirty requests arrive at once, the queue fills up and the workers go from one to three. It runs in its simulated mode, which plays the system in the browser without Docker.',
      'El panel del proyecto: llegan treinta pedidos juntos, la cola se llena y los workers pasan de uno a tres. Corre en su modo simulado, que reproduce el sistema en el navegador sin Docker.',
    ),
  },
  susi: {
    size: [620, 428],
    note: l(
      'The real app with its demo data: a validator approves a measurement, and the dashboard counts it.',
      'La app real con sus datos de demostración: un validador aprueba una medición y el tablero la cuenta.',
    ),
  },
  faro: {
    size: [440, 366],
    note: l(
      'The demo instance: a monitored service goes down, and the open page turns red by itself. The history before the first start is synthetic.',
      'La instancia de demostración: un servicio monitoreado se cae y la página abierta se pone en rojo sola. El historial previo al primer arranque es sintético.',
    ),
  },
  carpincho: {
    size: [400, 333],
    note: l(
      'A real session: every reply comes from the server, and a second client hears the message of the first. The terminal around it is drawn for the video.',
      'Una sesión real: cada respuesta viene del servidor, y un segundo cliente escucha el mensaje del primero. La terminal que la rodea está dibujada para el video.',
    ),
  },
}
