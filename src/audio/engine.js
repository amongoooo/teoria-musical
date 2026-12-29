// Motor de audio: un único piano compartido por toda la app.
// Usa los samples Salamander (Tone.Sampler) y, si fallan o aún no cargan,
// un Tone.PolySynth de respaldo para que nunca quede en silencio.
// El piano sale por el CANAL «acordes» y el sinte de la melodía por «melodia» (audio/canales.js, P2.3).
import * as Tone from 'tone'
import { NOMBRES_BATERIA, callar808, callarSoplido, golpe, nota808, soplido } from './bateria.js'
import { canal, haySolo, soloCanales } from './canales.js'
import { SALAMANDER_NOTES, SALAMANDER_URL } from './salamander.js'
import { callarVoz, silabaVoz } from './voz.js'
import { cargarDinamicaFina } from './dinamicaFina.js'
import { acordePad, callarPad } from './pad.js'
import { fijarOrigenLfo } from './lfo.js'
import { callarOndas, notaOndaEn } from './ondas.js'
import { callarGolpes, cerrarAbierto, golpeCaja, golpeMoldeado } from './golpes.js'
import { callarTomas, tocarToma } from './toma.js'
import { tocarFuerza } from './fuerza.js'
import { callarClima, tocarPaso } from './clima.js'

/** Estado: 'loading' | 'ready' | 'fallback' */
let status = 'loading'
let sampler = null
let synth = null
let initialized = false
const listeners = new Set()

function setStatus(next) {
  status = next
  listeners.forEach((fn) => fn(status))
}

function getSynth() {
  if (!synth) {
    synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.005, decay: 0.3, sustain: 0.4, release: 1 },
    }).connect(canal('acordes'))
    synth.volume.value = -8
  }
  return synth
}

/** Empieza a descargar los samples (se puede llamar varias veces). */
export function initPiano() {
  if (initialized) return
  initialized = true
  instalarDesbloqueo()
  try {
    sampler = new Tone.Sampler({
      urls: SALAMANDER_NOTES,
      baseUrl: SALAMANDER_URL,
      release: 1,
      onload: () => setStatus('ready'),
      onerror: (err) => {
        if (status === 'fallback') return
        console.warn('No se pudieron cargar los samples de piano, uso sintetizador.', err)
        setStatus('fallback')
      },
    }).connect(canal('acordes'))
  } catch (err) {
    console.warn('Error creando el Sampler, uso sintetizador.', err)
    setStatus('fallback')
  }
}

export function getStatus() {
  return status
}

/** Suscribirse a cambios de estado. Devuelve la función para desuscribirse. */
export function onStatusChange(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** ¿El AudioContext ya está activo? (iOS lo arranca suspendido.) */
export function isAudioRunning() {
  return Tone.getContext().state === 'running'
}

/** Activa el audio. Debe llamarse dentro de un gesto del usuario. */
export function startAudio() {
  if (isAudioRunning()) return Promise.resolve()
  usarCanalDeReproduccion()
  // El worklet de la dinámica fina (P2.6) se carga ya: así el primer golpe con transient shaper, puerta o de-esser no
  // pasa sin efecto (es un archivo chico, en memoria).
  return Tone.start().then(() => {
    cargarDinamicaFina()
  })
}

/**
 * En iPhone el audio web se silencia con el interruptor de silencio, salvo que
 * la página se declare como "reproducción" (Safari 17+). Sin esto, el piano
 * puede no sonar aunque todo funcione.
 */
/**
 * Safari en iPhone a veces solo acepta activar el audio al SOLTAR el dedo
 * (touchend / click), no al apoyarlo. Escuchamos esos gestos en toda la página
 * hasta que el audio quede activo, para que la primera tecla no quede muda.
 */
function instalarDesbloqueo() {
  if (typeof document === 'undefined') return
  const eventos = ['touchend', 'pointerup', 'click', 'keydown']
  const desbloquear = () => {
    startAudio().then(() => {
      if (isAudioRunning()) eventos.forEach((ev) => document.removeEventListener(ev, desbloquear, true))
    })
  }
  eventos.forEach((ev) => document.addEventListener(ev, desbloquear, true))
}

function usarCanalDeReproduccion() {
  try {
    if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
      navigator.audioSession.type = 'playback'
    }
  } catch {
    // Navegadores sin audioSession: no hace falta nada.
  }
}

function instrument() {
  return status === 'ready' && sampler ? sampler : getSynth()
}

// El SINTE DE LA MELODÍA (P2.3): un lead de sierra aparte del piano, por su propio canal («melodia»), para poder ponerle
// EQ sin tocar los acordes. Hace de «voz» hasta tener una voz de verdad. Un evento con `inst: 'melodia'` suena en él.
let lead = null
function getLead() {
  if (!lead) {
    const filtro = new Tone.Filter(5000, 'lowpass').connect(canal('melodia'))
    lead = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'fatsawtooth', count: 3, spread: 16 },
      envelope: { attack: 0.012, decay: 0.2, sustain: 0.65, release: 0.18 },
    }).connect(filtro)
    lead.volume.value = -17
  }
  return lead
}

/** Toca una nota (o un acorde, o un golpe de batería como 'kick') en el instante `t`. */
function sonar(inst, nota, duracion, t, velocidad, evento) {
  // El 808 (P1.4): un evento con `inst: '808'` suena en su voz (con `slide` y `saturado`).
  if (evento?.inst === '808') return nota808(nota, t, duracion, velocidad, evento)
  // La melodía (P2.3): en su sinte y su canal.
  if (evento?.inst === 'melodia') return getLead().triggerAttackRelease(nota, duracion, t, velocidad)
  // Los acordes sostenidos (P2.10), en el canal de los acordes.
  if (evento?.inst === 'pad') return acordePad(nota, t, duracion, velocidad)
  // El oscilador (P3.1): una nota con la onda del evento.
  if (evento?.inst === 'onda') return notaOndaEn(nota, t, duracion, velocidad, evento.onda, evento.liga)
  // La batería que se moldea (P4.3): golpe, cola y tono.
  if (evento?.inst === 'golpe') return golpeMoldeado(nota, t, velocidad, evento.forma)
  if (evento?.inst === 'golpeCaja') return golpeCaja(nota, t, velocidad, evento.forma)
  // La fuerza de la batería desde aquí (P5.2, la Caja de ritmos).
  if (evento?.inst === 'fuerza') return tocarFuerza(evento.alto, t)
  // Una rebanada de una toma de voz (P4.4).
  if (evento?.inst === 'toma') return tocarToma(evento.toma, t, velocidad)
  // Una corchea de la frase que cambia de clima (P5.4).
  if (evento?.inst === 'clima') return tocarPaso(evento.clima, t)
  // La voz sintética y el soplido de fondo (P2.6).
  if (evento?.inst === 'voz') return silabaVoz(evento.silaba ?? 'a', nota, t, duracion, velocidad)
  if (evento?.inst === 'soplido') return soplido(t, duracion, velocidad)
  const lista = Array.isArray(nota) ? nota : [nota]
  const tonos = lista.filter((n) => !NOMBRES_BATERIA.includes(n))
  if (nota === 'hat') cerrarAbierto(t)
  lista.filter((n) => NOMBRES_BATERIA.includes(n)).forEach((n) => golpe(n, t, velocidad))
  if (tonos.length) inst.triggerAttackRelease(tonos.length === 1 ? tonos[0] : tonos, duracion, t, velocidad)
}

// Lo que se toca EN VIVO (teclas) usa Tone.immediate(): el reloj de audio sin margen. Tone.now() le suma
// `lookAhead` (0,1 s) y cada tecla sonaba 100 ms tarde. Ataque y soltado van en el mismo reloj. Lo programado
// (playNotes, playPattern, iniciarRitmo, limpiarOido) sigue con Tone.now(): ahí el margen sí hace falta.

// Si el ataque y el soltado caen en la misma hora de audio (contexto suspendido —la primera tecla en iPhone—
// o un reloj que avanza a saltos), el sintetizador cancela el ataque y la nota queda muda. Por eso se guarda
// la hora del ataque de cada nota y se suelta como pronto MIN_NOTA segundos después.
const MIN_NOTA = 0.03
const ataques = new Map()
const horaSoltar = (ataque) => Math.max(Tone.immediate(), (ataque ?? -Infinity) + MIN_NOTA)

export function noteOn(note, velocity = 0.8) {
  startAudio()
  // Por si quedó un canal en solo (P2.3): lo que se toca en vivo siempre se oye.
  if (haySolo()) soloCanales(null)
  const t = Tone.immediate()
  if (NOMBRES_BATERIA.includes(note)) return golpe(note, t, velocity)
  ataques.set(note, t)
  instrument().triggerAttack(note, t, velocity)
}

export function noteOff(note) {
  // Soltamos en ambos por si cambió el estado mientras se mantenía la nota.
  const t = horaSoltar(ataques.get(note))
  ataques.delete(note)
  if (sampler && status === 'ready') sampler.triggerRelease(note, t)
  if (synth) synth.triggerRelease(note, t)
}

export function releaseAll() {
  ataques.clear()
  callar808()
  callarVoz()
  callarSoplido()
  callarPad()
  callarOndas()
  callarGolpes()
  callarTomas()
  callarClima()
  lead?.releaseAll()
  if (sampler && status === 'ready') sampler.releaseAll()
  if (synth) synth.releaseAll()
}

// ---------------------------------------------------------------------------
// Reproducción programada (para lecciones y ejercicios)
// ---------------------------------------------------------------------------

/**
 * Toca una o varias notas.
 *  - notes: 'C4' o ['C4', 'E4', 'G4']
 *  - modo: 'secuencia' (una tras otra) o 'acorde' (todas a la vez)
 *  - duracion: segundos que suena cada nota
 *  - intervalo: segundos entre notas en modo secuencia
 *  - velocidad: 0–1 (fuerza / volumen)
 *  - retraso: segundos de espera antes de empezar
 * Devuelve los segundos que dura en total.
 */
export function playNotes(notes, { modo = 'secuencia', duracion = 0.9, intervalo = 0.45, velocidad = 0.8, retraso = 0 } = {}) {
  const list = Array.isArray(notes) ? notes : [notes]
  startAudio()
  initPiano()
  const inst = instrument()
  const t0 = Tone.now() + 0.05 + retraso
  list.forEach((note, i) => {
    const t = modo === 'acorde' ? t0 : t0 + i * intervalo
    sonar(inst, note, duracion, t, velocidad)
  })
  return modo === 'acorde' ? duracion : (list.length - 1) * intervalo + duracion
}

/** Copia de los eventos ordenada por `inicio` (con swing o humanizados pueden venir desordenados). */
const ordenar = (eventos) => [...eventos].sort((a, b) => a.inicio - b.inicio)

// ---------------------------------------------------------------------------
// Reproducción EXCLUSIVA (pedido del usuario: «si se presiona otra cosa para escuchar se pausará la que esté sonando»)
// ---------------------------------------------------------------------------

// Lo programado se manda al motor de audio poco a poco (ANTICIPO s antes de su hora) para poder cortarlo: al parar se
// cancela lo que falta y se sueltan las notas. Quien lo pidió se entera con `alParar` (para apagar su botón).
const ANTICIPO = 0.25
let sesion = null

/** Para lo que esté sonando con `programar` (o `playPattern` / `reproducir`) y avisa a quien lo pidió. */
export function pararProgramado() {
  sesion?.parar()
}

/**
 * Programa una lista de sonidos como UNA reproducción y para la anterior. eventos: [{ t, nota, duracion, velocidad }]
 * con `t` en segundos desde ahora (`nota` puede ser una lista = a la vez, o un golpe como 'snare').
 *  - alSonar(evento, i): justo cuando SE OYE cada evento (con la latencia de salida), para encender lo que suena.
 *  - alParar(): al terminar o al cortarla otra reproducción.
 * Devuelve { duracion, parar }.
 */
export function programar(eventos, { alSonar, alParar } = {}) {
  pararProgramado()
  startAudio()
  initPiano()
  const t0 = Tone.now() + 0.05
  fijarOrigenLfo(t0)
  const timers = []
  const lista = [...eventos].sort((a, b) => a.t - b.t)
  const latencia = Math.max(0, t0 - tiempoAudio()) + latenciaAudio()
  // En orden de tiempo: los sintes de batería son monofónicos y no admiten golpes programados hacia atrás.
  lista.forEach((e, i) => {
    const mandar = () => sonar(instrument(), e.nota, e.duracion, t0 + e.t, e.velocidad, e)
    if (e.t < ANTICIPO) mandar()
    else timers.push(setTimeout(mandar, (e.t - ANTICIPO) * 1000))
    if (alSonar) timers.push(setTimeout(() => alSonar(e, i), (e.t + latencia) * 1000))
  })
  const duracion = lista.reduce((m, e) => Math.max(m, e.t + e.duracion), 0)
  const yo = {
    parar: () => {
      timers.forEach(clearTimeout)
      if (sesion === yo) sesion = null
      releaseAll()
      alParar?.()
    },
  }
  timers.push(
    setTimeout(() => {
      if (sesion === yo) sesion = null
      alParar?.()
    }, (duracion + latencia) * 1000),
  )
  sesion = yo
  return { duracion, parar: yo.parar }
}

/**
 * Toca un patrón de Piano Roll: [{ nota, inicio, duracion, velocity }] con `inicio` y `duracion` en casillas.
 * `paso` = segundos por casilla. Es exclusivo (para lo que sonaba); `alSonar` / `alParar` como en `programar`
 * (alSonar recibe el evento del patrón). Devuelve la duración total en segundos.
 */
export function playPattern(notas, { paso = 0.3, alSonar, alParar } = {}) {
  const eventos = ordenar(notas).map((n) => ({
    ...n,
    t: n.inicio * paso,
    duracion: Math.max(0.1, (n.duracion ?? 1) * paso * 0.95),
    velocidad: n.velocity ?? 0.8,
  }))
  const { duracion } = programar(eventos, { alSonar, alParar })
  const fin = notas.reduce((m, n) => Math.max(m, n.inicio + (n.duracion ?? 1)), 0)
  return Math.max(duracion, fin * paso)
}

// ---------------------------------------------------------------------------
// Ritmo en bucle (metrónomo / groove) con tiempos exactos
// ---------------------------------------------------------------------------

/** Tiempo actual del reloj de audio (segundos, sin margen de programación). */
export function tiempoAudio() {
  return Tone.getContext().rawContext.currentTime
}

/** Retraso entre programar un sonido y oírlo (salida del dispositivo), en segundos. */
export function latenciaAudio() {
  const ctx = Tone.getContext().rawContext
  return (ctx.outputLatency || 0) + (ctx.baseLatency || 0)
}

let ritmoActual = null

/**
 * Repite un patrón de 1 compás (eventos en casillas) a `bpm` hasta llamar a parar().
 * Devuelve { inicio, pulso, tiempos, parar } — `inicio`: tiempo de audio del primer tiempo,
 * `pulso`: segundos entre tiempos. Solo suena un ritmo a la vez.
 */
export function iniciarRitmo(eventos, { bpm = 90, casillas = 8, porTiempo = 2 } = {}) {
  eventos = ordenar(eventos)
  pararRitmo()
  startAudio()
  initPiano()
  const pulso = 60 / bpm
  const paso = pulso / porTiempo
  const compas = casillas * paso
  const inicio = tiempoAudio() + 0.15
  let siguiente = 0 // índice de compás ya programado
  const programar = () => {
    const limite = tiempoAudio() + 0.25
    while (inicio + siguiente * compas < limite) {
      const base = inicio + siguiente * compas
      eventos.forEach((e) => sonar(instrument(), e.nota, Math.max(0.1, (e.duracion ?? 1) * paso * 0.95), base + e.inicio * paso, e.velocity ?? 0.8, e))
      siguiente += 1
    }
  }
  programar()
  const id = setInterval(programar, 50)
  const ritmo = {
    inicio,
    pulso,
    tiempos: casillas / porTiempo,
    parar: () => {
      clearInterval(id)
      if (ritmoActual === ritmo) ritmoActual = null
    },
  }
  ritmoActual = ritmo
  return ritmo
}

export function pararRitmo() {
  ritmoActual?.parar()
}

/**
 * Toca una pista compás a compás (entrenamiento de ritmo): `porCompas(k)` devuelve los sonidos del compás k
 * ([{ nota, t, velocity, duracion }], con `t` en tiempos desde el 1 del compás) o null para acabar. Se le pregunta
 * poco antes de que el compás empiece, así lo que suena puede depender de lo que acaba de pasar.
 * A diferencia de iniciarRitmo, cada sonido se programa justo antes de sonar (0,25 s): parar() corta casi al instante.
 * Devuelve { inicio, pulso, tiempos, compas, parar } (`inicio`: tiempo de audio del primer tiempo; `compas`: segundos).
 */
export function iniciarPista(porCompas, { bpm = 90, tiempos = 4 } = {}) {
  pararRitmo()
  startAudio()
  initPiano()
  const pulso = 60 / bpm
  const compas = tiempos * pulso
  const inicio = tiempoAudio() + 0.15
  fijarOrigenLfo(inicio)
  const cola = [] // sonidos pendientes, en orden de tiempo
  let k = 0
  let fin = false
  let id = 0
  const programar = () => {
    const limite = tiempoAudio() + 0.25
    while (!fin && inicio + k * compas < limite) {
      const eventos = porCompas(k)
      if (!eventos) {
        fin = true
        break
      }
      const base = inicio + k * compas
      // En orden de tiempo: los sintes de batería no admiten golpes programados hacia atrás.
      ;[...eventos].sort((a, b) => a.t - b.t).forEach((e) => cola.push({ ...e, cuando: base + e.t * pulso }))
      k += 1
    }
    while (cola.length && cola[0].cuando < limite) {
      const e = cola.shift()
      sonar(instrument(), e.nota, e.duracion ?? 0.2, e.cuando, e.velocity ?? 0.8, e)
    }
    if (fin && !cola.length) clearInterval(id)
  }
  programar()
  id = setInterval(programar, 25)
  const pista = {
    inicio,
    pulso,
    tiempos,
    compas,
    parar: () => {
      clearInterval(id)
      fin = true
      cola.length = 0
      if (ritmoActual === pista) ritmoActual = null
    },
  }
  ritmoActual = pista
  return pista
}

/**
 * Bucle del CHANNEL RACK (components/ChannelRack.jsx): repite `pasos` semicorcheas a `bpm` y en cada TIEMPO pregunta
 * qué suena (`golpesDe(paso, n)` → [{ nota: 'kick', velocity }]; `n` = los pasos desde que empezó), así un paso que el dedo enciende o apaga se oye al tiempo
 * siguiente, sin cortar el bucle. Es una reproducción más («un sonido a la vez»): para lo que sonaba y la para
 * cualquier otro sonido (o `pararRitmo`). Devuelve { inicio, paso, parar } (`inicio`: tiempo de audio del primer paso;
 * `paso`: segundos por semicorchea), para que el cabezal siga lo que se oye.
 */
export function bucleRack(golpesDe, { bpm = 90, pasos = 16, alParar, swing = () => 0 } = {}) {
  const b = bucleExclusivo(
    (k) => {
      const base = (k * 4) % pasos
      const eventos = []
      // Swing (la perilla del rack): los pasos impares se retrasan hasta 1/3 de casilla (se lee en cada tiempo: girar
      // la perilla se oye enseguida).
      const sw = Math.max(0, Math.min(1, swing() || 0)) / 3
      // `dentro` (0–1): dónde cae el golpe dentro de la casilla (los rolls de la P1.3); con swing, el roll se aprieta en
      // lo que queda de la casilla.
      for (let s = 0; s < 4; s++) {
        const d = s % 2 ? sw : 0
        // El 808 (`inst`) trae su duración en segundos; los golpes, 0,2 s.
        // `recto`: lo que el swing no mueve (tu voz, que ya trae el suyo).
        for (const g of golpesDe(base + s, k * 4 + s)) eventos.push({ ...g, t: (s + (g.recto ? 0 : d) + (g.dentro ?? 0) * (1 - d)) / 4, velocity: g.velocity ?? 0.8, duracion: g.duracion ?? 0.2 })
      }
      return eventos
    },
    { bpm, tiempos: 1, alParar },
  )
  return { inicio: b.inicio, paso: b.pulso / 4, parar: b.parar }
}

/**
 * Bucle de ACORDES por compases (la barra de acordes del círculo, components/BarraAcordes.jsx): en cada compás k pregunta
 * qué suena (`eventosDe(k)` → [{ nota, t (en tiempos), duracion (s), velocity }] o []), así un acorde que se cambia se oye
 * en el compás siguiente sin cortar el bucle. Exclusivo como el del rack. Devuelve { inicio, compas, parar }.
 */
export function bucleCompases(eventosDe, { bpm = 90, tiempos = 4, alParar } = {}) {
  const b = bucleExclusivo(eventosDe, { bpm, tiempos, alParar })
  return { inicio: b.inicio, compas: b.compas, parar: b.parar }
}

/** Una pista sin fin (`iniciarPista`) que cuenta como LA reproducción del momento: otro sonido la para y avisa con alParar. */
function bucleExclusivo(porCompas, { bpm, tiempos, alParar }) {
  pararProgramado()
  const pista = iniciarPista(porCompas, { bpm, tiempos })
  let vivo = true
  const pararPista = pista.parar
  const parar = () => {
    if (!vivo) return
    vivo = false
    pararPista()
    if (sesion === yo) sesion = null
    alParar?.()
  }
  // `pararRitmo` (al cambiar de paso en una lección) también lo apaga y avisa.
  pista.parar = parar
  const yo = { parar }
  sesion = yo
  return pista
}

/** Una nota del 808 AHORA mismo (al dibujarla en el Piano roll o tocar su fila). */
export function nota808Ahora(nota, duracion = 0.5, velocity = 0.9, opciones) {
  startAudio()
  nota808(nota, tiempoAudio(), duracion, velocity, opciones)
}

/** Una nota de la melodía AHORA mismo, encima de lo que suene (al arrastrarla; M3.1). La anterior se calla. */
export function melodiaAhora(nota, duracion = 0.5, velocity = 0.8) {
  startAudio()
  if (haySolo()) soloCanales(null)
  const t = tiempoAudio()
  getLead().releaseAll(t)
  getLead().triggerAttackRelease(nota, duracion, t + 0.005, velocity)
}

/** El sinte de la melodía como teclas (varios dedos): suena hasta soltarla y no toca las notas del piano que acompaña («Tocar encima»). */
export const vozMelodia = {
  on(nota, velocity = 1) {
    startAudio()
    if (haySolo()) soloCanales(null)
    getLead().triggerAttack(nota, Tone.immediate(), velocity)
  },
  // Un pelo después de ahora: soltar en el mismo instante la dejaría colgada.
  off(nota) {
    getLead().triggerRelease(nota, Tone.immediate() + 0.03)
  },
  callar() {
    lead?.releaseAll()
  },
}

/** Un golpe de batería AHORA mismo, sin el margen de programación de Tone (para el pad: tiene que sonar al tocar). `forma`: la de la Caja de ritmos (P4.3). */
export function golpeAhora(nombre, velocity = 0.9, forma = null) {
  startAudio()
  if (haySolo()) soloCanales(null)
  if (forma) golpeCaja(nombre, tiempoAudio(), velocity, forma)
  else golpe(nombre, tiempoAudio(), velocity)
}

// Onda pura (seno) para demostrar frecuencias en Hz.
let sine = null
function getSine() {
  if (!sine) {
    sine = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.03, decay: 0.1, sustain: 0.9, release: 0.25 },
    }).toDestination()
    sine.volume.value = -10
  }
  return sine
}

/** Toca una frecuencia pura (Hz) durante `duracion` segundos. */
export function playFrequency(hz, duracion = 1.2) {
  startAudio()
  getSine().triggerAttackRelease(hz, duracion, Tone.now() + 0.05)
  return duracion
}

// El pad de frecuencias también es en vivo: Tone.immediate(), como las teclas (sin los 100 ms de Tone.now()).
let ataqueTono = null

/** Empieza una onda pura sostenida (para el pad de frecuencias). */
export function toneStart(hz) {
  startAudio()
  ataqueTono = Tone.immediate()
  getSine().triggerAttack(hz, ataqueTono)
}

/** Cambia la frecuencia de la onda sostenida, con un deslizamiento suave. */
export function toneSet(hz) {
  if (sine) sine.frequency.rampTo(hz, 0.04, Tone.immediate())
}

export function toneStop() {
  if (sine) sine.triggerRelease(horaSoltar(ataqueTono))
  ataqueTono = null
}

// ---------------------------------------------------------------------------
// "Borrador" de oído: notas al azar + ruido corto, para que la nota anterior
// no sirva de referencia (oído absoluto).
// ---------------------------------------------------------------------------

let ruido = null
function getRuido() {
  if (!ruido) {
    const filtro = new Tone.Filter(2500, 'lowpass').toDestination()
    ruido = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.01, decay: 0.15, sustain: 0.6, release: 0.2 },
    }).connect(filtro)
    ruido.volume.value = -16
  }
  return ruido
}

/**
 * Toca una ráfaga de notas cromáticas al azar repartidas por todo el teclado y
 * un soplo de ruido. Devuelve los segundos que hay que esperar antes de la
 * siguiente nota (incluye un silencio para "limpiar" la memoria).
 */
export function limpiarOido({ cantidad = 7 } = {}) {
  startAudio()
  initPiano()
  const inst = instrument()
  const t0 = Tone.now() + 0.05
  const paso = 0.09
  for (let i = 0; i < cantidad; i++) {
    const m = 36 + Math.floor(Math.random() * 49) // de Do2 a Do6
    const nota = Tone.Frequency(m, 'midi').toNote()
    inst.triggerAttackRelease(nota, 0.25, t0 + i * paso, 0.45 + Math.random() * 0.25)
  }
  const fin = cantidad * paso
  getRuido().triggerAttackRelease(0.45, t0 + fin)
  return fin + 0.45 + 0.9 // ráfaga + ruido + silencio
}

// ---------------------------------------------------------------------------
// Ruido rosa (práctica Frecuencias y lecciones de EQ, P2.2): parejo en cada octava, como el que se usa para afinar
// una mezcla. Sale por la salida general, así que pasa por la cadena de efectos que esté puesta.
// ---------------------------------------------------------------------------

let rosa = null
function getRosa() {
  if (!rosa) {
    rosa = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.02, decay: 0, sustain: 1, release: 0.06 },
    }).toDestination()
    rosa.volume.value = -10
  }
  return rosa
}

/**
 * Toca `veces` ráfagas de ruido rosa de `duracion` segundos con `pausa` entre ellas (un sonido más: corta y lo cortan
 * los demás). Devuelve la duración total.
 */
export function tocarRuido({ duracion = 1.2, veces = 1, pausa = 0.35, retraso = 0, alParar } = {}) {
  startAudio()
  const r = getRosa()
  const total = veces * duracion + (veces - 1) * pausa
  programar([{ t: retraso, nota: [], duracion: total }], {
    alParar: () => {
      r.triggerRelease(Tone.now())
      alParar?.()
    },
  })
  const t0 = Tone.now() + 0.05 + retraso
  for (let i = 0; i < veces; i++) r.triggerAttackRelease(duracion, t0 + i * (duracion + pausa))
  return retraso + total
}

/**
 * Tonos puros a la vez: los ARMÓNICOS de una nota (P2.9). `parciales`: [{ n, nivel (0–1), desde (s) }] sobre `base` (Hz);
 * `desde` = cuándo entra ese armónico (para oír «sin él y con él»). Es un sonido más: corta y lo cortan los demás.
 */
export function tocarTonos({ base, parciales, duracion = 1.4, retraso = 0, alParar }) {
  startAudio()
  const total = parciales.reduce((s, p) => s + p.nivel, 0)
  const volumen = 0.32 / Math.max(1, total)
  const maestro = new Tone.Gain(1).toDestination()
  const nodos = [maestro]
  programar([{ t: retraso, nota: [], duracion }], {
    alParar: () => {
      maestro.gain.setTargetAtTime(0, Tone.immediate(), 0.02)
      setTimeout(() => nodos.forEach((n) => n.dispose()), 250)
      alParar?.()
    },
  })
  const t0 = Tone.now() + 0.05 + retraso
  for (const { n, nivel, desde = 0 } of parciales) {
    const g = new Tone.Gain(0).connect(maestro)
    const o = new Tone.Oscillator(base * n, 'sine').connect(g)
    g.gain.setValueAtTime(0, t0 + desde)
    g.gain.linearRampToValueAtTime(nivel * volumen, t0 + desde + 0.03)
    g.gain.setValueAtTime(nivel * volumen, t0 + duracion - 0.12)
    g.gain.linearRampToValueAtTime(0, t0 + duracion)
    o.start(t0 + desde).stop(t0 + duracion + 0.02)
    nodos.push(o, g)
  }
  return retraso + duracion
}
