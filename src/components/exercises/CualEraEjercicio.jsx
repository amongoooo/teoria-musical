import { useEffect, useRef, useState } from 'react'
import { leerHook, leerMotivo } from '../../progress/melodia.js'
import { ACORDES_HOOK, BPM_HOOK, HOOK, deMotivo, otrasNotas, otroRitmo, vivas } from '../../theory/hook.js'
import { enCompases } from '../../theory/motivo.js'
import { Bombilla, Check, Repaso } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import { IconoPlay } from '../BotonSonido.jsx'
import { HookChico } from '../Hook.jsx'
import { useMotivo } from '../Motivo.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'

const LETRAS = ['A', 'B', 'C']
/** Los tres en otro orden: los suyos y dónde quedó el bueno. */
function barajar(tres) {
  const orden = tres.map((_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map((z) => z[1])
  return { tres: orden.map((i) => tres[i]), es: orden.indexOf(0) }
}
const sueltos = (notas) => ({ compases: enCompases(notas, 2), acordes: ACORDES_HOOK.slice(0, 2), bpm: BPM_HOOK, bateria: true })

/**
 * Paso `cualEra` (R12 «¿Cuál era?», M3.5): un hook suena una vez, se atraviesa otra cosa y se reconoce entre tres que suenan. El dibujo sale con la respuesta.
 *  - objetivo { tipo: 'oido', otra: { compases, acordes }, rondas: [{ idea, tres: [el bueno, copia, copia], otra?, pista, bien, explicacion }] }: PUNTÚA
 *  - { tipo: 'tuyo', idea, otra, bien, casi }: el de la M3.5 contra dos copias. No puntúa.
 */
export default function CualEraEjercicio(props) {
  return props.paso.objetivo.tipo === 'tuyo' ? <Tuyo {...props} /> : <DeOido {...props} />
}

/** Oír el hook y lo que se atraviesa; luego, cada opción. */
function useMemoria(tres, es, otra) {
  const [fase, setFase] = useState('oye') // 'oye' | 'elige'
  const [cual, setCual] = useState(null) // la opción que suena
  const barras = [useRef(null), useRef(null)]
  const frase = useRef(null)
  const cuentan = useRef(false)
  const pinta = (x) => {
    const parte = (a, n) => `${100 * Math.max(0, Math.min(1, (x - a) / n))}%`
    if (barras[0].current) barras[0].current.style.width = parte(0, 2)
    if (barras[1].current) barras[1].current.style.width = parte(2, otra.compases.length)
  }
  const suena = useMotivo(
    frase.current ?? sueltos(tres[es]),
    (_, __, x) => cuentan.current && pinta(x),
    () => cuentan.current && setFase('elige'),
  )
  useEffect(() => {
    if (suena.sonando) return
    setCual(null)
    if (fase === 'oye') pinta(0)
  }, [suena.sonando])
  const tocar = (f, mide) => {
    cuentan.current = mide
    frase.current = f
    suena.tocar(0, f.compases.length, f)
  }
  return {
    fase,
    cual,
    barras,
    sonando: suena.sonando,
    parar: suena.parar,
    oir: () => {
      if (suena.sonando) return suena.parar()
      const f = sueltos(tres[es])
      tocar({ ...f, compases: [...f.compases, ...otra.compases], acordes: [...f.acordes, ...otra.acordes] }, true)
    },
    probar: (i) => {
      const callar = cual === i
      suena.parar()
      if (callar) return
      tocar(sueltos(tres[i]), false)
      setCual(i)
    },
    empezar: () => {
      suena.parar()
      setFase('oye')
    },
  }
}

const Fases = ({ m }) => (
  <div className="grid grid-cols-3 gap-2" data-fase={m.fase}>
    {['El hook', 'Otra cosa', '¿Cuál era?'].map((nombre, i) => (
      <div key={nombre} className="flex flex-col gap-1.5 text-center text-sm font-semibold text-zinc-600">
        <span className="h-2 overflow-hidden rounded-full bg-zinc-200">
          <span ref={m.barras[i]} className="block h-full rounded-full bg-melodia-relleno" style={{ width: m.fase === 'elige' ? '100%' : 0 }} />
        </span>
        {nombre}
      </div>
    ))}
  </div>
)

/** Las tres opciones. `ver`: con su dibujo, y en oro lo que cambió. */
function Tres({ tres, es, m, elegida, tachada, onElegir, ver, estado }) {
  const abiertas = m.fase === 'elige'
  return (
    <div className="flex flex-col gap-2" role="group" aria-label="Los tres">
      {tres.map((notas, i) => {
        const [buena, fuera] = [ver && i === es, !ver && tachada === i]
        return (
          <Pulsable
            key={i}
            data-era={i}
            data-buena={buena || undefined}
            disabled={!abiertas}
            aria-pressed={!ver && elegida === i}
            aria-label={`${LETRAS[i]}${buena ? ', era este' : fuera ? ', este no era' : ''}. Oír`}
            onClick={() => {
              m.probar(i)
              if (!ver && !fuera) onElegir(i)
            }}
            className={`flex min-h-16 items-center gap-3 rounded-2xl border-2 bg-white px-4 py-1.5 text-left transition-colors duration-150 disabled:opacity-50 ${
              buena ? (estado === 'rojo' ? 'border-mal' : 'border-bien') : fuera ? 'border-fijate bg-fijate-suave' : !ver && elegida === i ? 'border-zinc-900' : 'border-zinc-200'
            } ${m.cual === i ? 'ring-4 ring-sky-300 dark:ring-sky-500' : ''}`}
          >
            <span className={`w-5 shrink-0 font-dato text-xl font-medium ${fuera ? 'line-through' : ''}`}>{LETRAS[i]}</span>
            {ver ? <HookChico notas={notas} original={tres[es]} alto={44} /> : <IconoPlay sonando={m.cual === i} />}
            {fuera && <Bombilla className="ml-auto size-5 text-fijate-tinta" />}
            {buena && (estado === 'rojo' ? <Repaso className="size-5 shrink-0 text-mal-tinta" /> : <Check className="size-5 shrink-0 text-bien-tinta" />)}
          </Pulsable>
        )
      })}
    </div>
  )
}

function DeOido({ paso, ...visor }) {
  const { rondas, otra } = paso.objetivo
  const [i0, setI0] = useState(0)
  const [{ tres, es }, setTres] = useState(() => barajar(rondas[0].tres))
  const [elegida, setElegida] = useState(null)
  const [tachada, setTachada] = useState(null)
  const m = useMemoria(tres, es, rondas[i0].otra ?? otra)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: elegida !== null,
    ayuda: m.fase === 'oye' ? 'Óyelo una vez' : 'Oye los tres y elige',
    falla: () => {
      if (elegida === es) return null
      setTachada(elegida)
      setElegida(null)
      return 'otro'
    },
    aviso: (_, x) => ['Ese no era.', x.pista],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Era este:', x.explicacion],
    resolver: () => {},
    pasar: (x) => {
      m.empezar()
      setI0((i) => i + 1)
      setTres(barajar(x.tres))
      setElegida(null)
      setTachada(null)
    },
  })
  return (
    <div className="flex flex-col gap-3" data-cual-era={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <Fases m={m} />
      {m.fase === 'oye' && <BotonBucle sonando={m.sonando} onClick={m.oir} />}
      <Tres
        {...{ tres, es, m, elegida, tachada }}
        ver={Boolean(resultado)}
        estado={resultado}
        onElegir={(i) => {
          setElegida(i)
          limpiar()
        }}
      />
    </div>
  )
}

function Tuyo({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [{ tres, es }] = useState(() => {
    const suyo = leerMotivo()?.idea
    const mio = vivas(leerHook() ?? { notas: suyo ? deMotivo(suyo) : HOOK })
    return barajar([mio, otroRitmo(mio), otrasNotas(mio)])
  })
  const [elegida, setElegida] = useState(null)
  const [ver, setVer] = useState(false)
  const m = useMemoria(tres, es, objetivo.otra)
  const bien = elegida === es
  useEffect(() => {
    const [titulo, texto] = bien ? objetivo.bien : objetivo.casi
    setAccion({
      label: ver ? 'Continuar' : 'Comprobar',
      avanza: ver,
      disabled: elegida === null,
      ayuda: elegida !== null ? null : m.fase === 'oye' ? 'Óyelo una vez' : 'Oye los tres y elige',
      feedback: ver ? { tipo: bien ? 'bien' : 'mal', titulo, texto } : null,
      onClick: ver ? siguiente : () => setVer(true),
    })
  }, [ver, elegida, bien, m.fase, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-cual-era={ver ? (bien ? 'bien' : 'casi') : 'jugando'}>
      <Instruccion texto={objetivo.idea} />
      <Fases m={m} />
      {m.fase === 'oye' && <BotonBucle sonando={m.sonando} onClick={m.oir} />}
      <Tres {...{ tres, es, m, elegida, ver }} tachada={null} onElegir={setElegida} />
    </div>
  )
}
