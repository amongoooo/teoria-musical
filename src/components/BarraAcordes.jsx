import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Note } from 'tonal'
import { bucleCompases, latenciaAudio, melodiaAhora, playNotes, tiempoAudio } from '../audio/engine.js'
import { conPuntos } from '../theory/contorno.js'
import { TIEMPOS, contestar, notaDe, sinMelodia } from '../theory/melodiaCirculo.js'
import { mudarVoces, sonarVoces } from '../theory/vocesCirculo.js'
import { PLANTILLAS, conNovena, llenarConPlantilla, mostrarCifrado, puedeEsperar, romanoEn, sonarCifrado, suspender, transportar, vestir } from '../theory/progresion.js'
import { VAIVENES, acordesVaiven, casaEn, enCasaDe, mudarMelodia, nombreCorto, numerosVaiven } from '../theory/vaivenCirculo.js'
import { PLANTILLAS_TERCERA } from '../theory/medianteCirculo.js'
import { PLANTILLAS_PRESTADO, conPrestamo } from '../theory/prestadosCirculo.js'
import { N_FINALES, enElFinal, finalDe, nombreFinal } from '../theory/finalCirculo.js'
import { GENEROS_TOQUE, TOQUES, toqueEnBarra } from '../theory/toques.js'
import { CAMINOS, bajoJunto, caminoEn, conEmpujon, numeroEmpujon, siguienteCamino } from '../theory/empujonCirculo.js'
import { caben, conCadenas, fichasA } from '../theory/cadenaCirculo.js'
import { N_ESCENAS, alVolver, entraEn, tieneAlgo } from '../theory/escenasCirculo.js'
import { claro, oscuro, tinta } from '../ui/color.js'
import { Bombilla } from '../ui/Iconos.jsx'
import { RESORTE, SUBE } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { IconoPlay } from './BotonSonido.jsx'
import { useOpciones } from '../progress/opciones.js'
import { useProgreso } from '../progress/progreso.js'
import TocarEncima, { IconoTeclas } from './TocarEncima.jsx'
import MelodiaCirculo, { IconoLinea } from './MelodiaCirculo.jsx'
import VocesCirculo, { IconoHilos } from './VocesCirculo.jsx'
import { Tercera } from './UltimaCasa.jsx'
import HojaAcorde from './HojaAcorde.jsx'
import { fondoFuncion } from './MapaFunciones.jsx'

const COMPASES = [4, 8, 16]
const BPM_MIN = 60
const BPM_MAX = 160
const sinHuecos = (l) => Object.fromEntries(Object.entries(l).filter(([, x]) => x !== undefined))
const vacia = () => Array(16).fill('')
const DE_MELODIA = 'flex min-h-12 min-w-fit flex-1 items-center justify-center gap-2 rounded-2xl px-2 text-base font-bold transition-colors duration-200'

/**
 * Barra de acordes del explorador del círculo (#/circulo; propuesta aprobada: https://claude.ai/artifact/LBaYfaeknPBWDN3Vz3KUwE):
 * 4, 8 o 16 compases, un acorde por compás (vacío = silencio). Debajo de cada acorde, su número romano y su función
 * EN LA TONALIDAD ELEGIDA EN EL CÍRCULO (fuera de ella, en oro con bombilla); abajo, la progresión entera.
 * Suena en bucle con un cabezal; lo que cambias se oye en el compás siguiente. Plantillas de un toque y tempo.
 * «Tocar encima» (con la M3.1): un teclado sube desde abajo mientras la progresión da vueltas (TocarEncima.jsx).
 * «Melodía» (con la M3.2): una línea que se dibuja con el dedo sobre los acordes (MelodiaCirculo.jsx); suena mientras está a la vista.
 * «Contestar» (con la M3.4): repite cuatro compases de esa línea en los cuatro que siguen, con un final que cierra.
 * «Séptimas» (con la A3.1): cada tríada de la tonalidad suena con la suya. Es una capa: al quitarla, los acordes siguen como los pusiste.
 * Con la A3.2, el mismo botón sigue a las novenas: nada → séptimas → novenas → nada.
 * «Espera» (con la A3.3), en la hoja de cada compás: empieza en sus4 o sus2 y a la mitad llega a su acorde. Va encima de «Séptimas» y se muda con «Llevar a…».
 * «Voces» (con la A3.4): los hilos entre tus acordes; cada uno sube o baja mientras suena (VocesCirculo.jsx). También es una capa: al cerrarla suenan como antes.
 * «Toque» (con la A3.5): los mismos acordes con la mano, el sonido y la batería de lo-fi, neo-soul o R&B (theory/toques.js). No cambia los acordes ni el tempo.
 * Los cuatro vaivenes de los modos (con la A4.2; theory/vaivenCirculo.js), junto a las plantillas: la barra pasa a ese modo —números, séptimas, «Melodía» y «Tocar encima»— con su nota del color en oro, hasta otra plantilla o «Vaciar».
 * Los prestados (con la A4.3; theory/prestadosCirculo.js): en la hoja, los de la menor de la misma casa; dos plantillas más; y en «Melodía», la nota que choca con el prestado baja sola, solo en ese compás.
 * «Final» (con la A4.4; theory/finalCirculo.js): suena una vez y acaba en un compás más, la casa. Cada toque cambia cómo llega (solo el último compás); en menor, tocar la casa le sube la tercera. También es una capa.
 * «Escenas» (con la A4.5; theory/escenasCirculo.js): hasta tres versiones, 1 · 2 · 3; la nueva empieza como copia y, si suena, entra en el siguiente compás. El tempo y el toque son de todas.
 * «Empujón» (con la A5.1; theory/empujonCirculo.js): prendido, tocar un compás vuelve su segunda mitad el V7 del que sigue. Es una capa: si cambia el que sigue, cambia el empujón. En esa mitad la melodía que choca se mueve medio tono. Gana a «Espera». Con la A5.3, otro toque lo cambia: desde arriba (un 7), desde abajo (un °7) y nada.
 * «Cadena» (con la A5.2; theory/cadenaCirculo.js), en la hoja de cada compás: 1, 2 o 3 fichas de ii–V llenan los compases de antes, hasta llegar a él. Es una capa: al quitarla regresa lo escrito; el que se cambia a mano se queda. La melodía que choca se mueve sola, como con «Empujón».
 * «A una tercera» (con la A5.4; theory/medianteCirculo.js), en la hoja: las cuatro mediantes del acorde del compás anterior, cada una con la nota que se queda; y dos plantillas más en mayor.
 * No se guarda: es para escuchar ideas en el momento (pedido del usuario).
 *  - t: la tonalidad del círculo (`tonalidad(id)` de CirculoNodos)
 *  - casa: la nota donde empiezan los vaivenes (con «Modos», la casa que se eligió; si no, la tónica)
 *  - onSuena(cromas, ms): prender esas notas en el círculo y el teclado
 */
export default function BarraAcordes({ t, casa = t.tonica, color, onSuena }) {
  const [acordes, setAcordes] = useState(vacia)
  const [n, setN] = useState(8)
  const [bpm, setBpm] = useState(90)
  const [editando, setEditando] = useState(null)
  const [sonando, setSonando] = useState(false)
  const [cabezal, setCabezal] = useState(null)
  // Tonalidad en la que se escribieron los acordes, si después se eligió otra (para ofrecer «Llevar a…»).
  const [origen, setOrigen] = useState(null)
  const [modal, setModal] = useState(null) // el modo de los acordes, si salieron de un vaivén
  const [vestido, setVestido] = useState(0) // 1 = séptimas, 2 = novenas
  const [propios, setPropios] = useState({}) // con «Séptimas», los que se eligieron uno por uno: se quedan como están
  const [esperas, setEsperas] = useState({}) // { compás: 'sus4' | 'sus2' }
  const [empuja, setEmpuja] = useState(false)
  const [empujones, setEmpujones] = useState({}) // { compás: 'v7' | 'arriba' | 'abajo' }
  const [cadenas, setCadenas] = useState({}) // { compás de llegada: cuántas fichas }
  const [sueltos, setSueltos] = useState({}) // los que se cambiaron a mano dentro de una cadena
  const [conHilos, setConHilos] = useState(false)
  const [pos, setPos] = useState({}) // la altura de los acordes que se movieron en «Voces»
  const [toque, setToque] = useState(0) // 0 = sostenido; 1–3, GENEROS_TOQUE
  const [fin, setFin] = useState(0) // 0 = da vueltas; 1–3, cómo llega a la casa
  const [luz, setLuz] = useState(false) // en menor, la casa del final se vuelve mayor
  const [encima, setEncima] = useState(false)
  const [linea, setLinea] = useState(false)
  const [melodia, setMelodia] = useState(sinMelodia)
  const [tiempo, setTiempo] = useState(null)
  const [previo, setPrevio] = useState(null) // lo que había antes de «Contestar», mientras no se cambie nada
  const [escenas, setEscenas] = useState([]) // las que no están a la vista, por su lugar
  const [cual, setCual] = useState(0)
  const [pide, setPide] = useState(null) // la que entra en el siguiente compás
  const mesa = useRef(null)
  const { admin } = useOpciones()
  const progreso = useProgreso()
  const conEncima = Boolean(progreso?.lecciones?.['6.1']?.completada || admin)
  const conLinea = Boolean(progreso?.lecciones?.['6.2']?.completada || admin)
  const conSeptimas = Boolean(progreso?.lecciones?.['7.1']?.completada || admin)
  const conNovenas = Boolean(progreso?.lecciones?.['7.2']?.completada || admin)
  const conEsperas = Boolean(progreso?.lecciones?.['7.3']?.completada || admin)
  const conVoces = Boolean(progreso?.lecciones?.['7.4']?.completada || admin)
  const conToque = Boolean(progreso?.lecciones?.['7.5']?.completada || admin)
  const conRespuesta = Boolean(progreso?.lecciones?.['6.4']?.completada || admin)
  const conVaiven = Boolean(progreso?.lecciones?.['8.2']?.completada || admin)
  const conPrestados = Boolean(progreso?.lecciones?.['8.3']?.completada || admin)
  const conFinal = Boolean(progreso?.lecciones?.['8.4']?.completada || admin)
  const conEscenas = Boolean(progreso?.lecciones?.['8.5']?.completada || admin)
  const conEmpujones = Boolean(progreso?.lecciones?.['9.1']?.completada || admin)
  const conCaminos = Boolean(progreso?.lecciones?.['9.3']?.completada || admin)
  const conTerceras = Boolean(progreso?.lecciones?.['9.4']?.completada || admin)
  const conCadena = Boolean(progreso?.lecciones?.['9.2']?.completada || admin)
  // La melodía vive en la tonalidad de los acordes: con «Llevar a…» se mudan juntos.
  const suya = modal ?? origen ?? t
  /** El mismo modo en la casa que está elegida ahora, si es otra: a donde se puede llevar. */
  const otraCasa = modal && Note.chroma(casa) !== Note.chroma(modal.tonica) ? enCasaDe(casa, modal.modo) : null
  const destino = modal ? otraCasa : origen && t
  const tonalidad = modal && !otraCasa ? modal : t
  const final = finalDe(fin, suya, { luz, vestido })
  const { acordes: escritos, de: enCadena } = conCadenas(acordes, cadenas, { n, sueltos, ultimo: final?.va[0], t: suya })
  /** ¿Lo escribió una cadena? */
  const deCadena = (i) => enCadena[i] !== undefined && !sueltos[i]
  const puestos = vestido ? escritos.map((a, i) => (propios[i] && !deCadena(i) ? a : (vestido === 2 ? conNovena : vestir)(a, suya))) : escritos
  /** Lo que se oye en cada compás: con «Final», el último cambia. */
  const oidos = final ? puestos.map((a, i) => (i === n - 1 ? final.va.at(-1) : a)) : puestos
  const alturas = final ? { ...pos, [n - 1]: pos.fin } : pos
  /** El acorde que puede llevar el compás `i` en su segunda mitad por ese camino, o null; y el que lleva, con «Empujón» prendido. */
  const porAhi = (i, por) => (final && i >= n - 1 ? null : caminoEn(oidos, i, n, por))
  const caminos = conCaminos ? CAMINOS : ['v7']
  const puedeEmpujar = (i) => caminos.some((por) => porAhi(i, por))
  const empujaDe = (i) => (empuja && empujones[i] ? porAhi(i, empujones[i]) : null)
  /** El acorde que suena en el tiempo `k`, contando el compás de la casa. */
  const acordeEn = (k) => {
    const i = Math.floor(k / TIEMPOS)
    return final && i === n ? final.casa : final && i === n - 1 ? enElFinal(final, k % TIEMPOS) : ((k % TIEMPOS >= TIEMPOS / 2 && empujaDe(i)) || puestos[i])
  }

  /** Cómo espera el compás `i`, o nada (si su acorde ya no tiene tercera, tampoco). */
  const esperaDe = (i) => (!empujaDe(i) && !(final && i >= n - 1) && puedeEsperar(puestos[i]) ? esperas[i] : undefined)

  /** La nota de la melodía en la fila `g` del tiempo `k`: { nota, baja, sube }. */
  const cantaEn = (g, k) => {
    const i = Math.floor(k / TIEMPOS)
    const nuevo = (k % TIEMPOS >= TIEMPOS / 2 && empujaDe(i)) || (deCadena(i) && puestos[i])
    return nuevo ? conEmpujon(notaDe(suya.mayor, g), nuevo) : enSuAcorde(g, k)
  }
  const enSuAcorde = (g, k) => conPrestamo(g, conPrestados ? acordeEn(k) : '', suya)

  const bucle = useRef(null)
  const reinicia = useRef(false)
  const reloj = useRef(0)
  const actual = useRef(null)
  actual.current = { acordes: puestos, final, acordeEn, modal, esperaDe, empujaDe, n, onSuena, encima, melodia: linea ? melodia : null, pos: conHilos ? alturas : null, cantaEn, toque: TOQUES[GENEROS_TOQUE[toque - 1]], pide, irAEscena, oidos, empujones }

  /** Deja guardada la escena de ahora y pone la `j`; si no tenía nada, empieza como copia de esta. */
  function irAEscena(j) {
    const esta = { acordes, n, modal, origen, vestido, propios, esperas, empuja, empujones, cadenas, sueltos, pos, melodia, fin, luz, de: t }
    const otra = alVolver(escenas[j] ?? esta, t)
    setEscenas((l) => Array.from({ length: N_ESCENAS }, (_, i) => (i === cual ? (tieneAlgo(esta) ? esta : null) : i === j ? null : (l[i] ?? null))))
    setCual(j)
    setPide(null)
    setEditando(null)
    setPrevio(null)
    setAcordes(otra.acordes)
    setN(otra.n)
    setModal(otra.modal)
    setOrigen(otra.origen)
    setVestido(otra.vestido)
    setPropios(otra.propios)
    setEsperas(otra.esperas)
    setEmpuja(otra.empuja)
    setEmpujones(otra.empujones)
    setCadenas(otra.cadenas)
    setSueltos(otra.sueltos)
    setPos(otra.pos)
    setMelodia(otra.melodia)
    setFin(otra.fin)
    setLuz(otra.luz)
  }

  // Al elegir otra tonalidad en el círculo, los acordes se quedan (cambian sus números); si sus notas son otras,
  // aparece «Llevar a…» (desde la tonalidad en la que se escribieron).
  const anterior = useRef(t)
  useEffect(() => {
    const prev = anterior.current
    anterior.current = t
    if (prev.id === t.id) return
    setOrigen((o) => {
      if (actual.current.modal) return null
      const base = o ?? prev
      return actual.current.acordes.some(Boolean) && base.mayor !== t.mayor ? base : null
    })
  }, [t.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const parar = () => bucle.current?.parar()
  useEffect(() => () => parar(), [])
  // El tempo cambia: el bucle vuelve a empezar con el nuevo (solo si ya sonaba).
  useEffect(() => {
    if (bucle.current) empezar()
  }, [bpm]) // eslint-disable-line react-hooks/exhaustive-deps

  /** ¿El de ese compás llega a medio tono? Entonces su bajo va junto al que sigue. */
  const camina = (i) => actual.current.empujones[i] !== 'v7'

  /** Lo que entra en el tiempo `k` (de los 4 de cada compás) y cuántos tiempos dura: { bajo, notas, dura } o null. */
  const entra = (k) => {
    const { acordes: a, n: m, final: f, acordeEn: suyo, esperaDe: espera, empujaDe: empujon, pos: alturas, oidos: oye } = actual.current
    const mitad = TIEMPOS / 2
    const p = k % TIEMPOS
    const i = f ? Math.floor(k / TIEMPOS) : Math.floor(k / TIEMPOS) % m
    if (f && i >= m - 1) {
      const dos = i === m - 1 && f.va.length > 1
      if (i > m || (p && !(dos && p === mitad))) return null
      return { ...(alturas ? sonarVoces(suyo(k), alturas[i]) : sonarCifrado(suyo(k))), dura: dos ? mitad : TIEMPOS }
    }
    const v7 = empujon(i)
    if (v7) {
      const x = p === 0 ? a[i] : p === mitad ? v7 : null
      const c = x && (alturas ? sonarVoces(x, alturas[i]) : sonarCifrado(x))
      return c && { ...(p && camina(i) ? bajoJunto(c, oye[(i + 1) % m]) : c), dura: mitad }
    }
    const c = p === 0 || (p === mitad && espera(i)) ? (alturas ? sonarVoces(a[i], alturas[i]) : sonarCifrado(a[i])) : null
    if (!c) return null
    return espera(i) ? { ...(p ? c : suspender(c, a[i], espera(i))), dura: mitad } : { ...c, dura: TIEMPOS }
  }

  /** Lo mismo con un toque: los golpes de su mano y su batería. */
  const conSuToque = (q, k) => {
    const { acordes: a, n: m, final: f, esperaDe: espera, empujaDe: empujon, pos: alturas, oidos: oye } = actual.current
    const i = f ? Math.floor(k / TIEMPOS) : Math.floor(k / TIEMPOS) % m
    const suena = (x) => (alturas ? sonarVoces(x, alturas[i]) : sonarCifrado(x))
    if (f && i === m - 1) return toqueEnBarra(q, suena(f.va.at(-1)), k % TIEMPOS, bpm, f.va.length > 1 ? suena(f.va[0]) : null)
    if (empujon(i)) return toqueEnBarra(q, camina(i) ? bajoJunto(suena(empujon(i)), oye[(i + 1) % m]) : suena(empujon(i)), k % TIEMPOS, bpm, suena(a[i]))
    const c = suena(a[i])
    return toqueEnBarra(q, c, k % TIEMPOS, bpm, c && espera(i) ? suspender(c, a[i], espera(i)) : null)
  }

  /** Suena en bucle desde el compás `desde`; con «Final», una sola vez, hasta la casa. */
  const empezar = (desde = 0) => {
    cancelAnimationFrame(reloj.current)
    const compas = (60 / bpm) * 4
    // Al cambiar de escena, el tiempo `j` del bucle es otro lugar de la progresión: { j, k }.
    let salto = { j: 0, k: desde * TIEMPOS }
    reinicia.current = true
    const b = bucleCompases(
      // Tiempo por tiempo: lo que se dibuja se oye enseguida. El acorde entra en el 1 de su compás; si espera, llega en el 3.
      (j) => {
        const { pide: otra, irAEscena: poner, n: antes } = actual.current
        const aqui = salto.k + j - salto.j
        if (otra !== null && j && aqui % TIEMPOS === 0) {
          // Ya dibujada, lo que sigue lee la nueva: entra con su compás.
          flushSync(() => poner(otra))
          salto = { j, k: entraEn(Math.floor(aqui / TIEMPOS) % antes, actual.current.n) * TIEMPOS }
        }
        const k = salto.k + j - salto.j
        const { n: m, final: f, encima: debajo, melodia: canta, cantaEn: enSuTono, toque } = actual.current
        // La casa del final se queda sonando, sin batería ni melodía.
        const enCasa = f && k >= m * TIEMPOS
        const q = enCasa ? null : toque
        const c = q ? null : entra(k)
        const g = enCasa ? null : (canta?.[k % (m * TIEMPOS)] ?? null)
        return [
          ...(q ? conSuToque(q, k) : []),
          ...(c ? [{ nota: [c.bajo, ...c.notas], t: 0, duracion: ((compas * c.dura) / TIEMPOS) * 0.95, velocity: debajo || canta ? 0.35 : 0.7 }] : []),
          ...(g === null ? [] : [{ nota: enSuTono(g, k % (m * TIEMPOS)).nota, t: 0, duracion: (compas / TIEMPOS) * 0.94, velocity: 0.8, inst: 'melodia' }]),
        ]
      },
      {
        bpm,
        tiempos: 1,
        alParar: () => {
          if (bucle.current === b) bucle.current = null
          cancelAnimationFrame(reloj.current)
          setSonando(false)
          setCabezal(null)
          setTiempo(null)
          // Si se calla antes del siguiente compás, la que se pidió queda puesta.
          if (!reinicia.current && actual.current.pide !== null) actual.current.irAEscena(actual.current.pide)
        },
      },
    )
    reinicia.current = false
    bucle.current = b
    setSonando(true)
    let ultimo = -1
    const tic = () => {
      if (bucle.current !== b) return
      const pos = (tiempoAudio() - b.inicio - latenciaAudio()) / b.compas
      if (pos >= 0 && Math.floor(pos) !== ultimo) {
        ultimo = Math.floor(pos)
        const { n: m, final: f, onSuena: prender } = actual.current
        const k = salto.k + ultimo - salto.j
        // El último pedacito de la escena de antes, con la nueva ya dibujada.
        if (ultimo < salto.j) return void (reloj.current = requestAnimationFrame(tic))
        if (f && k >= (m + 1) * TIEMPOS) return b.parar()
        setCabezal(f ? Math.floor(k / TIEMPOS) : Math.floor(k / TIEMPOS) % m)
        setTiempo(f ? k : k % (m * TIEMPOS))
        const c = entra(k)
        if (c) prender?.([c.bajo, ...c.notas].map(Note.chroma), ((compas * c.dura) / TIEMPOS) * 900)
      }
      reloj.current = requestAnimationFrame(tic)
    }
    reloj.current = requestAnimationFrame(tic)
  }

  /** Oír un acorde suelto (al elegirlo); con el bucle sonando, ya se oirá en su compás. */
  const oir = (norm, espera) => {
    const c = sonarCifrado(norm)
    if (!c || bucle.current) return
    if (espera && puedeEsperar(norm)) return playNotes([suspender(c, norm, espera), c].map((x) => [x.bajo, ...x.notas]), { intervalo: 0.8, duracion: 1, velocidad: 0.75 })
    playNotes([c.bajo, ...c.notas], { modo: 'acorde', duracion: 1.4, velocidad: 0.75 })
    onSuena?.([c.bajo, ...c.notas].map(Note.chroma), 700)
  }

  /** El de antes y luego este: así se oye el salto. */
  const unoYOtro = (a, b) => {
    if (bucle.current) return
    playNotes([a, b].map(sonarCifrado).map((c) => [c.bajo, ...c.notas]), { intervalo: 0.9, duracion: 1.2, velocidad: 0.75 })
  }

  const cambiar = (i, norm) => {
    setAcordes((a) => a.map((x, j) => (j === i ? norm : x)))
    if (enCadena[i] !== undefined) setSueltos((l) => ({ ...l, [i]: true }))
    if (vestido) setPropios((l) => ({ ...l, [i]: true }))
    if (!norm) setEsperas((l) => ({ ...l, [i]: undefined }))
  }
  const esperar = (i, espera) => {
    setEsperas((l) => ({ ...l, [i]: espera }))
    oir(puestos[i], espera)
  }
  /** La cadena que pasa por el compás `i`, o la que puede llegar a él: { hacia, acorde, cuantas, caben, desde(n) }; null si ahí no hay lugar. */
  const cadenaDe = (i) => {
    const d = enCadena[i] ?? i
    const acorde = final && d === n - 1 ? final.va[0] : puestos[d]
    return caben(d) && fichasA(acorde, 1, suya) ? { hacia: d, acorde, cuantas: enCadena[d - 1] === d ? Math.min(cadenas[d], caben(d)) : 0, caben: caben(d), desde: (k) => fichasA(acorde, k, suya)[0] } : null
  }
  /** Poner `k` fichas hacia el compás `d` (0 = quitarla); si no suena nada, empieza con ella, para oír cómo llega. */
  const encadenar = (d, k) => {
    flushSync(() => {
      setCadenas((l) => ({ ...l, [d]: k }))
      setSueltos((l) => Object.fromEntries(Object.entries(l).filter(([i]) => enCadena[i] !== d && !(i < d && i >= d - 2 * k))))
    })
    if (k && !bucle.current) empezar(d - 2 * k)
  }
  const alternarEmpujon = () => {
    conAcordes()
    setEmpuja(!empuja)
  }
  /** Poner, cambiar o quitar el de un compás; si no suena nada, empieza ahí, para oír cómo llega. */
  const empujar = (i) => {
    flushSync(() => setEmpujones((l) => ({ ...l, [i]: siguienteCamino(empujaDe(i) ? l[i] : null, (por) => caminos.includes(por) && porAhi(i, por)) })))
    if (!bucle.current) empezar(i)
  }
  const alternarSeptimas = () => {
    const sigue = (vestido + 1) % (conNovenas ? 3 : 2)
    conAcordes()
    setVestido(sigue)
    // De séptimas a novenas, lo elegido a mano se queda.
    if (sigue !== 2) setPropios({})
    if (!bucle.current) empezar()
  }
  /** Se oye la llegada: desde el compás de antes. Al quitarlo, se calla. */
  const alternarFinal = () => {
    const sigue = (fin + 1) % (N_FINALES + 1)
    parar()
    flushSync(() => {
      conAcordes()
      setFin(sigue)
    })
    if (sigue) empezar(n - 2)
  }
  const prender = () => {
    parar()
    flushSync(() => setLuz(!luz))
    empezar(n - 1)
  }
  const pedirEscena = (j) => {
    if (bucle.current) return setPide(j === cual ? null : j)
    if (j === cual) return
    flushSync(conAcordes)
    flushSync(() => actual.current.irAEscena(j))
    empezar()
  }
  const alternarToque = () => {
    conAcordes()
    setToque((toque + 1) % (GENEROS_TOQUE.length + 1))
    if (!bucle.current) empezar()
  }
  /** Los acordes pasan a otra tonalidad (o a un modo) en la misma casa: la melodía conserva su lugar desde ella. */
  const pasarA = (m) => {
    setMelodia((l) => mudarMelodia(l, casaEn(suya), casaEn(m ?? t)))
    setModal(m)
  }
  const plantilla = (p) => {
    pasarA(null)
    llenar(llenarConPlantilla(p, n, t))
  }
  const vaiven = (id) => {
    const m = enCasaDe(casa, id)
    pasarA(m)
    llenar(Array.from({ length: n }, (_, i) => acordesVaiven(m)[i % 2]))
  }
  const llenar = (nuevos) => {
    setAcordes([...nuevos, ...vacia()].slice(0, 16))
    setPropios({})
    setEsperas({})
    setEmpujones({})
    setCadenas({})
    setSueltos({})
    setPos({})
    setOrigen(null)
  }
  /** Con la barra vacía, la primera plantilla: la melodía necesita algo debajo. */
  const conAcordes = () => visibles.some(Boolean) || plantilla(PLANTILLAS[t.menor ? 'menor' : 'mayor'][0])
  const abrirLinea = () => {
    if (!linea) conAcordes()
    setLinea(!linea)
  }
  const abrirHilos = () => {
    if (!conHilos) conAcordes()
    setConHilos(!conHilos)
  }
  const dibujar = (puntos) => {
    setMelodia((l) => conPuntos(l, puntos))
    if (!bucle.current) {
      const [k, g] = puntos.at(-1)
      melodiaAhora(cantaEn(g, k).nota, 0.25)
      empezar()
    }
  }
  const poner = (x) => {
    setMelodia(x.melodia)
    setAcordes(x.acordes)
    setN(x.n)
    setEsperas(x.esperas)
    setEmpujones(x.empujones)
    setCadenas(x.cadenas)
    setSueltos(x.sueltos)
    setPos(x.pos)
  }
  const responder = (desde) => {
    const antes = { melodia, acordes, n, esperas, empujones, cadenas, sueltos, pos }
    const nueva = contestar({ ...antes, desde, suenan: escritos }, suya)
    if (!nueva) return
    // Los compases que repiten acordes, también en lo que se eligió a mano, en sus esperas y en sus voces.
    const repite = (l) => Object.fromEntries(acordes.map((_, i) => [i, nueva.acordes[i] === acordes[i] ? l[i] : l[i - 4]]))
    const capas = { esperas, empujones, cadenas, sueltos }
    const despues = nueva.acordes === acordes ? { ...antes, ...nueva } : { ...nueva, ...Object.fromEntries(Object.entries(capas).map(([x, l]) => [x, repite(l)])), pos: sinHuecos(repite(pos)) }
    poner(despues)
    if (nueva.acordes !== acordes) setPropios(repite)
    setPrevio({ antes, despues })
    if (!bucle.current) empezar()
  }
  const { antes, despues } = previo ?? {}
  const sinCambios = despues?.melodia === melodia && despues.acordes === acordes && despues.n === n && despues.esperas === esperas && despues.empujones === empujones && despues.cadenas === cadenas && despues.sueltos === sueltos && despues.pos === pos
  /** El teclado sube y la progresión suena. */
  const abrirEncima = () => {
    conAcordes()
    setEncima(true)
    if (!bucle.current) empezar()
    // La barra queda arriba y el teclado abajo: las dos a la vista.
    requestAnimationFrame(() => mesa.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }))
  }
  const vaciar = () => {
    pasarA(null)
    setAcordes(vacia())
    setVestido(0)
    setEmpuja(false)
    if (!escenas.some(Boolean)) setToque(0)
    setFin(0)
    setLuz(false)
    setEsperas({})
    setEmpujones({})
    setCadenas({})
    setSueltos({})
    setPos({})
    setOrigen(null)
  }
  const llevar = () => {
    setPos(mudarVoces(puestos, pos, suya.mayor, destino.mayor))
    setAcordes((a) => a.map((x) => transportar(x, suya.mayor, destino.mayor)))
    if (modal) setModal(destino)
    setOrigen(null)
  }
  const tempo = (d) => setBpm((b) => Math.min(BPM_MAX, Math.max(BPM_MIN, b + d)))

  const visibles = puestos.slice(0, n)
  const numeros = visibles.map((a, i) => {
    const x = romanoEn(a, tonalidad)
    const sigue = oidos[i + 1]
    // En una cadena, los V7 caen siempre a un número impar de compases de la llegada.
    return deCadena(i) && !x.dentro && !sueltos[i + 1] && (enCadena[i] - i) % 2 ? numeroEmpujon(a, sigue, tonalidad) : x
  })
  const numeros2 = visibles.map((_, i) => empujaDe(i) && numeroEmpujon(empujaDe(i), oidos[(i + 1) % n], tonalidad, empujones[i]))
  /** La progresión en números: cada acorde y, si lleva, su empujón. */
  const enLinea = numeros.flatMap((x, i) => (numeros2[i] ? [x, numeros2[i]] : [x]))
  const numerosFinal = final && [...final.va, final.casa].map((a) => romanoEn(a, tonalidad))

  return (
    <section className="flex flex-col gap-3" data-barra-acordes aria-label="Barra de acordes">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-titulo text-2xl font-bold tracking-tight">Progresión</h2>
        <Segmentado opciones={COMPASES} actual={n} onCambiar={setN} />
      </div>

      <div ref={mesa} className="flex scroll-mt-4 flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-3">
        <div className="flex items-center justify-between gap-2">
          <Pulsable
            onClick={() => (sonando ? parar() : empezar())}
            data-barra-play
            aria-pressed={sonando}
            className={`flex min-h-12 w-[9.5rem] shrink-0 items-center gap-3 rounded-2xl border py-1.5 pl-2 pr-3 text-base font-medium transition-colors duration-200 ${
              sonando ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'
            }`}
          >
            <IconoPlay sonando={sonando} />
            {sonando ? 'Parar' : 'Reproducir'}
          </Pulsable>
          <div className="flex items-center gap-0.5">
            <Pulsable onClick={() => tempo(-5)} disabled={bpm <= BPM_MIN} aria-label="Más lento" className="grid size-11 place-items-center rounded-full bg-zinc-100 text-2xl font-semibold text-zinc-700 disabled:text-zinc-400">
              −
            </Pulsable>
            <span className="flex min-w-12 flex-col items-center font-dato font-medium leading-tight tabular-nums text-zinc-700" data-bpm={bpm}>
              <span className="text-base">{bpm}</span>
              <span className="text-xs text-zinc-500">BPM</span>
            </span>
            <Pulsable onClick={() => tempo(5)} disabled={bpm >= BPM_MAX} aria-label="Más rápido" className="grid size-11 place-items-center rounded-full bg-zinc-100 text-2xl font-semibold text-zinc-700 disabled:text-zinc-400">
              +
            </Pulsable>
          </div>
        </div>

        {conEscenas && (
          <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Escenas" data-escenas={cual + 1}>
            {Array.from({ length: N_ESCENAS }, (_, j) => {
              const esta = j === cual
              const e = esta ? { modal, origen } : escenas[j]
              const nombre = e && (e.modal ?? e.origen ?? (esta ? t : e.de)).nombre
              return (
                <Pulsable
                  key={j}
                  onClick={() => pedirEscena(j)}
                  data-escena={j + 1}
                  data-pide={pide === j ? '' : undefined}
                  aria-pressed={esta}
                  aria-label={`Escena ${j + 1}${nombre ? `, ${nombre}` : ', nueva'}`}
                  className={`flex min-h-12 min-w-0 flex-col items-center justify-center rounded-2xl border-2 px-1 transition-colors duration-200 ${
                    esta ? 'border-transparent bg-armonia-relleno text-blanco' : pide === j ? 'animate-pulse border-armonia bg-armonia-suave text-armonia-tinta' : e ? 'border-transparent bg-armonia-suave text-armonia-tinta' : 'border-dashed border-zinc-300 text-zinc-600'
                  }`}
                >
                  <span className="font-dato text-base font-medium leading-5">{j + 1}</span>
                  {nombre && <span className="max-w-full truncate text-[13px] leading-4">{nombre}</span>}
                </Pulsable>
              )
            })}
          </div>
        )}

        {linea && (
          <MelodiaCirculo
            t={suya}
            n={n}
            acordes={oidos}
            melodia={melodia}
            tiempo={final && tiempo >= n * TIEMPOS ? null : tiempo}
            cantaEn={cantaEn}
            onPuntos={dibujar}
            onQuitar={(i) => setMelodia((l) => conPuntos(l, [[i, null]]))}
            onBorrar={() => setMelodia(sinMelodia())}
            onContestar={conRespuesta ? responder : null}
            onDeshacer={sinCambios ? () => poner(antes) : null}
          />
        )}

        {conHilos && (
          <VocesCirculo
            n={n}
            acordes={oidos}
            pos={alturas}
            cabezal={cabezal}
            onPoner={(i, m) => setPos((l) => ({ ...l, [final && i === n - 1 ? 'fin' : i]: m }))}
            onSoltar={() => bucle.current || empezar()}
          />
        )}

        <motion.div layout className="grid grid-cols-4 gap-1.5" role="list">
          <AnimatePresence initial={false}>
            {visibles.map((a, i) =>
              final && i === n - 1 ? (
                <CasillaFinal key={i} i={i} va={final.va} numeros={numerosFinal} cual={cabezal === i ? (tiempo % TIEMPOS < TIEMPOS / 2 || final.va.length < 2 ? 0 : 1) : null} color={color} onTocar={alternarFinal} />
              ) : empujaDe(i) ? (
                <CasillaEmpujon key={i} i={i} por={empujones[i]} cambia={conCaminos} acorde={a} v7={empujaDe(i)} sigue={oidos[(i + 1) % n]} numeros={[numeros[i], numeros2[i]]} cual={cabezal === i ? (tiempo % TIEMPOS < TIEMPOS / 2 ? 0 : 1) : null} color={color} onTocar={() => empujar(i)} />
              ) : (
                <Casilla key={i} i={i} acorde={a} espera={esperaDe(i)} numero={numeros[i]} suena={cabezal === i} color={color} cadena={deCadena(i)} empuja={empuja ? puedeEmpujar(i) : null} onTocar={() => (empuja ? empujar(i) : setEditando(i))} />
              ),
            )}
          </AnimatePresence>
        </motion.div>

        {final && <CasaFinal casa={final.casa} numero={numerosFinal.at(-1)} suena={cabezal === n} color={color} luz={suya.menor ? luz : null} onPrender={prender} />}

        <Linea numeros={final ? [...enLinea.slice(0, -1), ...numerosFinal] : enLinea} />

        {(conSeptimas || conNovenas || conVoces || conToque || conEmpujones || conLinea || conFinal || (conEncima && !encima)) && (
          <div className="flex flex-wrap gap-2">
            {(conSeptimas || conNovenas) && (
              <Pulsable onClick={alternarSeptimas} data-septimas={vestido} aria-pressed={vestido > 0} className={`${DE_MELODIA} ${vestido ? 'bg-armonia-relleno text-blanco' : 'bg-armonia-suave text-armonia-tinta'}`}>
                {vestido === 2 ? 'Novenas' : 'Séptimas'}
                {conNovenas && (
                  <span className="flex flex-col-reverse gap-1" aria-hidden>
                    {[1, 2].map((x) => (
                      <span key={x} className={`size-1.5 rounded-full bg-current ${vestido >= x ? '' : 'opacity-35'}`} />
                    ))}
                  </span>
                )}
              </Pulsable>
            )}
            {conVoces && (
              <Pulsable onClick={abrirHilos} data-voces aria-pressed={conHilos} className={`${DE_MELODIA} ${conHilos ? 'bg-armonia-relleno text-blanco' : 'bg-armonia-suave text-armonia-tinta'}`}>
                <IconoHilos className="size-6 shrink-0" />
                Voces
              </Pulsable>
            )}
            {conToque && (
              <Pulsable
                onClick={alternarToque}
                data-toque={toque}
                aria-pressed={toque > 0}
                aria-label={toque ? `Toque: ${TOQUES[GENEROS_TOQUE[toque - 1]].nombre}` : 'Toque'}
                className={`${DE_MELODIA} ${toque ? 'bg-armonia-relleno text-blanco' : 'bg-armonia-suave text-armonia-tinta'}`}
              >
                {toque ? TOQUES[GENEROS_TOQUE[toque - 1]].nombre : 'Toque'}
                <span className="flex flex-col-reverse gap-1" aria-hidden>
                  {GENEROS_TOQUE.map((id, i) => (
                    <span key={id} className={`size-1.5 rounded-full bg-current ${toque > i ? '' : 'opacity-35'}`} />
                  ))}
                </span>
              </Pulsable>
            )}
            {conEmpujones && (
              <Pulsable onClick={alternarEmpujon} data-empujon-capa aria-pressed={empuja} className={`${DE_MELODIA} ${empuja ? 'bg-armonia-relleno text-blanco' : 'bg-armonia-suave text-armonia-tinta'}`}>
                Empujón
                <Flecha className="w-5 shrink-0" />
              </Pulsable>
            )}
            {conFinal && (
              <Pulsable
                onClick={alternarFinal}
                data-final={fin}
                aria-pressed={fin > 0}
                aria-label={final ? `Final: ${nombreFinal(final, suya)}` : 'Final'}
                className={`${DE_MELODIA} ${fin ? 'bg-armonia-relleno text-blanco' : 'bg-armonia-suave text-armonia-tinta'}`}
              >
                <span className={final ? 'whitespace-nowrap font-dato font-medium' : ''}>{final ? nombreFinal(final, suya) : 'Final'}</span>
                <span className="flex flex-col-reverse gap-1" aria-hidden>
                  {Array.from({ length: N_FINALES }, (_, i) => (
                    <span key={i} className={`size-1.5 rounded-full bg-current ${fin > i ? '' : 'opacity-35'}`} />
                  ))}
                </span>
              </Pulsable>
            )}
            {conLinea && (
              <Pulsable onClick={abrirLinea} data-melodia aria-pressed={linea} className={`${DE_MELODIA} ${linea ? 'bg-melodia-relleno text-blanco' : 'bg-melodia-suave text-melodia-tinta'}`}>
                <IconoLinea className="size-6 shrink-0" />
                Melodía
              </Pulsable>
            )}
            {conEncima && !encima && (
              <Pulsable onClick={abrirEncima} data-tocar-encima className={`${DE_MELODIA} bg-melodia-suave text-melodia-tinta`}>
                <IconoTeclas className="size-6 shrink-0" />
                Tocar encima
              </Pulsable>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {destino && (
          <motion.div {...SUBE} key="llevar">
            <Pulsable
              onClick={llevar}
              data-llevar
              className="flex min-h-12 w-full items-center justify-center rounded-2xl px-4 text-base font-bold"
              style={{ background: claro(color), color: tinta(color) }}
            >
              Llevar a {destino.nombre}
            </Pulsable>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap gap-2" data-plantillas>
        {[...PLANTILLAS[t.menor ? 'menor' : 'mayor'], ...(conPrestados && !t.menor ? PLANTILLAS_PRESTADO : []), ...(conTerceras && !t.menor ? PLANTILLAS_TERCERA : [])].map((p) => (
          <Pulsable
            key={p}
            onClick={() => plantilla(p)}
            data-plantilla={p}
            className="min-h-11 rounded-full border-2 border-zinc-200 bg-white px-3.5 font-dato text-base font-medium text-zinc-800"
          >
            {p.replaceAll(' ', '–')}
          </Pulsable>
        ))}
        {conVaiven &&
          VAIVENES.map((id) => {
            const puesto = modal?.modo === id && !otraCasa
            return (
              <Pulsable
                key={id}
                onClick={() => vaiven(id)}
                data-vaiven={id}
                aria-pressed={puesto}
                className={`flex min-h-11 items-center gap-2 rounded-full px-3.5 text-base font-medium ${puesto ? 'bg-armonia-relleno text-blanco' : 'bg-armonia-suave text-armonia-tinta'}`}
              >
                <span className="font-dato">{numerosVaiven(id)}</span>
                {nombreCorto(id)}
              </Pulsable>
            )
          })}
        {acordes.some(Boolean) && (
          <Pulsable onClick={vaciar} data-vaciar-todo className="min-h-11 rounded-full bg-zinc-100 px-4 text-base font-bold text-zinc-600">
            Vaciar
          </Pulsable>
        )}
      </div>

      {/* Lugar para que lo de abajo no quede detrás del teclado. */}
      {encima && <div className="h-72" aria-hidden />}
      <TocarEncima
        abierto={encima}
        acorde={cabezal == null ? '' : acordeEn(tiempo)}
        espera={cabezal != null && tiempo % TIEMPOS < TIEMPOS / 2 ? esperaDe(cabezal) : undefined}
        sigue={cabezal == null ? '' : empujaDe(cabezal) && tiempo % TIEMPOS < TIEMPOS / 2 ? empujaDe(cabezal) : final ? (cabezal === n ? '' : acordeEn((cabezal + 1) * TIEMPOS)) : puestos[(cabezal + 1) % n]}
        modo={modal}
        sonando={sonando}
        onPlay={() => (sonando ? parar() : empezar())}
        onCerrar={() => setEncima(false)}
      />

      <HojaAcorde
        indice={editando}
        n={n}
        acorde={editando == null ? '' : puestos[editando]}
        t={tonalidad}
        color={color}
        conPrestados={conPrestados}
        sigue={conEmpujones && editando != null ? oidos[(editando + 1) % n] : ''}
        antes={conTerceras && editando != null ? puestos[(editando - 1 + n) % n] : ''}
        onTercera={(norm) => {
          cambiar(editando, norm)
          unoYOtro(puestos[(editando - 1 + n) % n], norm)
        }}
        espera={esperas[editando]}
        cadena={conCadena && editando != null ? cadenaDe(editando) : null}
        onCadena={encadenar}
        onEspera={conEsperas ? (x) => esperar(editando, x) : undefined}
        onCambiar={(norm) => {
          cambiar(editando, norm)
          oir(norm, esperas[editando])
        }}
        onIr={(d) => setEditando((i) => (i + d + n) % n)}
        onCerrar={() => setEditando(null)}
      />
    </section>
  )
}

/** Un compás: su número, cómo espera, el acorde, su número romano y su función (T · S · D) o la bombilla si está fuera de la tonalidad. `empuja`: con «Empujón», si puede llevar uno (punteado) o no (apagado). `cadena`: la escribió una cadena (borde violeta). */
function Casilla({ i, acorde, espera, numero, suena, color, cadena = false, empuja = null, onTocar }) {
  const texto = mostrarCifrado(acorde)
  const fuera = numero && !numero.dentro
  const fondo = !acorde ? 'transparent' : suena ? oscuro(color) : fuera ? 'var(--color-fijate-suave)' : fondoFuncion(color, numero?.funcion)
  const borde = !acorde ? (suena ? 'var(--color-sky-500)' : 'var(--color-zinc-300)') : suena ? oscuro(color) : fuera ? 'var(--color-fijate)' : 'transparent'
  return (
    <motion.div role="listitem" layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={RESORTE.suave} className="min-w-0">
      <Pulsable
        tipo="tarjeta"
        onClick={onTocar}
        aria-label={acorde ? `Compás ${i + 1}: ${texto}, ${numero?.romano ?? ''}${espera ? `, llega desde ${espera}` : ''}` : `Compás ${i + 1}: silencio`}
        data-compas={i + 1}
        data-acorde={acorde || undefined}
        data-cadena={cadena ? '' : undefined}
        data-suena={suena ? '' : undefined}
        data-puede={empuja ?? undefined}
        disabled={empuja === false}
        className={`w-full ${empuja === false ? 'opacity-45' : ''}`}
      >
        <motion.span
          animate={{ scale: suena ? 1.06 : 1 }}
          transition={RESORTE.pulsar}
          className={`relative flex min-h-[4.75rem] flex-col items-center justify-center rounded-2xl border-2 px-1 pb-1.5 pt-3 transition-colors duration-150 ${acorde && !empuja ? '' : 'border-dashed'}`}
          style={{ background: fondo, borderColor: suena ? borde : empuja ? 'var(--color-armonia)' : cadena ? 'var(--color-armonia-relleno)' : borde }}
        >
          <span className={`absolute left-1.5 top-1 font-dato text-xs leading-none ${suena && acorde ? 'text-blanco' : 'text-zinc-500'}`}>{i + 1}</span>
          {espera && (
            <span className={`absolute inset-x-0 top-1 text-center font-dato text-xs font-medium leading-none tracking-tighter ${suena ? 'text-blanco' : 'text-zinc-700'}`} data-espera={espera}>
              {espera}
            </span>
          )}
          {acorde && (
            <span className="absolute right-1.5 top-1 text-xs font-bold leading-none" data-funcion={fuera ? 'fuera' : (numero?.funcion ?? '')}>
              {fuera ? (
                <Bombilla className={`size-3.5 ${suena ? 'text-blanco' : 'text-fijate-tinta'}`} aria-label="Fuera de la tonalidad" />
              ) : (
                <span className={suena ? 'text-blanco' : ''} style={suena ? undefined : { color: tinta(color) }}>
                  {numero?.funcion}
                </span>
              )}
            </span>
          )}
          {acorde ? (
            <>
              <span
                className={`max-w-full truncate font-titulo font-extrabold leading-tight ${texto.length > 5 ? 'text-base' : texto.length > 4 ? 'text-lg tracking-tight' : 'text-xl'} ${suena ? 'text-blanco' : fuera ? 'text-fijate-tinta' : ''}`}
                style={suena || fuera ? undefined : { color: tinta(color) }}
              >
                {texto}
              </span>
              <Romano numero={numero} className={`text-sm ${suena ? 'text-blanco' : fuera ? 'text-fijate-tinta' : 'text-zinc-700'}`} />
            </>
          ) : (
            <span className="text-2xl leading-none text-zinc-400" aria-hidden>
              +
            </span>
          )}
        </motion.span>
      </Pulsable>
    </motion.div>
  )
}

/** Una flecha: empuja al que sigue. */
const Flecha = ({ className }) => (
  <svg viewBox="0 0 24 16" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M3 8h17M14 2l6 6-6 6" />
  </svg>
)

/** Un compás con empujón: su acorde y, en la segunda mitad, el que empuja al que sigue. La flecha baja si llega desde arriba y sube si llega desde abajo. Tocarlo lo quita o (`cambia`) pasa al otro camino. */
function CasillaEmpujon({ i, por, cambia, acorde, v7, sigue, numeros, cual, color, onTocar }) {
  // En media casilla no cabe entero: «C» y debajo «maj7»; «Am» y debajo «7».
  const [, nota, tipo] = /^([A-G][♯♭]?(?:m(?!aj))?)(.*)$/.exec(mostrarCifrado(acorde))
  const abajo = tipo && nota.length + tipo.length > 2
  return (
    <motion.div role="listitem" layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={RESORTE.suave} className="min-w-0">
      <Pulsable tipo="tarjeta" onClick={onTocar} aria-pressed aria-label={`Compás ${i + 1}: ${mostrarCifrado(acorde)}, y ${mostrarCifrado(v7)} empuja a ${mostrarCifrado(sigue)}. ${cambia ? 'Cambiar' : 'Quitar'}`} data-compas={i + 1} data-acorde={acorde} data-empuja={v7} data-por={por} className="w-full">
        <span className="relative flex min-h-[4.75rem] items-stretch gap-0.5 overflow-hidden rounded-2xl border-2 border-armonia-relleno">
          <span className={`absolute left-1.5 top-1 font-dato text-xs leading-none ${cual === 0 ? 'text-blanco' : 'text-zinc-500'}`}>{i + 1}</span>
          {numeros.map((x, k) => {
            const suena = cual === k
            const fuera = !x?.dentro
            return (
              <span
                key={k}
                className={`flex min-w-0 flex-1 flex-col items-center justify-center overflow-hidden pt-2.5 transition-colors duration-150 ${suena ? 'text-blanco' : fuera ? 'text-fijate-tinta' : ''}`}
                style={{ background: suena ? oscuro(color) : fuera ? 'var(--color-fijate-suave)' : fondoFuncion(color, x?.funcion), color: suena || fuera ? undefined : tinta(color) }}
              >
                <span className={`font-titulo font-extrabold leading-tight ${k && mostrarCifrado(v7).length > 3 ? 'text-sm tracking-tighter' : 'text-base tracking-tight'}`}>{k ? mostrarCifrado(v7) : abajo ? nota : nota + tipo}</span>
                {k ? <Flecha className={`w-5 transition-transform duration-150 ${{ arriba: 'rotate-[35deg]', abajo: '-rotate-[35deg]' }[por] ?? ''}`} /> : abajo ? <span className="max-w-full truncate font-dato text-[13px] font-medium leading-tight tracking-tighter">{tipo}</span> : <Romano numero={{ ...x, cifras: '' }} className="text-xs" />}
              </span>
            )
          })}
        </span>
      </Pulsable>
    </motion.div>
  )
}

/** El último compás con «Final»: uno o dos acordes que llevan a la casa. Tocarlo cambia cómo llega. */
function CasillaFinal({ i, va, numeros, cual, color, onTocar }) {
  return (
    <motion.div role="listitem" layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={RESORTE.suave} className="min-w-0">
      <Pulsable tipo="tarjeta" onClick={onTocar} aria-label={`Compás ${i + 1}, el final: ${va.map(mostrarCifrado).join(' y ')}. Cambiar`} data-compas={i + 1} data-acorde={va.join('+')} className="w-full">
        <span className="relative flex min-h-[4.75rem] items-stretch gap-0.5 overflow-hidden rounded-2xl border-2 border-armonia-relleno">
          <span className={`absolute left-1.5 top-1 font-dato text-xs leading-none ${cual === 0 ? 'text-blanco' : 'text-zinc-500'}`}>{i + 1}</span>
          {va.map((a, k) => {
            const fuera = !numeros[k]?.dentro
            const suena = cual === k
            return (
              <span key={k} className="flex min-w-0 flex-1 flex-col items-center justify-center pt-2.5 transition-colors duration-150" style={{ background: suena ? oscuro(color) : fuera ? 'var(--color-fijate-suave)' : fondoFuncion(color, numeros[k]?.funcion) }}>
                <span
                  className={`font-titulo font-extrabold leading-tight tracking-tight ${va.length > 1 || mostrarCifrado(a).length > 4 ? 'text-base' : 'text-xl'} ${suena ? 'text-blanco' : fuera ? 'text-fijate-tinta' : ''}`}
                  style={suena || fuera ? undefined : { color: tinta(color) }}
                >
                  {mostrarCifrado(a)}
                </span>
                <Romano numero={numeros[k]} className={`${va.length > 1 ? 'text-xs' : 'text-sm'} ${suena ? 'text-blanco' : fuera ? 'text-fijate-tinta' : 'text-zinc-700'}`} />
              </span>
            )
          })}
        </span>
      </Pulsable>
    </motion.div>
  )
}

/** El compás de más: la casa. En menor (`luz` no es null) se toca y su tercera sube: Picardía. */
function CasaFinal({ casa, numero, suena, color, luz, onPrender }) {
  const dentro = (
    <>
      <span className="flex items-baseline gap-2">
        <span className="font-titulo text-xl font-extrabold leading-tight">{mostrarCifrado(casa)}</span>
        <Romano numero={numero} className="text-sm" />
      </span>
      {luz === null ? null : (
        <span className="flex items-center gap-2 text-base font-semibold">
          {luz && 'Picardía'}
          <Tercera arriba={luz} />
        </span>
      )}
    </>
  )
  const clase = `flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border-2 border-armonia-relleno px-4 py-1 transition-colors duration-150 ${suena ? 'text-blanco' : 'text-zinc-900'}`
  const fondo = { background: suena ? oscuro(color) : 'transparent' }
  return luz === null ? (
    <div className={clase} style={fondo} data-casa-final={casa}>
      {dentro}
    </div>
  ) : (
    <Pulsable onClick={onPrender} aria-pressed={luz} aria-label={`La casa del final: ${mostrarCifrado(casa)}. Cambiar`} className={clase} style={fondo} data-casa-final={casa}>
      {dentro}
    </Pulsable>
  )
}

/** Número romano con las cifras de la inversión pequeñas a la derecha (6, 6/4, 6/5, 4/3, 4/2, una encima de otra). */
export function Romano({ numero, className = '' }) {
  if (!numero) return null
  const [a, b] = numero.cifras.split('')
  return (
    <span className={`inline-flex items-start whitespace-nowrap font-dato font-medium leading-tight ${className}`} data-romano={numero.romano + numero.cifras}>
      {numero.romano}
      {a && (
        <span className="ml-px inline-flex flex-col text-xs leading-[0.85]" aria-label={` inversión ${numero.cifras}`}>
          <span>{a}</span>
          {b && <span>{b}</span>}
        </span>
      )}
    </span>
  )
}

/** La progresión en una línea (solo los compases con acorde); lo de fuera de la tonalidad, en oro. */
function Linea({ numeros }) {
  const lista = numeros.map((x, i) => [x, i]).filter(([x]) => x)
  if (!lista.length) return null
  return (
    <p className="flex flex-wrap items-start justify-center gap-x-2.5 gap-y-1 px-1 text-xl" data-progresion aria-label="Progresión en números">
      {lista.map(([x, i]) => (
        <Romano key={i} numero={x} className={x.dentro ? 'text-zinc-900' : 'rounded-lg bg-fijate-suave px-1 text-fijate-tinta'} />
      ))}
    </p>
  )
}

/** Control segmentado pequeño (4 · 8 · 16 compases). */
function Segmentado({ opciones, actual, onCambiar }) {
  return (
    <LayoutGroup id="segmentado-compases">
      <div role="tablist" aria-label="Compases" className="flex h-12 w-44 shrink-0 gap-1 rounded-full bg-zinc-100 p-1">
        {opciones.map((o) => {
          const activa = o === actual
          return (
            <button
              key={o}
              type="button"
              role="tab"
              aria-selected={activa}
              aria-label={`${o} compases`}
              data-compases={o}
              onClick={() => onCambiar(o)}
              className={`relative flex-1 rounded-full font-dato text-base font-medium transition-colors ${activa ? 'text-zinc-900' : 'text-zinc-500'}`}
              style={{ touchAction: 'manipulation' }}
            >
              {activa && <motion.span layoutId="marca-compases" className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgb(16_18_28/0.14)] dark:bg-zinc-300" transition={RESORTE.pulsar} />}
              <span className="relative">{o}</span>
            </button>
          )
        })}
      </div>
    </LayoutGroup>
  )
}
