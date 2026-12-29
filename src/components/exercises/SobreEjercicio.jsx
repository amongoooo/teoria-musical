import { useEffect, useRef, useState } from 'react'
import { guardarMelodia, leerMelodia } from '../../progress/melodia.js'
import { acordeEn, conRespuesta, descansa, fallaSobre, notasDe, quieta } from '../../theory/sobreAcorde.js'
import Pulsable from '../../ui/Pulsable.jsx'
import SobreAcorde, { BotonesNota, useSobre } from '../SobreAcorde.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

/**
 * Paso `sobre` (R4 «La melodía sobre el acorde», M3.1): las notas del acorde son franjas y la melodía se arrastra de altura.
 *  - objetivo { rondas: [{ idea, acordes, notas: [[p, d, g, mia]], pide: 'descansa' | 'une' | 'apoya', sol: [g], pista, bien, explicacion }] }: PUNTÚA
 *  - { tipo: 'explorar', instruccion, acordes, desde: g, tituloBien, mensaje }: una sola nota mientras pasan los acordes; acaba al descansar en todos
 *  - { tipo: 'libre', instruccion, acordes, notas, tituloBien, mensaje }: la tuya (progress/melodia.js); no puntúa
 */
export default function SobreEjercicio({ paso, ...visor }) {
  const { tipo } = paso.objetivo
  if (tipo === 'explorar') return <Explorar paso={paso} {...visor} />
  if (tipo === 'libre') return <Libre paso={paso} {...visor} />
  return <Arreglar paso={paso} {...visor} />
}

const primera = (notas) => notas.findIndex((z) => z.mia)

function Arreglar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [notas, setNotas] = useState(() => notasDe(rondas[0].notas))
  const [elegida, setElegida] = useState(() => primera(notas))
  const [movido, setMovido] = useState(false)
  const [corregidas, setCorregidas] = useState([])
  const linea = useRef(null)
  // Los acordes de la ronda que se ve (el bucle los necesita antes que `useJuicio`).
  const [acordes, setAcordes] = useState(rondas[0].acordes)
  const suena = useSobre({ acordes, notas, linea })
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: movido,
    ayuda: 'Arrastra una nota con borde',
    falla: (y) => fallaSobre(y.pide, y.acordes, notas),
    aviso: (f, y) => (f === 'quieta' ? ['Esa todavía descansa.', 'Aquí la quieres **en oro**.'] : y.pide === 'apoya' ? ['Está tensa, pero le queda lejos.', 'Ponla **a un escalón** de la que sigue.'] : [y.pide === 'une' ? 'Alguna repite o salta.' : 'Alguna larga sigue en oro.', y.pista]),
    respuesta: (res, y) => [res === 'bien' ? y.bien : 'Una salida:', y.explicacion],
    resolver: ({ sol }) => {
      const nuevas = conRespuesta(notas, sol)
      setCorregidas(nuevas.flatMap((z, i) => (z.g !== notas[i].g ? [i] : [])))
      setNotas(nuevas)
    },
    pasar: (y) => {
      suena.parar()
      const nuevas = notasDe(y.notas)
      setAcordes(y.acordes)
      setNotas(nuevas)
      setElegida(primera(nuevas))
      setCorregidas([])
      setMovido(false)
    },
  })
  const mover = (i, g) => {
    setNotas(notas.map((z, j) => (j === i ? { ...z, g } : z)))
    setMovido(true)
    limpiar()
    suena.oir(acordeEn(acordes, notas[i].p), g)
  }
  return (
    <div className="flex flex-col gap-3" data-sobre-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <SobreAcorde acordes={acordes} notas={notas} linea={linea} elegida={elegida} onElegir={setElegida} onMover={resultado ? undefined : mover} corregidas={corregidas} />
      {resultado ? <BotonBucle sonando={suena.sonando} onClick={suena.alternar} /> : <BotonesNota g={notas[elegida].g} suena={suena} onMover={(g) => mover(elegida, g)} />}
    </div>
  )
}

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const { acordes } = objetivo
  const [g, setG] = useState(objetivo.desde)
  const [compas, setCompas] = useState(null)
  const [hechos, setHechos] = useState({})
  const linea = useRef(null)
  // La misma nota en cada compás: se dibuja como una sola tira de cuatro.
  const notas = acordes.map((_, c) => ({ p: c * 8, d: 8, g, mia: true }))
  const suena = useSobre({ acordes, notas, linea, alCompas: setCompas })
  const bien = compas !== null && descansa(acordes[compas], g)
  useEffect(() => {
    if (!bien || hechos[compas]) return
    // Hay que oírla descansar un momento, no solo pasar por ahí.
    const t = setTimeout(() => setHechos((h) => ({ ...h, [compas]: true })), 700)
    return () => clearTimeout(t)
  }, [bien, compas, g, hechos])
  const cuantos = Object.keys(hechos).length
  const listo = cuantos === acordes.length
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : `Que descanse en los cuatro acordes (${cuantos}/${acordes.length})`,
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, cuantos, acordes, objetivo, setAccion, siguiente])
  const mover = (_, nueva) => {
    if (nueva === g) return
    setG(nueva)
    if (suena.sonando) suena.oir(acordes[0], nueva)
    else suena.empezar()
  }
  return (
    <div className="flex flex-col gap-3" data-sobre-paso={listo ? 'listo' : 'jugando'} data-compas={compas}>
      <Instruccion texto={objetivo.instruccion} />
      <SobreAcorde acordes={acordes} notas={notas} linea={linea} suena={compas} elegida={compas ?? 0} onMover={mover} hechos={hechos} etiqueta="Una nota larga" />
      <BotonesNota g={g} suena={suena} onMover={(x) => mover(0, x)} />
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [{ acordes, notas, tuya }, setTuya] = useState(() => {
    const e = leerMelodia()
    return e ? { ...e, tuya: true } : { acordes: objetivo.acordes, notas: notasDe(objetivo.notas), tuya: false }
  })
  const [elegida, setElegida] = useState(0)
  const linea = useRef(null)
  const suena = useSobre({ acordes, notas, linea })
  const cambiar = (i, x) => {
    const nuevas = notas.map((z, j) => (j === i ? { ...z, ...x } : z))
    setTuya({ acordes, notas: nuevas, tuya: true })
    guardarMelodia({ acordes, notas: nuevas })
    if ('g' in x) suena.oir(acordeEn(acordes, notas[i].p), x.g)
  }
  const suenan = notas.filter((z) => !z.callada)
  const piden = suenan.filter((z) => z.d > 1 && !quieta(acordes, z)).length
  const listo = tuya && suenan.length > 0
  useEffect(() => {
    const largas = piden === 0 ? 'Todas tus largas **descansan**: suena segura.' : `**${piden === 1 ? 'Una larga pide' : `${piden} largas piden`} moverse**. Si te gusta, déjala así.`
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : 'Mueve las que quieras',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: `${largas} ${objetivo.mensaje}` } : null,
      onClick: siguiente,
    })
  }, [listo, piden, objetivo, setAccion, siguiente])
  const z = notas[elegida]
  return (
    <div className="flex flex-col gap-3" data-sobre-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <SobreAcorde acordes={acordes} notas={notas} linea={linea} elegida={elegida} onElegir={setElegida} onMover={(i, g) => cambiar(i, { g, callada: false })} etiqueta="Tu melodía" />
      <BotonesNota g={z.g} suena={suena} disabled={z.callada} onMover={(g) => cambiar(elegida, { g })}>
        <Pulsable onClick={() => cambiar(elegida, { callada: !z.callada })} className="min-h-11 rounded-2xl border border-zinc-200 bg-white px-3 text-base font-semibold text-zinc-800">
          {z.callada ? 'Poner' : 'Quitar'}
        </Pulsable>
      </BotonesNota>
    </div>
  )
}
