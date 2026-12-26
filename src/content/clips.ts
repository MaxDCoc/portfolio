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
  cheprecio: {
    size: [390, 590],
    note: l(
      'The real app with real prices, on 24 December 2026: a washing machine, what it costs in each shop and what it comes to per year of use.',
      'La app real con precios reales, del 24 de diciembre de 2026: un lavarropas, cuánto sale en cada comercio y cuánto termina costando por año de uso.',
    ),
  },
  michicho: {
    size: [520, 500],
    note: l(
      'The real app in its test mode: the vet confirms the last transfer and Canela gets home, with her debt covered. The animals, the people and the bill are made up.',
      'La app real en su modo de prueba: la veterinaria confirma el último aporte y Canela llega a su cucha, con la deuda cubierta. Los animales, las personas y la cuenta son inventados.',
    ),
  },
  eden: {
    size: [390, 590],
    note: l(
      'The real app with made-up data: a family is registered with no signal, and the change goes out by canoe when it is back. The cut was staged for the video, and the sky was set to night.',
      'La app real con datos inventados: una familia se registra sin señal y el cambio sale en canoa cuando la señal vuelve. El corte se hizo a propósito para el video, con el cielo puesto de noche.',
    ),
  },
  eike: {
    size: [640, 500],
    note: l(
      'The real app in its test mode: the list keeps handing out numbers with no internet and catches up when it is back. The office and the people are made up, and the cut was staged for the video.',
      'La app real en su modo prueba: la lista sigue dando números sin internet y se pone al día cuando vuelve. El consultorio y las personas son inventados, y el corte se hizo a propósito para el video.',
    ),
  },
  'cuentas-claras': {
    size: [440, 456],
    note: l(
      'The real panel in its demo mode, with made-up bills and debts: a charge made twice, a bill that went up with the same use, and the plan to get out of debt with different amounts and orders.',
      'El panel real en su modo demo, con boletas y deudas inventadas: un cobro repetido, una boleta que subió con el mismo consumo y el plan para salir de las deudas con distintos montos y órdenes.',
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
