// CANALES (P2.3 «EQ: carácter y espacio»; propuesta aprobada: https://claude.ai/artifact/H6T2RnBtTx45GZyC2zYzY1).
// Como el MIXER de FL Studio: cada sonido entra a su propio canal y cada canal puede llevar sus efectos. Sin efectos, todo
// suena igual que antes (cada canal va directo a la salida general).
//
//   voz ─ entrada ─[ cadena del canal (audio/efectos.js → ponerCadena(efectos, { canal })) ]─ salida ─ fader ─ salida general
//                                                                              └─ espectro, seguidor del EQ dinámico
//
// `salida` es lo que el canal SUENA (después de sus efectos, antes del fader): ahí se mide el espectro y de ahí escucha
// el EQ dinámico de otro canal. El `fader` solo sirve para «Solo 808», «Solo bombo»… (silenciar sin que cambie nada más).
import * as Tone from 'tone'

/** Los canales, en el orden del Mixer: la batería, el 808 y el piano (acordes), el sinte de la melodía y la voz (P2.6). */
export const CANALES = ['bombo', 'caja', 'hats', 'perc', '808', 'acordes', 'melodia', 'voz']

/** De qué canal es cada golpe de batería (audio/bateria.js). */
export const CANAL_GOLPE = { kick: 'bombo', snare: 'caja', clap: 'caja', hat: 'hats', ohat: 'hats', click: 'perc', tom: 'perc', toque: 'perc', cencerro: 'perc' }

const canales = new Map()
let solos = null

function crear(id) {
  const entrada = new Tone.Gain()
  const salida = new Tone.Gain()
  const fader = new Tone.Gain(solos && !solos.includes(id) ? 0 : 1).toDestination()
  entrada.connect(salida)
  salida.connect(fader)
  const c = { id, entrada, salida, fader }
  canales.set(id, c)
  return c
}

const obtener = (id) => {
  if (!CANALES.includes(id)) throw new Error(`Canal desconocido: ${id}`)
  return canales.get(id) ?? crear(id)
}

/** La ENTRADA del canal: las voces se conectan aquí en vez de `toDestination()`. */
export const canal = (id) => obtener(id).entrada

/** Lo que suena del canal tras sus efectos (antes del fader): para medirlo o escucharlo desde otro canal. */
export const salidaCanal = (id) => obtener(id).salida

/**
 * El punto del canal donde se mete una cadena de efectos (audio/efectos.js): { desde, hacia, restaurar }. La cadena
 * desconecta `desde`, se pone entre `desde` y `hacia` y, al quitarla, `restaurar()` vuelve a unirlos.
 */
export function puntoCanal(id) {
  const { entrada, salida } = obtener(id)
  return {
    desde: entrada,
    hacia: salida,
    restaurar: () => {
      entrada.disconnect()
      entrada.connect(salida)
    },
  }
}

/**
 * Solo de canales: con una lista, suenan solo esos (los demás, en silencio); con null, todos. Tiene una rampa corta para
 * que no truene. Lo que mide el espectro no cambia (va antes del fader).
 */
export function soloCanales(ids) {
  solos = ids?.length ? [...ids] : null
  const t = Tone.immediate()
  for (const [id, c] of canales) c.fader.gain.rampTo(!solos || solos.includes(id) ? 1 : 0, 0.02, t)
}

/** ¿Hay algún canal en solo? */
export const haySolo = () => solos !== null

/** Los canales en solo (o null). */
export const canalesSolo = () => solos

/**
 * El ESPECTRO de un canal mientras se dibuja: pide un analizador (solo mientras se usa, para no gastar batería) y lo
 * devuelve con `valores()` = dB por banda de `bandas` (frecuencias en Hz, de grave a agudo) y `quitar()`.
 */
export function espectro(id, bandas) {
  const { salida } = obtener(id)
  const analizador = new Tone.Analyser({ type: 'fft', size: 2048, smoothing: 0.75 })
  salida.connect(analizador)
  const sr = Tone.getContext().sampleRate
  const ancho = sr / 2 / 2048
  let vivo = true
  return {
    valores() {
      if (!vivo) return bandas.map(() => -Infinity)
      const fft = analizador.getValue()
      // Cada banda toma el máximo de los bins que caen entre ella y la siguiente (en los graves, el bin más cercano).
      return bandas.map((hz, i) => {
        const a = Math.max(1, Math.floor((i ? Math.sqrt(hz * bandas[i - 1]) : hz) / ancho))
        const b = Math.max(a, Math.ceil((i < bandas.length - 1 ? Math.sqrt(hz * bandas[i + 1]) : hz) / ancho))
        let m = -Infinity
        for (let k = a; k <= b && k < fft.length; k++) m = Math.max(m, fft[k])
        return m
      })
    },
    quitar() {
      if (!vivo) return
      vivo = false
      try {
        salida.disconnect(analizador)
      } catch {
        // ya desconectado
      }
      analizador.dispose()
    },
  }
}
