import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { prepararGolpes } from '../audio/golpes.js'
import { isAudioRunning, startAudio } from '../audio/engine.js'
import { quitarFuerza, soltarFuerza } from '../audio/fuerza.js'
import { grabarATiempo } from '../audio/grabar.js'
import { ponerCaja } from '../audio/mixer.js'
import { probarEn, quitarSalida, unaBocina } from '../audio/salida.js'
import CancionesCaja, { BotonCanciones } from '../components/CancionesCaja.jsx'
import ChannelRack from '../components/ChannelRack.jsx'
import ExportarCaja, { BotonExportar } from '../components/ExportarCaja.jsx'
import ElClima from '../components/ElClima.jsx'
import Escenario, { GLIFOS } from '../components/Escenario.jsx'
import Golpes from '../components/Golpes.jsx'
import Lugares from '../components/Lugares.jsx'
import { FilaPartes, MapaCaja, QuienToca } from '../components/PartesCaja.jsx'
import { ponerLinea } from '../components/Silueta.jsx'
import MasterCaja, { useMasterCaja } from '../components/MasterCaja.jsx'
import Perilla from '../components/Perilla.jsx'
import ReferenciaCaja, { useReferencia } from '../components/ReferenciaCaja.jsx'
import VozCaja, { useVozCaja } from '../components/VozCaja.jsx'
import { Segmentado } from '../components/exercises/PuntoFiltro.jsx'
import { POR_ID, SAMPLE, colorDe, partesCancion } from '../content/historia.js'
import { CAJA_REF, VOZ_CAJA, guardarAudio, limpiarAudios, nuevoAudio } from '../progress/audios.js'
import { guardarCaja, guardarCanciones, leerCaja, leerCanciones } from '../progress/caja.js'
import { leerMapa } from '../progress/forma.js'
import { leerHook } from '../progress/melodia.js'
import { pedirSample } from '../progress/historia.js'
import { usarGeneros, dominado } from '../progress/generos.js'
import { useOpciones } from '../progress/opciones.js'
import { useProgreso } from '../progress/progreso.js'
import { VACIO, LLENA, borrar, callaEn, callados, callar, compases, cualDe, fuerzaEn, hechas, nueva, sonado, suenaEn, tieneFuerza, ver as verParte } from '../theory/cancionCaja.js'
import { MAX_CANCIONES, audiosDe, con, esSuya, nombreLibre, vacia } from '../theory/cancionesCaja.js'
import { moverCaracter, regresar } from '../theory/caracter.js'
import { NOMBRE } from '../theory/forma.js'
import { pasosHook } from '../theory/hook.js'
import { TRONCOS, estadoGenero, generoAbierto, nivelesDe } from '../theory/generos.js'
import { BUS_CAJA } from '../theory/buses.js'
import { COLAS_CAJA, GOLPES_CAJA, SEMIS_MAX, limpiarGolpes, textoGolpe } from '../theory/kit.js'
import { CANAL_DE, EN_ESCENA, MEZCLA_CAJA, golpesCaja } from '../theory/mezcla.js'
import { BREAKS, FILAS_CAJA, FILAS_RACK, GENEROS, normalizar } from '../theory/rack.js'
import { MARGEN_VOZ, PASOS_VOZ, latidosVoz, vozNueva } from '../theory/vozCaja.js'
import { rutas } from '../router.js'
import { Atras } from '../ui/Iconos.jsx'
import { itemLista, lista } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { BotonInicio } from '../ui/Volver.jsx'
import { VIDRIO } from '../ui/vidrio.js'

const ACENTO = 'var(--color-produccion)'
const BPM_MIN = 60
const BPM_MAX = 180
/** Cada fila con el color y el dibujo de su canal. */
const VOCES = Object.fromEntries(
  FILAS_CAJA.map((f) => [f, { nombre: { ohat: 'Abierto', tom: 'Perc' }[f] ?? FILAS_RACK[f].nombre, color: EN_ESCENA[CANAL_DE[f]].color, glifo: GLIFOS[CANAL_DE[f]] }]),
)
/** La fuerza de tu voz sobre un ritmo de la Caja (medida: tan fuerte como la batería). */
const FUERZA = 0.85
/** La cuenta de entrada: un compás. */
const CUENTA = 16
const textoSemis = (n) => (n ? `${n > 0 ? '+' : '−'}${Math.abs(n)}` : '0')

/** Los géneros en el orden del árbol (tronco por tronco, de arriba abajo). */
const ORDEN = TRONCOS.flatMap((t) => nivelesDe(t).flat())

/**
 * Para empezar: los géneros que ya abriste en el árbol (con su tempo y su swing; los cinco de la P1.2 siempre) o vacío.
 */
function useInicios() {
  const datos = usarGeneros()
  const progreso = useProgreso()
  const { admin } = useOpciones()
  const ctx = { domina: (x) => dominado(x, datos), progreso, admin }
  const abiertos = ORDEN.filter((id) => GENEROS[id].abre === '12.2' || generoAbierto(estadoGenero(id, ctx)))
  return [...abiertos.map((id) => ({ id, nombre: GENEROS[id].nombre, patron: GENEROS[id].patron, bpm: GENEROS[id].bpm, swing: GENEROS[id].swing ?? 0 })), { id: 'vacio', nombre: 'Vacío', patron: {} }]
}

/** Un break de la Historia como datos de la Caja (su patrón, su tempo y su swing). */
const datosBreak = (b) => ({ patron: normalizar(b.patron, FILAS_CAJA), bpm: b.bpm, swing: b.swing ?? 0, mezcla: null, bus: null, golpes: null, master: null, caracter: null })

/** Rombo de un sample, del color del género donde nació (como en la Historia de la música). */
const Rombo = ({ id, className = 'size-2.5' }) => (
  <span aria-hidden className={`${className} shrink-0 rotate-45 rounded-[2px]`} style={{ background: colorDe(POR_ID[SAMPLE[id].de]) }} />
)

const nuevoId = () => `cancion-${Date.now().toString(36)}`
/** Los audios que ya no usa ninguna canción se borran. `mias` = lo que está en pantalla; también cuenta lo guardado. */
const limpiarSuyos = (mias) => limpiarAudios(audiosDe([...mias, ...con(leerCanciones(), leerCaja())], [VOZ_CAJA, CAJA_REF]), true)

/** Con qué se abre: la canción de ahora y las guardadas. Un break que llega de la Historia no toca lo tuyo: tu canción queda guardada y él empieza aparte. */
function alEntrar(desdeBreak, varias) {
  const actual = leerCaja()
  let mias = con(leerCanciones(), actual)
  if (!desdeBreak) return { actual, mias }
  const cabe = mias.length < MAX_CANCIONES
  if (varias(mias, actual) && (actual.id || (cabe && esSuya(actual)))) {
    if (!actual.id) mias = [...mias, { ...actual, id: nuevoId(), nombre: nombreLibre(mias) }]
    const aparte = { ...vacia(), ...datosBreak(BREAKS[desdeBreak]) }
    guardarCanciones(mias)
    guardarCaja(aparte)
    return { actual: aparte, mias }
  }
  // El break suena solo; tu voz se queda, callada.
  const { voz } = actual
  return { actual: { ...actual, ...datosBreak(BREAKS[desdeBreak]), voz: voz && { ...voz, suena: false } }, mias }
}

/**
 * CAJA DE RITMOS (#/caja). Con la P5.5 guarda hasta seis canciones: cambiar de una a otra monta la mesa otra vez, con todo lo suyo.
 */
export default function CajaRitmos({ breakId = null }) {
  const progreso = useProgreso()
  const { admin } = useOpciones()
  const varias = (mias, actual) => Boolean(progreso?.lecciones?.['10.5']?.completada || mias.length || actual.notas || admin)
  const [{ actual, mias, vez }, setTodo] = useState(() => ({ ...alEntrar(BREAKS[breakId] ? breakId : null, varias), vez: 0 }))
  const guardarMias = (l) => {
    guardarCanciones(l)
    setTodo((x) => ({ ...x, mias: l }))
  }
  const abrir = (otra, l) => {
    guardarCanciones(l)
    guardarCaja(otra)
    setTodo((x) => ({ actual: otra, mias: l, vez: x.vez + 1 }))
  }
  return <Mesa key={vez} breakId={vez ? null : breakId} inicial={actual} otraVez={vez > 0} mias={mias} varias={varias} onMias={guardarMias} onAbrir={abrir} />
}

/**
 * LA MESA de la Caja de ritmos (#/caja; herramienta del área Producción, se abre con la P1.1): el Channel rack libre. El patrón, el
 * tempo, la mezcla (P4.1: volumen y lado de cada sonido; P4.5: su ancho) el bus (P4.2: reverb, pegamento y suciedad), los golpes (P4.3: golpe, cola y tono de cada fila) tu voz (P4.4), tu referencia (P4.6), tu máster (P4.7) las partes de tu canción (P5.1) y su carácter (P5.4) se guardan en el dispositivo (progress/caja.js), y «Exportar» (P4.8) lo saca en un WAV. Con `breakId` (#/caja/amen, desde «Tócalo en la Caja de ritmos» de
 * la ficha de un sample) empieza con ese break recreado, sonando, y la flechita ‹ vuelve a su ficha en la Historia.
 */
function Mesa({ breakId, inicial, otraVez, mias: guardadas, varias, onMias, onAbrir }) {
  const desdeBreak = BREAKS[breakId] ? breakId : null
  const [datos, setDatos] = useState(inicial)
  // El break que suena (la tarjeta de arriba); se va al elegir otro inicio.
  const [brk, setBrk] = useState(desdeBreak)
  const api = useRef(null)
  // Llega desde la Historia con el audio ya encendido (el toque del botón): el break suena solo.
  useEffect(() => {
    if (!desdeBreak || !isAudioRunning()) return
    const r = requestAnimationFrame(() => api.current?.empezar())
    return () => cancelAnimationFrame(r)
  }, [desdeBreak])
  const [mudas, setMudas] = useState([])
  const inicios = useInicios()
  const progreso = useProgreso()
  const { admin } = useOpciones()
  useEffect(() => guardarCaja(datos), [datos])

  // Tus canciones (P5.5): la de ahora se guarda sola; las demás esperan con todo lo suyo.
  const mias = con(guardadas, datos)
  const conCanciones = varias(mias, datos)
  const empezada = esSuya(datos)
  const [canciones, setCanciones] = useState(false)
  /** Las guardadas al dejar la de ahora: si aún no tenía nombre y cabe, se guarda sola. */
  const alDejar = () => (!datos.id && empezada && mias.length < MAX_CANCIONES ? [...mias, { ...datos, id: nuevoId(), nombre: nombreLibre(mias) }] : mias)
  const audios = audiosDe([...mias, datos], [VOZ_CAJA, CAJA_REF]).join()
  useEffect(() => {
    limpiarSuyos([...mias, datos])
  }, [audios]) // eslint-disable-line react-hooks/exhaustive-deps
  // El pincel (rolls y suaves) sale al terminar la P1.3 (o si el patrón ya trae rolls: drill, jersey club, dubstep).
  const pinceles = Boolean(progreso?.lecciones?.['12.3']?.completada || datos.patron.tipo || admin)

  // La mezcla (P4.1): los pasos se cambian por el escenario. Sin mover nada no se pone, y suena como siempre.
  const conMezcla = Boolean(progreso?.lecciones?.['15.1']?.completada || datos.mezcla || admin)
  const [vista, setVista] = useState('pasos')
  const puesta = useRef(null)
  useEffect(() => {
    if (!datos.mezcla && !datos.bus) {
      puesta.current?.quitar()
      puesta.current = null
    } else if (puesta.current) puesta.current.mover(datos.mezcla, datos.bus)
    else puesta.current = ponerCaja(datos.mezcla, datos.bus)
  }, [datos.mezcla, datos.bus])
  useEffect(
    () => () => {
      puesta.current?.quitar()
      puesta.current = null
    },
    [],
  )
  // Dónde va el compás, para que lata lo que suena.
  const paso = useRef(null)
  const donde = () => {
    const p = paso.current
    const pasados = p && ((performance.now() - p.t) / 1000 / 60) * datos.bpm * 4
    return !p || pasados > 2 ? null : ((p.s + pasados) % 16) / 16
  }

  // Tu voz (P4.4): cuatro compases que siguen al ritmo; la Caja repite uno, así que aquí se cuenta en cuál va.
  const conVoz = Boolean(progreso?.lecciones?.['15.4']?.completada || datos.voz || admin)
  const { voz } = datos
  const ponerVoz = (cambio) => setDatos((x) => ({ ...x, voz: cambio && { ...x.voz, ...cambio } }))
  const { setAudio, lista: hecha } = useVozCaja(voz, datos.bpm, () => ponerVoz(null))
  const [graba, setGraba] = useState(null)
  const [tiempo, setTiempo] = useState(0)
  const [falla, setFalla] = useState(null)
  const cinta = useRef(null) // { c, inicio, paso } mientras se graba
  const salto = useRef(0) // los pasos de la cuenta, que no son de la voz
  const sale = useRef(null) // { antes, total } mientras se exporta (P4.8)
  const suya = useRef(null)
  suya.current = voz?.suena && !graba ? hecha : null
  const vivo = useRef(true)
  useEffect(() => {
    vivo.current = true
    return () => {
      vivo.current = false
      cinta.current?.c.cancelar()
      cinta.current = null
    }
  }, [])
  const capa = (golpes, n, dura) => {
    const x = sale.current
    if (!n) salto.current = cinta.current ? CUENTA : (x?.antes ?? 0)
    if (x) {
      if (n >= x.total) return []
    } else if (n < salto.current) return n % 4 ? [] : [{ nota: 'click', velocity: n ? 0.6 : 0.9, recto: true }]
    // La canción lleva la fuerza de cada parte (P5.2); en un hueco se calla la batería. Tu voz no baja.
    const alto = cancion.current ? fuerzaEn(partes, compasEn(n), (n - salto.current) % 16) : LLENA
    const bateria = [{ nota: 'fuerza', inst: 'fuerza', alto, recto: true }, ...(alto ? golpes : [])]
    const l = suya.current
    const parte = cancion.current ? suenaEn(datos, compasEn(n))?.id : cualDe(partes)
    const conNotas = parte && suenaHook(parte) ? [...bateria, ...hook[(n - salto.current + 16 * (cancion.current?.desde ?? 0) + PASOS_VOZ) % PASOS_VOZ].map((e) => ({ ...e, duracion: e.duracion * dura * 0.94 }))] : bateria
    if (l?.bpm !== datos.bpm || callados(partes, parte).includes('voz')) return conNotas
    return [...conNotas, { nota: 'voz', inst: 'toma', recto: true, duracion: dura, velocity: FUERZA, toma: { voz: () => suya.current?.d, paso: (n - salto.current + 16 * (cancion.current?.desde ?? 0) + PASOS_VOZ) % PASOS_VOZ, canal: 'voz', dura } }]
  }
  const cancelar = () => {
    if (!cinta.current) return
    cinta.current.c.cancelar()
    cinta.current = null
    setGraba(null)
  }
  const fallo = (e) => {
    if (!vivo.current) return
    setFalla(e.que ?? 'micro')
    setGraba(null)
  }
  const grabarVoz = async () => {
    startAudio()
    api.current?.parar()
    setFalla(null)
    setTiempo(0)
    setGraba('pide')
    try {
      const c = await grabarATiempo()
      if (!vivo.current) return c.cancelar()
      cinta.current = { c }
      const { inicio, paso: dura } = api.current.reiniciar()
      Object.assign(cinta.current, { inicio, dura })
      setGraba('cuenta')
    } catch (e) {
      fallo(e)
    }
  }
  const terminarVoz = async () => {
    const { c, inicio, dura } = cinta.current
    cinta.current = null
    setGraba('guarda')
    try {
      const d = await c.sacar(inicio + CUENTA * dura - MARGEN_VOZ, PASOS_VOZ * dura + 2 * MARGEN_VOZ)
      if (!vivo.current) return
      const audio = nuevoAudio(VOZ_CAJA)
      guardarAudio(audio, d)
      setAudio(d)
      ponerVoz({ ...vozNueva(datos.bpm), audio, ...(voz ? { cuanto: voz.cuanto } : {}) })
      setGraba(null)
    } catch (e) {
      fallo(e)
    }
  }
  // Tu canción por partes (P5.1): `cancion` dice desde qué compás suena; sin ella, se repite la parte que se ve.
  const conPartes = Boolean(progreso?.lecciones?.['10.1']?.completada || datos.partes || admin)
  const { partes } = datos
  const conFuerza = Boolean(progreso?.lecciones?.['10.2']?.completada || tieneFuerza(partes) || admin)
  // Tu hook (M3.5): suena con sus acordes en las partes que digas; al inicio, solo en el coro.
  const [hook] = useState(() => {
    const suyo = leerHook()
    return suyo && pasosHook(suyo)
  })
  // Quién toca en cada parte (P5.3): lo que se calla en la que se ve.
  const calladas = callados(partes)
  const conCapas = Boolean(progreso?.lecciones?.['10.3']?.completada || partes?.callan || hook || admin)
  const suenaHook = (p) => Boolean(hook) && hechas(partes).length > 1 && !callaEn(partes, p, 'hook')
  useEffect(() => quitarFuerza, [])
  const cancion = useRef(null) // { desde }
  const [enCancion, setEnCancion] = useState(false)
  const [suenaRack, setSuenaRack] = useState(false)
  const linea = useRef(null)
  const retoma = useRef(null) // el bloque en el que iba, al cambiar el tempo
  const [borrada, setBorrada] = useState(null) // { antes, queda }: lo último que borraste
  const compasEn = (n) => cancion.current.desde + Math.floor((n - salto.current) / 16)
  const patronEn = (n) => (cancion.current ? (suenaEn(datos, compasEn(n))?.patron ?? VACIO) : sonado(datos))
  const tocarCancion = (bloque = 0, compas = bloque * 4) => {
    startAudio()
    api.current?.parar() // al parar se suelta la canción: primero esto
    salto.current = 0
    cancion.current = { desde: compas }
    setEnCancion(true)
    referencia.setQuien('tuya')
    return api.current?.reiniciar()
  }
  useEffect(() => {
    if (retoma.current === null) return
    tocarCancion(retoma.current)
    retoma.current = null
  }, [datos.bpm]) // eslint-disable-line react-hooks/exhaustive-deps
  /** Los compases que lleva la canción, con decimales, o null si no suena. */
  const compasAhora = () => {
    const p = paso.current
    return p && cancion.current ? cancion.current.desde + (p.n + ((performance.now() - p.t) / 60000) * datos.bpm * 4 - salto.current) / 16 : null
  }
  useEffect(() => {
    if (!enCancion) return
    let r
    const tic = () => {
      const va = compasAhora()
      if (va !== null) ponerLinea(linea, Math.min(1, va / compases(partes)))
      r = requestAnimationFrame(tic)
    }
    tic()
    return () => {
      cancelAnimationFrame(r)
      ponerLinea(linea, null)
    }
  }, [enCancion, datos.bpm, partes])
  /** Tocar el nombre de una parte: si sonaba la canción, se queda repitiendo esa. */
  const irAParte = (cambio) => {
    const sonaba = cancion.current
    if (sonaba) api.current?.parar()
    setDatos(cambio)
    if (sonaba) requestAnimationFrame(() => api.current?.empezar())
  }
  const alPaso = (s, _, n) => {
    paso.current = { s, n, t: performance.now() }
    referencia.alPaso()
    setSuenaRack(true)
    if (cancion.current) {
      const x = suenaEn(datos, compasEn(n))
      if (!x) {
        if (!sale.current) api.current?.parar()
      } else if (x.id !== partes.cual) setDatos((y) => verParte(y, x.id)) // los pasos siguen a la canción
    }
    if (!cinta.current) return
    if (n < CUENTA) setTiempo(Math.floor(n / 4))
    else if (n < CUENTA + PASOS_VOZ) setGraba('graba')
    else terminarVoz()
  }
  /** Por dónde va la voz (0 … 1 de sus cuatro compases). */
  const dondeVoz = () => {
    const v = donde()
    const n = paso.current?.n - salto.current
    return v === null || !(n >= 0) ? null : (((Math.floor(n / 16) + (cancion.current?.desde ?? 0)) % 4) + v) / 4
  }

  const laten = useMemo(() => (hecha ? latidosVoz(hecha.d) : []), [hecha])
  const golpes = { ...golpesCaja(datos.patron, [...mudas, ...calladas]), ...(voz?.suena && !calladas.includes('voz') ? { voz: laten } : {}) }
  const mezcla = Object.fromEntries(Object.keys(golpes).map((id) => [id, datos.mezcla?.[id] ?? MEZCLA_CAJA[id] ?? EN_ESCENA[id].sitio]))

  // El bus (P4.2): el cuarto del sonido que tocaste, y el pegamento y la suciedad de toda la batería.
  const conBus = Boolean(progreso?.lecciones?.['15.2']?.completada || datos.bus || admin)
  const [tocado, setTocado] = useState('caja')
  const elegido = mezcla[tocado] ? tocado : Object.keys(mezcla)[0]
  const bus = datos.bus ?? BUS_CAJA
  const girar = (cambio) => {
    referencia.setQuien('tuya')
    setDatos((x) => ({ ...x, bus: { ...(x.bus ?? BUS_CAJA), ...cambio } }))
    api.current?.empezar()
  }

  // El ancho de cada sonido y «Una bocina» (P4.5): es para oír, no se guarda, y se apaga al salir de la mezcla.
  const conAncho = Boolean(progreso?.lecciones?.['15.5']?.completada || Object.values(datos.mezcla ?? {}).some((l) => l[2]) || admin)
  const [una, setUna] = useState(false)
  const junta = una && vista === 'mezcla'
  useEffect(() => unaBocina(junta), [junta])
  // Otros lugares y tu referencia (P4.6): también se apagan al salir.
  const conReferencia = Boolean(progreso?.lecciones?.['15.6']?.completada || datos.referencia || admin)
  const [lugar, setLugar] = useState('audifonos')
  const ponerReferencia = (nombre, audio = null) => setDatos((x) => ({ ...x, referencia: nombre, referenciaAudio: audio }))
  const referencia = useReferencia({ nombre: datos.referencia, audio: datos.referenciaAudio, activa: conReferencia && vista === 'mezcla', suena: () => donde() !== null, onPerdida: () => ponerReferencia(null) })
  useEffect(() => probarEn(vista === 'mezcla' ? lugar : 'audifonos'), [vista, lugar])
  // Tu máster (P4.7): el muro, en vivo. Con tu voz, lo que se repite son cuatro compases.
  const conMaster = Boolean(progreso?.lecciones?.['15.7']?.completada || datos.master || admin)
  const master = useMasterCaja({ empuje: datos.master, activa: vista === 'master', donde, vuelta: (240 / datos.bpm) * (voz?.suena ? 4 : 1) })
  useEffect(() => quitarSalida, [])
  const ver = (v) => {
    setVista(v)
    setUna(false)
    setLugar('audifonos')
  }

  // Los golpes (P4.3): golpe, cola y tono de cada fila. La que no se mueve suena como siempre.
  // Su carácter (P5.4): un punto que mueve los golpes, el Cuarto y la Suciedad desde donde estaban.
  const conCaracter = Boolean(progreso?.lecciones?.['10.4']?.completada || datos.caracter || admin)
  const conGolpes = Boolean(progreso?.lecciones?.['15.3']?.completada || datos.golpes || conCaracter || admin)
  const filasConGolpes = FILAS_CAJA.filter((f) => datos.patron[f]?.length && !mudas.includes(f))
  const [filaTocada, setFilaTocada] = useState('kick')
  const fila = filasConGolpes.includes(filaTocada) ? filaTocada : filasConGolpes[0]
  const formas = Object.fromEntries(filasConGolpes.map((f) => [f, datos.golpes?.[f] ?? GOLPES_CAJA[f]]))
  useEffect(() => {
    if (vista === 'golpes') prepararGolpes(filasConGolpes)
  }, [vista]) // eslint-disable-line react-hooks/exhaustive-deps
  const moldear = (f, forma) => {
    setDatos((x) => ({ ...x, golpes: limpiarGolpes({ ...x.golpes, [f]: forma }) }))
    api.current?.empezar()
  }
  // Exportar (P4.8): sale tal como suena, con su máster y sin lo que es solo para oír.
  const conExportar = Boolean(progreso?.lecciones?.['15.8']?.completada || admin)
  const [exporta, setExporta] = useState(false)
  const callo = useRef(0) // cuándo dejó de sonar
  const abrirExportar = () => {
    api.current?.parar()
    setUna(false)
    setLugar('audifonos')
    referencia.setQuien('tuya')
    master.setMaster(true)
    master.setComo(null)
    setExporta(true)
  }
  const sinGolpes = hechas(partes).every((p) => !Object.keys(golpesCaja(sonado(datos, p), mudas)).length && !(voz?.suena && !callados(partes, p).includes('voz')) && !suenaHook(p))
  const vistas = [['pasos', 'Pasos', 'pasos'], ...(conMezcla ? [['mezcla', 'Mezcla', 'mezcla']] : []), ...(conGolpes ? [['golpes', 'Golpes', 'golpes']] : []), ...(conVoz ? [['voz', 'Voz', 'voz']] : []), ...(conMaster ? [['master', 'Máster', 'master']] : [])]

  const tempo = (d) => {
    if (cancion.current) {
      const c = paso.current ? compasEn(paso.current.n) : cancion.current.desde
      retoma.current = Math.floor(Math.min(c, compases(partes) - 1) / 4)
      api.current?.parar()
    }
    setDatos((x) => ({ ...x, bpm: Math.min(BPM_MAX, Math.max(BPM_MIN, x.bpm + d)) }))
  }

  return (
    <motion.main variants={lista} initial={otraVez ? false : 'oculta'} animate="visible" className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-6 px-5 pt-4 pb-14 sm:pt-8" data-caja-ritmos>
      <motion.header variants={itemLista} className="flex items-center gap-3">
        {desdeBreak ? (
          <Pulsable
            href={rutas.historia()}
            onClick={() => pedirSample(desdeBreak)}
            aria-label="Volver a la Historia de la música"
            data-volver-historia
            className={`grid size-11 shrink-0 place-items-center rounded-full text-zinc-700 ${VIDRIO}`}
          >
            <Atras className="size-6" />
          </Pulsable>
        ) : (
          <BotonInicio />
        )}
        <h1 className="font-titulo text-3xl font-bold tracking-tight">Caja de ritmos</h1>
      </motion.header>

      {conCanciones && (
        <motion.div variants={itemLista}>
          <BotonCanciones actual={datos} suya={empezada} cuantas={mias.length} onClick={() => setCanciones(true)} />
          <CancionesCaja
            abierta={canciones}
            onCerrar={() => setCanciones(false)}
            actual={datos}
            suya={empezada}
            mias={mias}
            onNombre={(nombre) => {
              const nueva = { ...datos, id: datos.id ?? nuevoId(), nombre }
              setDatos((x) => ({ ...x, id: nueva.id, nombre }))
              onMias(con(mias, nueva))
            }}
            onNueva={() => onAbrir(vacia(datos.bpm), alDejar())}
            onCopia={() => {
              const copia = { ...datos, id: nuevoId(), nombre: nombreLibre(mias, datos.nombre) }
              setDatos(copia)
              onMias([...mias, copia])
            }}
            onAbrir={(id) => (id === datos.id ? setCanciones(false) : onAbrir(mias.find((m) => m.id === id), alDejar()))}
            onBorrar={(id) => {
              const quedan = mias.filter((m) => m.id !== id)
              if (id === datos.id) onAbrir(quedan[0] ?? vacia(datos.bpm), quedan)
              else onMias(quedan)
            }}
          />
        </motion.div>
      )}

      {brk && <TarjetaBreak id={brk} />}

      <motion.div variants={itemLista} className="flex flex-col gap-3">
        {vistas.length > 1 && <Segmentado nombre="Qué se ve" opciones={vistas} columnas={vistas.length} elegido={vista} onElegir={ver} />}
        {conPartes && vista === 'pasos' && <FilaPartes partes={partes} onVer={(p) => irAParte((x) => verParte(x, p))} onNueva={(p) => irAParte((x) => nueva(x, p, leerMapa()))} />}
        <ChannelRack
          api={api}
          filas={FILAS_CAJA}
          patron={datos.patron}
          onCambio={(patron) => setDatos((x) => ({ ...x, patron }))}
          mudas={mudas}
          onMudas={(lista, f) => {
            setMudas(lista)
            if (calladas.includes(f)) setDatos((x) => ({ ...x, partes: callar(x.partes, cualDe(x.partes), f) }))
          }}
          calladas={calladas}
          bpm={datos.bpm}
          swing={datos.swing ?? 0}
          onSwing={(swing) => setDatos((x) => ({ ...x, swing }))}
          color={ACENTO}
          pinceles={pinceles}
          formas={datos.golpes}
          alPaso={alPaso}
          capa={capa}
          patronEn={patronEn}
          alParar={() => {
            cancelar()
            paso.current = null
            cancion.current = null
            setEnCancion(false)
            setSuenaRack(false)
            soltarFuerza()
            callo.current = performance.now()
            referencia.alParar()
          }}
          enLugar={
            vista === 'master' ? (
              <MasterCaja
                caja={master}
                empuje={datos.master}
                onEmpuje={(empuje) => setDatos((x) => ({ ...x, master: empuje }))}
                donde={donde}
                referencia={datos.referencia ? { nombre: datos.referencia, d: referencia.ella?.d } : null}
                empezar={() => api.current?.empezar()}
              />
            ) : vista === 'voz' ? (
              <VozCaja
                voz={voz}
                onCambio={(cambio) => {
                  ponerVoz(cambio)
                  api.current?.empezar()
                }}
                lista={hecha}
                donde={dondeVoz}
                graba={graba}
                tiempo={tiempo}
                avance={() => (graba === 'graba' ? (dondeVoz() ?? 0) : 0)}
                nivel={() => cinta.current?.c.nivel() ?? 0}
                falla={falla}
                onGrabar={grabarVoz}
                onParar={() => api.current?.parar()}
                onBorrar={() => {
                  setAudio(null)
                  ponerVoz(null)
                }}
                color={EN_ESCENA.voz.color}
              />
            ) : vista === 'golpes' ? (
              <div className="flex flex-col items-center gap-2" data-golpes-caja={datos.golpes ? 'movidos' : 'igual'}>
                {fila && conCaracter && (
                  <ElClima
                    caja
                    pos={datos.caracter?.pos ?? [0, 0]}
                    onMover={(p) => {
                      referencia.setQuien('tuya')
                      setDatos((x) => moverCaracter(x, p))
                      api.current?.empezar()
                    }}
                  />
                )}
                {fila && (
                  <>
                    <Golpes
                      kit={formas}
                      bpm={datos.bpm}
                      golpes={datos.patron}
                      filas={filasConGolpes}
                      voces={VOCES}
                      colas={COLAS_CAJA}
                      donde={() => {
                        const v = donde()
                        return v === null ? null : v / 2
                      }}
                      elegido={fila}
                      onElegir={setFilaTocada}
                      onMover={moldear}
                    />
                    <div className={conCaracter ? 'flex w-full flex-col gap-1' : 'flex w-full items-center justify-between gap-3'}>
                      <p className={`flex min-w-0 text-base font-semibold leading-tight text-zinc-800 ${conCaracter ? 'gap-2' : 'flex-col'}`}>
                        {VOCES[fila].nombre}
                        <span className="font-dato font-medium tabular-nums text-zinc-600">{textoGolpe(formas[fila])}</span>
                      </p>
                      <div className={conCaracter ? 'grid grid-cols-3 py-1' : ''}>
                        <Perilla
                          centro
                          debajo={conCaracter}
                          etiqueta="Tono"
                          color={VOCES[fila].color}
                          paso={0.5 / SEMIS_MAX}
                          valor={0.5 + formas[fila].semis / (2 * SEMIS_MAX)}
                          texto={textoSemis(formas[fila].semis)}
                          onCambio={(v) => moldear(fila, { ...formas[fila], semis: Math.round((v - 0.5) * 2 * SEMIS_MAX) })}
                        />
                        {conCaracter && (
                          <>
                            <Perilla debajo etiqueta="Cuarto" color={VOCES[fila].color} valor={bus.cuarto[CANAL_DE[fila]] ?? 0} onCambio={(v) => girar({ cuarto: { ...bus.cuarto, [CANAL_DE[fila]]: v } })} />
                            <Perilla debajo etiqueta="Suciedad" color={ACENTO} valor={bus.suciedad} onCambio={(suciedad) => girar({ suciedad })} />
                          </>
                        )}
                      </div>
                    </div>
                  </>
                )}
                <Pulsable
                  onClick={() => setDatos((x) => (x.caracter ? regresar(x) : { ...x, golpes: null }))}
                  disabled={!datos.golpes && !datos.caracter}
                  data-golpes-inicio
                  className="min-h-11 rounded-full bg-zinc-100 px-4 text-base font-semibold text-zinc-700 disabled:text-zinc-400"
                >
                  {datos.caracter ? 'Regresar' : 'Como estaban'}
                </Pulsable>
              </div>
            ) : vista === 'mezcla' && (
              <div className="flex flex-col items-center gap-2" data-mezcla-caja={datos.mezcla || datos.bus ? 'movida' : 'igual'}>
                <Escenario
                  mezcla={mezcla}
                  golpes={golpes}
                  casillas={16}
                  donde={donde}
                  elegido={conBus || conAncho ? elegido : undefined}
                  anchos={conAncho}
                  una={junta}
                  onElegir={setTocado}
                  onMover={(id, v) => {
                    setDatos((x) => ({ ...x, mezcla: { ...(x.mezcla ?? MEZCLA_CAJA), [id]: v } }))
                    referencia.setQuien('tuya')
                    api.current?.empezar()
                  }}
                />
                {conBus && elegido && (
                  <div className="grid w-full max-w-md grid-cols-3 py-1" role="group" aria-label="El bus de batería">
                    <div role="group" aria-label={`Reverb: ${EN_ESCENA[elegido].nombre}`}>
                      <Perilla debajo id="cuarto" etiqueta="Cuarto" color={EN_ESCENA[elegido].color} valor={(elegido === 'voz' ? voz.cuanto : bus.cuarto)[elegido === 'voz' ? 'cuarto' : elegido] ?? 0} onCambio={(v) => (elegido === 'voz' ? ponerVoz({ cuanto: { ...voz.cuanto, cuarto: v } }) : girar({ cuarto: { ...bus.cuarto, [elegido]: v } }))} />
                    </div>
                    <Perilla debajo etiqueta="Pegamento" color={ACENTO} valor={bus.pegamento} onCambio={(pegamento) => girar({ pegamento })} />
                    <Perilla debajo etiqueta="Suciedad" color={ACENTO} valor={bus.suciedad} onCambio={(suciedad) => girar({ suciedad })} />
                  </div>
                )}
                <div className="flex flex-wrap justify-center gap-2">
                  {conAncho && (
                    <Pulsable
                      onClick={() => {
                        setUna(!una)
                        api.current?.empezar()
                      }}
                      aria-pressed={una}
                      data-una-bocina
                      className={`min-h-11 rounded-full px-4 text-base font-semibold ${una ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700'}`}
                    >
                      Una bocina
                    </Pulsable>
                  )}
                  <Pulsable
                    onClick={() => setDatos((x) => ({ ...x, mezcla: null, bus: null, caracter: null }))}
                    disabled={!datos.mezcla && !datos.bus}
                    data-mezcla-inicio
                    className="min-h-11 rounded-full bg-zinc-100 px-4 text-base font-semibold text-zinc-700 disabled:text-zinc-400"
                  >
                    Como estaba
                  </Pulsable>
                </div>
                {conReferencia && (
                  <>
                    <div className="w-full max-w-md">
                      <Lugares
                        elegido={lugar}
                        onElegir={(id) => {
                          setLugar(id)
                          api.current?.empezar()
                        }}
                      />
                    </div>
                    <ReferenciaCaja
                      referencia={referencia}
                      nombre={datos.referencia}
                      onNombre={ponerReferencia}
                      lugar={lugar}
                      color={ACENTO}
                      empezar={() => api.current?.empezar()}
                      parar={() => api.current?.parar()}
                    />
                  </>
                )}
              </div>
            )
          }
          extra={
            <div className="flex items-center gap-1" role="group" aria-label="Tempo">
              <Pulsable onClick={() => tempo(-5)} disabled={datos.bpm <= BPM_MIN} aria-label="Más lento" className="grid size-11 place-items-center rounded-full bg-zinc-100 text-2xl font-semibold text-zinc-700 disabled:text-zinc-400">
                −
              </Pulsable>
              <span className="min-w-[5.5rem] text-center font-dato text-base font-medium tabular-nums text-zinc-700" data-bpm={datos.bpm}>
                {datos.bpm} BPM
              </span>
              <Pulsable onClick={() => tempo(5)} disabled={datos.bpm >= BPM_MAX} aria-label="Más rápido" className="grid size-11 place-items-center rounded-full bg-zinc-100 text-2xl font-semibold text-zinc-700 disabled:text-zinc-400">
                +
              </Pulsable>
            </div>
          }
        />
        {conPartes && vista === 'pasos' && hechas(partes).length > 1 && (
          <MapaCaja
            partes={partes}
            bpm={datos.bpm}
            linea={linea}
            sonando={enCancion}
            fuerza={conFuerza}
            notas={conCanciones ? { lista: datos.notas, donde: compasAhora, onCambio: (notas) => setDatos((x) => ({ ...x, notas })) } : null}
            onTocar={tocarCancion}
            onParar={() => api.current?.parar()}
            onVer={(p) => setDatos((x) => verParte(x, p))}
            onMapa={(mapa) => setDatos((x) => ({ ...x, partes: { ...x.partes, mapa, mano: true } }))}
          />
        )}
        {conPartes && conCapas && vista === 'pasos' && hechas(partes).length > 1 && (
          <QuienToca
            datos={datos}
            filas={[...FILAS_CAJA.map((f) => ({ id: f, nombre: FILAS_RACK[f].fl })), ...(voz ? [{ id: 'voz', nombre: 'Tu voz' }] : []), ...(hook ? [{ id: 'hook', nombre: 'Tu hook' }] : [])]}
            va={suenaRack ? partes.cual : null}
            onParte={(p) => {
              startAudio()
              irAParte((x) => verParte(x, p))
              requestAnimationFrame(() => api.current?.empezar())
            }}
            onCambio={(p, id) => {
              // Lo que prendes aquí se oye, aunque su luz estuviera apagada.
              if (callados(partes, p).includes(id)) setMudas(mudas.filter((f) => f !== id))
              setDatos((x) => ({ ...x, partes: callar(x.partes, p, id) }))
            }}
          />
        )}
        {conPartes && vista === 'pasos' && (hechas(partes).length > 1 || borrada?.queda === partes) && (
          <Pulsable
            onClick={() => {
              if (borrada?.queda === partes) {
                setDatos((x) => ({ ...x, ...borrada.antes }))
                return setBorrada(null)
              }
              if (cancion.current) api.current?.parar()
              const queda = borrar(datos, leerMapa())
              setBorrada({ antes: { patron: datos.patron, partes }, queda: queda.partes })
              setDatos(queda)
            }}
            data-borrar-parte={borrada?.queda === partes ? 'deshacer' : 'borrar'}
            className="min-h-11 self-center rounded-full bg-zinc-100 px-4 text-base font-semibold text-zinc-700"
          >
            {borrada?.queda === partes ? 'Deshacer' : `Borrar ${NOMBRE[partes.cual].toLowerCase()}`}
          </Pulsable>
        )}
        {conExportar && (
          <>
            {/* Si tu voz va a salir, primero tiene que estar lista. */}
            <BotonExportar onClick={abrirExportar} disabled={Boolean(graba) || sinGolpes || Boolean(voz?.suena && hecha?.bpm !== datos.bpm)} />
            <ExportarCaja
              abierta={exporta}
              onCerrar={() => setExporta(false)}
              bpm={datos.bpm}
              cancion={hechas(partes).length > 1 ? compases(partes) : null}
              callo={() => callo.current}
              tocar={(plan) => {
                sale.current = plan
                return plan.cancion ? tocarCancion() : api.current.reiniciar()
              }}
              parar={() => {
                sale.current = null
                api.current?.parar()
              }}
              color={ACENTO}
            />
          </>
        )}
      </motion.div>

      <motion.section variants={itemLista} className="flex flex-col gap-3" aria-label="Empezar con">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Empezar con</h2>
        <div className="flex flex-wrap gap-2">
          {inicios.map((i) => (
            <Pulsable
              key={i.id}
              onClick={() => {
                setBrk(null)
                if (cancion.current) api.current?.parar()
                setDatos((x) => ({ ...x, patron: normalizar(i.patron, FILAS_CAJA), bpm: i.bpm ?? x.bpm, swing: i.swing ?? x.swing ?? 0, mezcla: null, bus: null, golpes: null, master: null, caracter: null }))
              }}
              data-inicio={i.id}
              className="min-h-11 rounded-full border-2 border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-800"
            >
              {i.nombre}
            </Pulsable>
          ))}
        </div>
      </motion.section>

      <motion.section variants={itemLista} className="flex flex-col gap-3" aria-label="Breaks de la Historia">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Breaks de la Historia</h2>
        <div className="flex flex-wrap gap-2">
          {Object.values(BREAKS).map((b) => (
            <Pulsable
              key={b.id}
              onClick={() => {
                setBrk(b.id)
                if (cancion.current) api.current?.parar()
                setDatos((x) => ({ ...x, ...datosBreak(b) }))
              }}
              data-break={b.id}
              aria-pressed={brk === b.id}
              className={`flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-base font-semibold text-zinc-800 ${brk === b.id ? 'border-zinc-800 bg-zinc-100' : 'border-zinc-200 bg-white'}`}
            >
              <Rombo id={b.id} />
              {b.nombre}
            </Pulsable>
          ))}
        </div>
      </motion.section>
    </motion.main>
  )
}

/** El break que suena: su rombo, de qué canción viene y que es una recreación (el ritmo, no la grabación). */
function TarjetaBreak({ id }) {
  const s = SAMPLE[id]
  const { a, t } = partesCancion(s.o)
  return (
    <motion.div
      key={id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-3 rounded-2xl bg-zinc-100 px-4 py-3"
      data-tarjeta-break={id}
    >
      <Rombo id={id} className="mt-2 size-3" />
      <div className="flex min-w-0 flex-col leading-snug">
        <span className="font-titulo text-lg font-bold">{s.n}</span>
        <span className="text-zinc-600">
          {a}, «{t}» · <span className="font-dato tabular-nums">{s.y}</span>
        </span>
        <span className="text-sm text-zinc-500">Recreado: el ritmo, no la grabación.</span>
      </div>
    </motion.div>
  )
}
