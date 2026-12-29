// Reproduce un "sonido" tal como se describe en el contenido de las lecciones:
//   { notas: ['C4', 'E4'], modo: 'secuencia' | 'acorde', velocidad: 0.8, intervalo: 0.45 }
//   En 'secuencia', un elemento puede ser un array para tocar varias notas a la vez:
//   { notas: [['C3', 'C4'], ['E3', 'E4']] }  (melodía doblada a la octava)
//   { frecuencia: 440, duracion: 1.2 }
//   { ruido: 'rosa', duracion: 1.2, veces: 2, pausa: 0.35 }   (ruido rosa: práctica Frecuencias, P2.2)
//   { tonos: { base: 220, parciales: [{ n: 1, nivel: 1 }, { n: 3, nivel: 0.4, desde: 1 }], duracion: 2 } }
//     (tonos puros: los armónicos de una nota, P2.9)
//   { bufer: { id: 'transicion', stutter: 4 } }   (un sonido ya calculado: theory/cortes.js, P2.11)
//   { notas: ['A3'], onda: { forma: 'sierra' } }   (las notas, con esa onda: theory/ondas.js, P3.1; en un groove, cada
//     evento con `inst: 'onda'` lleva la suya)
//   { groove: 'basico', bpm: 90, compases: 2 }   (patrón de batería de theory/bateria.js)
//   { groove: [{ nota: 'click', inicio: 0 }, …], tiempos: 3, porTiempo: 2 }  (patrón propio)
// Solo suena UNO a la vez (pedido del usuario): tocar otro sonido para el que estaba sonando (engine.js → `programar`).
// Cualquier sonido puede llevar `efectos` (Producción 2): [{ tipo: 'reverb', mezcla: 0.3 }, …] (audio/efectos.js): suena
// a través de esa cadena; uno sin `efectos` suena seco (quita la cadena que hubiera). Con `cambio: segundos`, empieza SIN
// efecto y lo enciende en ese momento: «normal → cambiado» en un solo sonido (práctica Frecuencias); con `alReves: true`,
// al revés: empieza CON efecto y lo apaga (modo Dinámica: «¿cuál tiene compresión, A o B?»).
// Desde la P2.3, `efectos` también puede ir POR CANAL (audio/canales.js): { '808': [campana], acordes: [pasaAltos] }, y
// `solo: ['808']` deja sonar solo esos canales (la melodía va en su canal con `inst: 'melodia'` en el groove).
// Con `mezcla: { caja: { db: -6, lado: 0.5 } }` (P4.1), el volumen y el lado de cada canal; con `mezclaDespues` y `cambio`,
// a los N segundos pasa a la otra (práctica Mezcla).
// Con `mixer` (P4.2, theory/buses.js → `aMixer`), además los buses y los envíos; con `mixerDespues` y `cambio`, pasa al otro.
// Un golpe con `inst: 'golpe'` y `forma: { golpe, cola, semis, cuerpo }` (P4.3, theory/kit.js) se moldea.
// Una rebanada de voz con `inst: 'toma'` y `toma: { voz, paso, canal }` (P4.4, theory/voz.js → `loopVoz`).
// { clima: [ajuste, …], pasos: 16 } (P5.4, theory/clima.js → `conClima`): la misma frase con cada ajuste, una tras otra.
// Con `bus: { efecto, envios: { caja: 0.5 } }` (P2.7), una reverb POR ENVÍO que comparten esos canales.
import { formaGroove } from '../theory/bateria.js'
import { eventosClima } from '../theory/clima.js'
import { muestrasToma, tomasDe } from '../theory/voz.js'
import { tocarBufer } from './bufer.js'
import { ponerMezcla, soloCanales } from './canales.js'
import { ponerEfectos } from './efectos.js'
import { ponerMixer, quitarMixer } from './mixer.js'
import { bucleCompases, playFrequency, programar, tocarRuido, tocarTonos, toneStop } from './engine.js'

/**
 * Los eventos de un sonido: [{ t, nota, duracion, velocidad, casilla?, compas? }] (t en segundos desde que empieza;
 * en un groove, `casilla` = casilla del compás y `compas` = vuelta). Frecuencias: [].
 */
export function eventosSonido(sonido, { retraso = 0 } = {}) {
  if (sonido.groove) {
    const { bpm = 90, compases = 2 } = sonido
    const forma = formaGroove(sonido.groove, sonido)
    const paso = 60 / bpm / forma.porTiempo
    return Array.from({ length: compases }, (_, c) =>
      forma.eventos.map((e) => ({
        nota: e.nota,
        t: retraso + (e.inicio + c * forma.casillas) * paso,
        duracion: Math.max(0.1, (e.duracion ?? 1) * paso * 0.95),
        velocidad: e.velocity ?? 0.8,
        casilla: e.inicio,
        compas: c,
        // El 808 (P1.4): su voz, el glide y la saturación.
        ...(e.inst ? { inst: e.inst, slide: e.slide, saturado: e.saturado, limpio: e.limpio, silaba: e.silaba, onda: e.onda, liga: e.liga, forma: e.forma, toma: e.toma } : {}),
      })),
    ).flat()
  }
  if (sonido.clima) return eventosClima(sonido, retraso)
  if (!sonido.notas) return []
  const { velocidad = 0.8, duracion = 0.9, intervalo = 0.45 } = sonido
  const lista = sonido.notas.map((n) => (Array.isArray(n) ? n : [n]))
  const conOnda = sonido.onda ? { inst: 'onda', onda: sonido.onda } : {}
  if (sonido.modo === 'acorde') return [{ nota: lista.flat(), t: retraso, duracion, velocidad, ...conOnda }]
  return lista.map((notas, i) => ({ nota: notas.length === 1 ? notas[0] : notas, t: retraso + i * intervalo, duracion, velocidad, ...conOnda }))
}

/**
 * Toca el sonido (y para el que estaba sonando). Devuelve su duración en segundos.
 *  - retraso: segundos de espera antes de empezar.
 *  - alSonar(evento, i): justo cuando se oye cada nota, acorde o golpe (ver `eventosSonido`), para encenderlo.
 *  - alParar(): al terminar o al cortarlo otro sonido.
 */
let ultimo = null

export function reproducir(sonido, opciones = {}) {
  // La cadena de efectos del sonido (o ninguna). Al terminar se quita un poco después, para que se oiga la cola de una
  // reverb o un delay (si otro sonido ya puso la suya, no se toca).
  const cadena = ponerEfectos(sonido.efectos, sonido.bus)
  // Los canales en solo (o todos): un sonido sin `solo` los vuelve a abrir.
  soloCanales(sonido.solo ?? null)
  quitarMixer()
  const mezcla = sonido.mixer ? null : ponerMezcla(sonido.mezcla ?? null)
  const mixer = sonido.mixer ? ponerMixer(sonido.mixer) : null
  if (sonido.mixerDespues) mixer.mover(sonido.mixerDespues, 0.05 + (opciones.retraso ?? 0) + sonido.cambio)
  if (sonido.mezclaDespues) mezcla.mover(sonido.mezclaDespues, 0.05 + (opciones.retraso ?? 0) + sonido.cambio)
  const alParar = () => {
    // Un poco después, para que la última nota termine en su lugar.
    if (mezcla) setTimeout(mezcla.quitar, 300)
    // El Mixer espera a que se apague su reverb.
    if (mixer) setTimeout(mixer.quitar, 2500)
    if (sonido.solo) setTimeout(() => yo === ultimo && soloCanales(null), 2500)
    opciones.alParar?.()
  }
  const yo = {}
  ultimo = yo
  if (!cadena) return sonar(sonido, { ...opciones, alParar })
  if (sonido.cambio != null) {
    // `alReves` (modo Dinámica, P2.5): empieza CON el efecto y lo quita en el cambio («A comprimida, B seca»).
    const primero = Boolean(sonido.alReves)
    cadena.conEfecto(primero)
    cadena.conEfecto(!primero, 0.05 + (opciones.retraso ?? 0) + sonido.cambio)
  }
  return sonar(sonido, {
    ...opciones,
    alParar: () => {
      setTimeout(() => yo === ultimo && cadena.quitar(), 2500)
      alParar()
    },
  })
}

function sonar(sonido, { retraso = 0, alSonar, alParar } = {}) {
  if (sonido.bufer) return tocarBufer(sonido.bufer, { retraso, alParar })
  if (sonido.tonos) return tocarTonos({ ...sonido.tonos, retraso, alParar })
  if (sonido.ruido) return tocarRuido({ duracion: sonido.duracion, veces: sonido.veces, pausa: sonido.pausa, retraso, alParar })
  if (sonido.frecuencia) {
    const dur = sonido.duracion ?? 1.2
    // La onda pura también es una reproducción: la corta (y la cortan) las demás.
    programar([{ t: 0, nota: [], duracion: dur }], {
      alParar: () => {
        toneStop()
        alParar?.()
      },
    })
    playFrequency(sonido.frecuencia, dur)
    return dur
  }
  // Una toma que no se ha calculado (P4.4) se hace antes de poner la hora: si no, el principio llega tarde.
  tomasDe(sonido).forEach(muestrasToma)
  return programar(eventosSonido(sonido, { retraso }), { alSonar, alParar }).duracion
}

/** Las notas de un evento como lista (['C4'] o ['C4', 'E4']; golpes incluidos). */
export const notasDe = (evento) => (Array.isArray(evento.nota) ? evento.nota : [evento.nota])

/**
 * Llama a `onNotas(notas, i)` justo cuando suena cada nota (o grupo) del sonido, para señalarla en el
 * teclado o en las casillas mientras suena. (Sin tocarlo: para cuando el sonido ya se pidió con `reproducir`.)
 * Devuelve una función que cancela lo que quede.
 */
export function seguirNotas(sonido, onNotas, opciones) {
  if (!sonido?.notas) return () => {}
  const timers = eventosSonido(sonido, opciones).map((e, i) => setTimeout(() => onNotas(notasDe(e), i), (0.15 + e.t) * 1000))
  return () => timers.forEach(clearTimeout)
}

/**
 * Un sonido con `groove` en BUCLE (sin fin, hasta `parar()`; lo para también cualquier otro sonido): el loop de los
 * paneles de efectos y de «Hacer espacio» (P2.3). No pone efectos ni solos: eso lo hace quien lo pide.
 * Devuelve { inicio, compas, parar }.
 */
export function bucleSonido(sonido, { alParar } = {}) {
  tomasDe(sonido).forEach(muestrasToma)
  const { eventos, bpm, tiempos } = eventosBucle(sonido)
  return bucleCompases(() => eventos, { bpm, tiempos, alParar })
}

/** Lo que pide `bucleCompases` para repetir un sonido con `groove`: { eventos, bpm, tiempos }. */
export function eventosBucle(sonido) {
  const forma = formaGroove(sonido.groove, sonido)
  const bpm = sonido.bpm ?? 90
  const paso = 60 / bpm / forma.porTiempo
  const eventos = forma.eventos.map((e) => ({
    nota: e.nota,
    t: e.inicio / forma.porTiempo,
    duracion: Math.max(0.1, (e.duracion ?? 1) * paso * 0.95),
    velocity: e.velocity ?? 0.8,
    ...(e.inst ? { inst: e.inst, slide: e.slide, saturado: e.saturado, limpio: e.limpio, silaba: e.silaba, onda: e.onda, liga: e.liga, forma: e.forma, toma: e.toma } : {}),
  }))
  return { eventos, bpm, tiempos: forma.casillas / forma.porTiempo }
}
