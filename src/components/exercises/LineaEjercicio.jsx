import { useEffect, useRef, useState } from 'react'
import { melodiaAhora } from '../../audio/engine.js'
import { guardarLinea, leerLinea, leerMelodia } from '../../progress/melodia.js'
import { claseDe, conPuntos, fallaLinea, fraseDe, fraseTuya, noVan } from '../../theory/contorno.js'
import { enTono } from '../../theory/sobreAcorde.js'
import Pulsable from '../../ui/Pulsable.jsx'
import LaLinea, { Cuenta, useLinea } from '../LaLinea.jsx'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

/** Cuánto hay que oír una forma, o la original (ms). */
const OIR = 2200

/**
 * Paso `linea` (R5 «La línea», M3.2): una melodía se dibuja con el dedo mientras suena. El ritmo ya viene puesto: solo cambia qué tan arriba va cada nota.
 *  - objetivo { tipo: 'explorar', instruccion, tituloBien, mensaje }: acaba al oír una que suba, una que baje y una que vaya y vuelva. No puntúa.
 *  - { tipo: 'oido', rondas: [{ idea, linea, bien, explicacion }] }: «Original · La tuya». PUNTÚA; cuenta hacia dónde va, no la nota.
 *  - { tipo: 'arreglar', rondas: [{ idea, pide: 'cima' | 'salta' | 'palabra', desde, sol, avisos: { que: texto }, bien, explicacion,
 *      entre?, rumbo?, letra?, palabra?, fuerte? }] }: PUNTÚA; vale cualquiera que cumpla (`fallaLinea`).
 *  - { tipo: 'libre', instruccion, acordes, tituloBien, mensaje }: la tuya (progress/melodia.js); parte de la de la M3.1 si la hay. No puntúa.
 */
export default function LineaEjercicio(props) {
  const Modo = { explorar: Explorar, oido: DeOido, arreglar: Arreglar, libre: Libre }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** Lo que se dibuja con el bucle callado suena al tocarlo. */
const oirPunto = (puntos) => melodiaAhora(enTono('C4', puntos.at(-1)[1]), 0.25)

const PLANA = Array(8).fill(4)
const BUSCA = [
  ['Sube', ['sube']],
  ['Baja', ['baja']],
  ['Va y vuelve', ['arco', 'valle']],
]

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [gs, setGs] = useState(PLANA)
  const [oidas, contar] = useOidas(BUSCA.length, OIR)
  const suena = useLinea(fraseDe(gs), (dt) => contar(dt, (i) => BUSCA[i][1].includes(claseDe(gs))))
  const listo = useListo({ oidas, total: BUSCA.length, primero: 'Pasa el dedo por el dibujo', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-linea-paso={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
      <LaLinea
        gs={gs}
        va={suena.va}
        onPuntos={(p) => {
          setGs((l) => conPuntos(l, p))
          suena.empezar()
        }}
      />
      <CasillasZona zonas={BUSCA.map(([nombre]) => ({ nombre }))} oidas={oidas} />
    </div>
  )
}

function DeOido({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i0, setI0] = useState(0)
  const suya = rondas[i0].linea
  const [gs, setGs] = useState(() => suya.map(() => suya[0]))
  const [original, setOriginal] = useState(true)
  const [oido, setOido] = useState(false)
  const [movido, setMovido] = useState(false)
  const [mal, setMal] = useState([])
  const ms = useRef(0)
  const suena = useLinea(fraseDe(original ? suya : gs), (dt) => {
    if (!original || oido) return
    ms.current += dt
    if (ms.current > OIR) setOido(true)
  })
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido && movido,
    ayuda: oido ? 'Dibuja su línea' : 'Oye la original',
    falla: () => {
      const t = noVan(gs, suya)
      setMal(t)
      return t.length ? t : null
    },
    aviso: (t) => [t.length === 1 ? 'Casi: falta un pedazo.' : `Van bien ${suya.length - 1 - t.length} de ${suya.length - 1} pedazos.`, 'En oro, donde la original **va para otro lado**: sube, baja o se queda.'],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Era así:', x.explicacion],
    resolver: ({ linea }) => {
      setMal([])
      setGs(linea)
      setOriginal(false)
    },
    pasar: ({ linea }) => {
      suena.parar()
      ms.current = 0
      setI0((i) => i + 1)
      setGs(linea.map(() => linea[0]))
      setOriginal(true)
      setOido(false)
      setMovido(false)
      setMal([])
    },
  })
  return (
    <div className="flex flex-col gap-3" data-linea-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <div className="flex items-center gap-2">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            opciones={[
              [true, 'Original', 'original'],
              [false, 'La tuya', 'tuya'],
            ]}
            elegido={original}
            onElegir={(x) => {
              setOriginal(x)
              suena.empezar()
            }}
          />
        </div>
      </div>
      <LaLinea
        gs={gs}
        fija={1}
        va={suena.va}
        estado={resultado}
        otra={resultado === 'bien' ? suya : undefined}
        oro={{ t: mal }}
        onPuntos={
          resultado
            ? undefined
            : (p) => {
                setGs((l) => conPuntos(l, p))
                setMovido(true)
                setMal([])
                limpiar()
                if (!suena.sonando) oirPunto(p)
              }
        }
      />
    </div>
  )
}

function Arreglar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [gs, setGs] = useState(rondas[0].desde)
  const [movido, setMovido] = useState(false)
  const [oro, setOro] = useState({})
  const suena = useLinea(fraseDe(gs))
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: movido,
    ayuda: 'Óyela y cámbiala con el dedo',
    falla: (x) => {
      const f = fallaLinea(x, gs)
      setOro(f ?? {})
      return f
    },
    aviso: ({ que, p }, x) => ['Todavía no.', typeof x.avisos[que] === 'string' ? x.avisos[que] : x.avisos[que][p[0]]],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Una salida:', x.explicacion],
    resolver: ({ sol }) => {
      setOro({})
      setGs(sol)
    },
    pasar: ({ desde }) => {
      suena.parar()
      setGs(desde)
      setMovido(false)
      setOro({})
    },
  })
  return (
    <div className="flex flex-col gap-3" data-linea-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <div className="flex items-center gap-3">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <Cuenta gs={gs} />
      </div>
      <LaLinea
        gs={gs}
        va={suena.va}
        estado={resultado}
        oro={aviso ? oro : {}}
        letra={ronda.letra}
        fuertes={ronda.palabra}
        onPuntos={
          resultado
            ? undefined
            : (p) => {
                setGs((l) => conPuntos(l, p))
                setMovido(true)
                limpiar()
                if (!suena.sonando) oirPunto(p)
              }
        }
      />
    </div>
  )
}

/** Una nueva: el ritmo de la M3.1 (larga, corta, larga) sobre los acordes del paso, en una sola altura. */
const nueva = (acordes) => ({ acordes, notas: acordes.flatMap((_, c) => [[0, 3], [3, 1], [4, 4]].map(([p, d]) => ({ p: 8 * c + p, d, g: 4 }))) })

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [previa] = useState(leerMelodia)
  const [{ frase, tuya }, setTuya] = useState(() => {
    const linea = leerLinea()
    return { frase: linea ?? previa ?? nueva(objetivo.acordes), tuya: Boolean(linea) }
  })
  const suena = useLinea(fraseTuya(frase))
  const gs = frase.notas.map((z) => z.g)
  useEffect(() => {
    if (tuya) guardarLinea(frase)
  }, [frase, tuya])
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !tuya,
      ayuda: tuya ? null : 'Dibuja la tuya',
      feedback: tuya ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [tuya, objetivo, setAccion, siguiente])
  const poner = (f) => {
    setTuya({ frase: f, tuya: false })
    suena.empezar()
  }
  return (
    <div className="flex flex-col gap-3" data-linea-paso={tuya ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <div className="flex items-center gap-3">
        <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
        <Cuenta gs={gs} />
      </div>
      <LaLinea
        gs={gs}
        va={suena.va}
        calladas={frase.notas.flatMap((z, i) => (z.callada ? [i] : []))}
        etiqueta="Tu melodía"
        onPuntos={(p) => {
          setTuya(({ frase: f }) => ({ frase: { ...f, notas: f.notas.map((z, i) => p.reduce((y, [j, g]) => (j === i ? { p: y.p, d: y.d, g } : y), z)) }, tuya: true }))
          suena.empezar()
        }}
      >
        <div className="grid pl-[10%]" style={{ gridTemplateColumns: `repeat(${frase.acordes.length}, minmax(0, 1fr))` }}>
          {frase.acordes.map((a, c) => (
            <span key={c} className="py-1 text-center font-dato text-base font-medium text-zinc-700">
              {a}
            </span>
          ))}
        </div>
      </LaLinea>
      <div className="flex flex-wrap gap-2">
        <Boton onClick={() => poner(nueva(objetivo.acordes))}>Empezar de cero</Boton>
        {previa && <Boton onClick={() => poner(previa)}>Traer la de la M3.1</Boton>}
      </div>
    </div>
  )
}
const Boton = (props) => <Pulsable {...props} className="min-h-11 rounded-2xl border border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-800" />
