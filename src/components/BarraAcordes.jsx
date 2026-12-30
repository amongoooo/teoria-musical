import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Note } from 'tonal'
import { bucleCompases, latenciaAudio, melodiaAhora, playNotes, tiempoAudio } from '../audio/engine.js'
import { conPuntos } from '../theory/contorno.js'
import { TIEMPOS, contestar, sinMelodia } from '../theory/melodiaCirculo.js'
import { mudarVoces, sonarVoces } from '../theory/vocesCirculo.js'
import { PLANTILLAS, conNovena, llenarConPlantilla, mostrarCifrado, puedeEsperar, romanoEn, sonarCifrado, suspender, transportar, vestir } from '../theory/progresion.js'
import { VAIVENES, acordesVaiven, casaEn, enCasaDe, mudarMelodia, nombreCorto, numerosVaiven } from '../theory/vaivenCirculo.js'
import { PLANTILLAS_PRESTADO, conPrestamo } from '../theory/prestadosCirculo.js'
import { GENEROS_TOQUE, TOQUES, toqueEnBarra } from '../theory/toques.js'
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
  const [conHilos, setConHilos] = useState(false)
  const [pos, setPos] = useState({}) // la altura de los acordes que se movieron en «Voces»
  const [toque, setToque] = useState(0) // 0 = sostenido; 1–3, GENEROS_TOQUE
  const [encima, setEncima] = useState(false)
  const [linea, setLinea] = useState(false)
  const [melodia, setMelodia] = useState(sinMelodia)
  const [tiempo, setTiempo] = useState(null)
  const [previo, setPrevio] = useState(null) // lo que había antes de «Contestar», mientras no se cambie nada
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
  // La melodía vive en la tonalidad de los acordes: con «Llevar a…» se mudan juntos.
  const suya = modal ?? origen ?? t
  /** El mismo modo en la casa que está elegida ahora, si es otra: a donde se puede llevar. */
  const otraCasa = modal && Note.chroma(casa) !== Note.chroma(modal.tonica) ? enCasaDe(casa, modal.modo) : null
  const destino = modal ? otraCasa : origen && t
  const tonalidad = modal && !otraCasa ? modal : t
  const puestos = vestido ? acordes.map((a, i) => (propios[i] ? a : (vestido === 2 ? conNovena : vestir)(a, suya))) : acordes

  /** Cómo espera el compás `i`, o nada (si su acorde ya no tiene tercera, tampoco). */
  const esperaDe = (i) => (puedeEsperar(puestos[i]) ? esperas[i] : undefined)

  /** La nota de la melodía en la fila `g` del tiempo `k`: { nota, baja }. */
  const cantaEn = (g, k) => conPrestamo(g, conPrestados ? puestos[Math.floor(k / TIEMPOS)] : '', suya)

  const bucle = useRef(null)
  const reloj = useRef(0)
  const actual = useRef(null)
  actual.current = { acordes: puestos, modal, esperaDe, n, onSuena, encima, melodia: linea ? melodia : null, pos: conHilos ? pos : null, cantaEn, toque: TOQUES[GENEROS_TOQUE[toque - 1]] }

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

  /** Lo que entra en el tiempo `k` (de los 4 de cada compás) y cuántos tiempos dura: { bajo, notas, dura } o null. */
  const entra = (k) => {
    const { acordes: a, n: m, esperaDe: espera, pos: alturas } = actual.current
    const i = Math.floor(k / TIEMPOS) % m
    const mitad = TIEMPOS / 2
    const p = k % TIEMPOS
    const c = p === 0 || (p === mitad && espera(i)) ? (alturas ? sonarVoces(a[i], alturas[i]) : sonarCifrado(a[i])) : null
    if (!c) return null
    return espera(i) ? { ...(p ? c : suspender(c, a[i], espera(i))), dura: mitad } : { ...c, dura: TIEMPOS }
  }

  /** Lo mismo con un toque: los golpes de su mano y su batería. */
  const conSuToque = (q, k) => {
    const { acordes: a, n: m, esperaDe: espera, pos: alturas } = actual.current
    const i = Math.floor(k / TIEMPOS) % m
    const c = alturas ? sonarVoces(a[i], alturas[i]) : sonarCifrado(a[i])
    return toqueEnBarra(q, c, k % TIEMPOS, bpm, c && espera(i) ? suspender(c, a[i], espera(i)) : null)
  }

  const empezar = () => {
    cancelAnimationFrame(reloj.current)
    const compas = (60 / bpm) * 4
    const b = bucleCompases(
      // Tiempo por tiempo: lo que se dibuja se oye enseguida. El acorde entra en el 1 de su compás; si espera, llega en el 3.
      (k) => {
        const { n: m, encima: debajo, melodia: canta, cantaEn: enSuTono, toque: q } = actual.current
        const c = q ? null : entra(k)
        const g = canta?.[k % (m * TIEMPOS)] ?? null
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
        },
      },
    )
    bucle.current = b
    setSonando(true)
    let ultimo = -1
    const tic = () => {
      if (bucle.current !== b) return
      const pos = (tiempoAudio() - b.inicio - latenciaAudio()) / b.compas
      if (pos >= 0 && Math.floor(pos) !== ultimo) {
        ultimo = Math.floor(pos)
        const { n: m, onSuena: prender } = actual.current
        const i = Math.floor(ultimo / TIEMPOS) % m
        setCabezal(i)
        setTiempo(ultimo % (m * TIEMPOS))
        const c = entra(ultimo)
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

  const cambiar = (i, norm) => {
    setAcordes((a) => a.map((x, j) => (j === i ? norm : x)))
    if (vestido) setPropios((l) => ({ ...l, [i]: true }))
    if (!norm) setEsperas((l) => ({ ...l, [i]: undefined }))
  }
  const esperar = (i, espera) => {
    setEsperas((l) => ({ ...l, [i]: espera }))
    oir(puestos[i], espera)
  }
  const alternarSeptimas = () => {
    const sigue = (vestido + 1) % (conNovenas ? 3 : 2)
    conAcordes()
    setVestido(sigue)
    // De séptimas a novenas, lo elegido a mano se queda.
    if (sigue !== 2) setPropios({})
    if (!bucle.current) empezar()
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
    setPos(x.pos)
  }
  const responder = (desde) => {
    const antes = { melodia, acordes, n, esperas, pos }
    const nueva = contestar({ ...antes, desde }, suya)
    if (!nueva) return
    // Los compases que repiten acordes, también en lo que se eligió a mano, en sus esperas y en sus voces.
    const repite = (l) => Object.fromEntries(acordes.map((_, i) => [i, nueva.acordes[i] === acordes[i] ? l[i] : l[i - 4]]))
    const despues = { ...nueva, esperas: nueva.acordes === acordes ? esperas : repite(esperas), pos: nueva.acordes === acordes ? pos : sinHuecos(repite(pos)) }
    poner(despues)
    if (nueva.acordes !== acordes) setPropios(repite)
    setPrevio({ antes, despues })
    if (!bucle.current) empezar()
  }
  const { antes, despues } = previo ?? {}
  const sinCambios = despues?.melodia === melodia && despues.acordes === acordes && despues.n === n && despues.esperas === esperas && despues.pos === pos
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
    setToque(0)
    setEsperas({})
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
  const numeros = visibles.map((a) => romanoEn(a, tonalidad))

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

        {linea && (
          <MelodiaCirculo
            t={suya}
            n={n}
            acordes={puestos}
            melodia={melodia}
            tiempo={tiempo}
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
            acordes={puestos}
            pos={pos}
            cabezal={cabezal}
            onPoner={(i, m) => setPos((l) => ({ ...l, [i]: m }))}
            onSoltar={() => bucle.current || empezar()}
          />
        )}

        <motion.div layout className="grid grid-cols-4 gap-1.5" role="list">
          <AnimatePresence initial={false}>
            {visibles.map((a, i) => (
              <Casilla key={i} i={i} acorde={a} espera={esperaDe(i)} numero={numeros[i]} suena={cabezal === i} color={color} onTocar={() => setEditando(i)} />
            ))}
          </AnimatePresence>
        </motion.div>

        <Linea numeros={numeros} />

        {(conSeptimas || conNovenas || conVoces || conToque || conLinea || (conEncima && !encima)) && (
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
        {[...PLANTILLAS[t.menor ? 'menor' : 'mayor'], ...(conPrestados && !t.menor ? PLANTILLAS_PRESTADO : [])].map((p) => (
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
        acorde={cabezal == null ? '' : puestos[cabezal]}
        espera={cabezal != null && tiempo % TIEMPOS < TIEMPOS / 2 ? esperaDe(cabezal) : undefined}
        sigue={cabezal == null ? '' : puestos[(cabezal + 1) % n]}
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
        espera={esperas[editando]}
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

/** Un compás: su número, cómo espera, el acorde, su número romano y su función (T · S · D) o la bombilla si está fuera de la tonalidad. */
function Casilla({ i, acorde, espera, numero, suena, color, onTocar }) {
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
        data-suena={suena ? '' : undefined}
        className="w-full"
      >
        <motion.span
          animate={{ scale: suena ? 1.06 : 1 }}
          transition={RESORTE.pulsar}
          className={`relative flex min-h-[4.75rem] flex-col items-center justify-center rounded-2xl border-2 px-1 pb-1.5 pt-3 transition-colors duration-150 ${acorde ? '' : 'border-dashed'}`}
          style={{ background: fondo, borderColor: borde }}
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
