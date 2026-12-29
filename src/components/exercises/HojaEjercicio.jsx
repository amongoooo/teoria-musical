import { useEffect, useState } from 'react'
import { arregloDe } from '../../theory/arreglo.js'
import { dura, fallaMapa, reloj } from '../../theory/forma.js'
import { PARTE } from '../../theory/partes.js'
import { DECIDE, LARGO_FRASE, cancionDe, diceHoja, tramoDe, tuya } from '../../theory/proyecto.js'
import { guardarCapas, guardarFrase, guardarMapa, leerArco, leerCapas, leerEmocion, leerFrase, leerMapa } from '../../progress/forma.js'
import Hoja from '../../ui/Hoja.jsx'
import { Check } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import LaCinta from '../LaCinta.jsx'
import Rich from '../Rich.jsx'
import { useCancion } from '../useCancion.js'
import ArcoEjercicio from './ArcoEjercicio.jsx'
import ArregloEjercicio from './ArregloEjercicio.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import SeisEjercicio from './SeisEjercicio.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import TuMapaEjercicio from './TuMapaEjercicio.jsx'

/**
 * Paso `hoja` (S69 «La hoja», P5.5): una canción en una pantalla, con su frase, sus partes y sus decisiones; todo suena (theory/proyecto.js). No puntúa.
 *  - objetivo { tipo: 'explorar', frases: [...], tituloBien, mensaje }: cuatro decisiones; acaba al probar las cuatro.
 *  - { tipo: 'libre', instruccion, desde: mapa, ajuste, tituloBien, mensaje }: tu frase, tu mapa, tu arco, tus capas y tu emoción (progress/forma.js);
 *    lo que falte se hace ahí mismo. Hacen falta tu frase y tu mapa.
 */
export default function HojaEjercicio(props) {
  const Modo = { explorar: Explorar, libre: Libre }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

function useAccion({ falta, objetivo, setAccion, siguiente }) {
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: Boolean(falta),
      ayuda: falta,
      feedback: falta ? null : { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje },
      onClick: siguiente,
    })
  }, [falta, objetivo, setAccion, siguiente])
}

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [frase, setFrase] = useState(0)
  const [e, setE] = useState({ forma: 0, verso: 0, voz: 0, fin: 0 })
  const [probadas, setProbadas] = useState([])
  const suya = cancionDe(e)
  const cancion = useCancion(suya)
  useAccion({ falta: probadas.length < DECIDE.length ? (probadas.length ? `Prueba las cuatro (${probadas.length}/${DECIDE.length})` : 'Cambia algo y óyelo') : null, objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-hoja-paso={probadas.length < DECIDE.length ? 'explorar' : 'listo'}>
      <div className="flex items-start gap-3">
        <p className="min-w-0 flex-1 text-xl font-bold leading-snug" data-frase>
          «{objetivo.frases[frase]}»
        </p>
        <Pulsable onClick={() => setFrase((frase + 1) % objetivo.frases.length)} data-otra-frase className="min-h-11 shrink-0 rounded-2xl border border-zinc-200 bg-white px-3 text-base font-semibold text-zinc-700">
          Otra frase
        </Pulsable>
      </div>
      <LaCinta cancion={suya} linea={cancion.linea} segundo={cancion.segundo} sonando={cancion.sonando} onIr={cancion.ir} partes />
      <div className="flex items-center gap-3">
        <BotonBucle sonando={cancion.sonando} onClick={cancion.alternar} />
        <p className="min-w-0 flex-1 text-sm leading-snug text-zinc-600" aria-live="polite" data-dice>
          <Rich>{diceHoja(e)}</Rich>
        </p>
      </div>
      {DECIDE.map((d) => (
        <div key={d.id} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-2" data-decide={d.id}>
          <span className="text-sm font-semibold leading-tight text-zinc-600">
            {d.nombre}
            {probadas.includes(d.id) && <Check className="ml-1 inline size-4 text-bien-tinta" />}
          </span>
          <Segmentado
            nombre={d.nombre}
            opciones={d.opciones.map((o, i) => [i, o, `${d.id}-${i}`])}
            elegido={e[d.id]}
            onElegir={(i) => {
              if (i === e[d.id]) return cancion.tocar(tramoDe(suya, d.suena)[0])
              const nueva = { ...e, [d.id]: i }
              setE(nueva)
              setProbadas((l) => (l.includes(d.id) ? l : [...l, d.id]))
              // Suena desde donde se nota.
              const otra = cancionDe(nueva)
              cancion.tocar(tramoDe(otra, d.suena)[0], otra)
            }}
          />
        </div>
      ))}
    </div>
  )
}

const nada = () => {}
/** Lo que guardaste en las lecciones de antes: con qué ejercicio se hace, y qué se ve de cada cosa. */
const PIEZAS = [
  { id: 'mapa', nombre: 'Tu mapa', Haz: TuMapaEjercicio, instruccion: 'El de **tu canción**, de dos a tres minutos.' },
  { id: 'arco', nombre: 'Tu arco', Haz: ArcoEjercicio, instruccion: '¿Dónde está **lo más lleno**?' },
  { id: 'capas', nombre: 'Tus capas', Haz: ArregloEjercicio, instruccion: '¿**Quién toca** en cada parte?' },
  { id: 'emocion', nombre: 'Tu emoción', Haz: SeisEjercicio, instruccion: '¿Qué quieres que **se sienta**?' },
]
const leerTodo = (desde) => {
  const guardado = leerMapa()
  const mapa = guardado ?? desde
  return { frase: leerFrase(), guardado, mapa, arco: guardado && leerArco(mapa), capas: guardado && leerCapas(mapa), emocion: leerEmocion() }
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [t, setT] = useState(() => leerTodo(objetivo.desde))
  const [abre, setAbre] = useState(null)
  const suya = tuya(t.mapa, t.capas ?? arregloDe(t.mapa), t.arco?.altos)
  const cancion = useCancion(suya)
  const faltaMapa = t.guardado ? fallaMapa('tuya', t.mapa) : 'Falta tu mapa'
  useAccion({ falta: !t.frase.trim() ? 'Escribe tu frase' : faltaMapa, objetivo, setAccion, siguiente })
  const dice = {
    mapa: t.guardado && `Dura ${reloj(dura(t.mapa))}`,
    arco: t.arco && 'Dibujado',
    capas: t.capas && 'Repartidas',
    emocion: t.emocion && (t.emocion.palabra.trim() || 'Sin palabra todavía'),
  }
  const pieza = PIEZAS.find((p) => p.id === abre)
  const cerrar = () => {
    setAbre(null)
    setT(leerTodo(objetivo.desde))
  }
  // «Listo» acepta lo que se ve, aunque no le hayas movido nada.
  const aceptar = () => {
    if (abre === 'mapa' && !leerMapa()) guardarMapa(t.mapa)
    if (abre === 'capas' && !(leerMapa() && leerCapas(t.mapa))) guardarCapas(t.mapa, arregloDe(t.mapa))
    cerrar()
  }
  return (
    <div className="flex flex-col gap-3" data-hoja-paso="libre">
      <Instruccion texto={objetivo.instruccion} />
      <textarea
        value={t.frase}
        maxLength={LARGO_FRASE}
        rows={2}
        placeholder="Manejo de noche y no quiero llegar"
        aria-label="Tu frase"
        data-tu-frase
        onChange={(ev) => {
          const frase = ev.target.value.replace(/\n/g, ' ')
          guardarFrase(frase)
          setT({ ...t, frase })
        }}
        className="w-full resize-none rounded-2xl border-2 border-zinc-200 bg-white px-3 py-2 text-xl font-bold leading-snug text-zinc-900 placeholder:font-medium placeholder:text-zinc-400"
      />
      <LaCinta cancion={suya} linea={cancion.linea} segundo={cancion.segundo} sonando={cancion.sonando} onIr={cancion.ir} partes escala={PARTE} />
      <BotonBucle sonando={cancion.sonando} onClick={cancion.alternar} />
      <div className="grid grid-cols-2 gap-2">
        {PIEZAS.map(({ id, nombre }) => (
          <Pulsable
            key={id}
            tipo="tarjeta"
            onClick={() => {
              cancion.parar()
              setAbre(id)
            }}
            data-pieza-hoja={id}
            data-lista={Boolean(dice[id])}
            className={`flex min-h-16 items-center gap-1 rounded-2xl border px-3 py-2 text-left ${dice[id] ? 'border-zinc-200 bg-white' : 'border-dashed border-zinc-400 bg-transparent'}`}
          >
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-base font-semibold text-zinc-900">{nombre}</span>
              <span className="text-sm leading-tight text-zinc-600">{dice[id] || 'Hazlo aquí'}</span>
            </span>
            {dice[id] ? <Check className="size-5 text-bien-tinta" /> : <span aria-hidden className="text-2xl text-zinc-500">›</span>}
          </Pulsable>
        ))}
      </div>
      <Hoja abierta={Boolean(pieza)} onCerrar={cerrar} etiqueta={pieza?.nombre ?? ''}>
        {pieza && (
          <div data-sin-arrastre className="flex flex-col gap-4" data-editor={pieza.id}>
            <h2 className="font-titulo text-2xl font-bold tracking-tight">{pieza.nombre}</h2>
            <pieza.Haz paso={{ objetivo: { tipo: 'libre', instruccion: pieza.instruccion, desde: pieza.id === 'emocion' ? objetivo.ajuste : objetivo.desde, tituloBien: '', mensaje: '' } }} setAccion={nada} siguiente={nada} />
            <Pulsable onClick={aceptar} data-listo className="min-h-14 rounded-2xl bg-zinc-900 text-lg font-bold text-white">
              Listo
            </Pulsable>
          </div>
        )}
      </Hoja>
    </div>
  )
}
