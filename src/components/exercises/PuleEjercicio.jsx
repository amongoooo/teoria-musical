import { useEffect, useId, useState } from 'react'
import { guardarHook, leerHook, leerMotivo } from '../../progress/melodia.js'
import { HOOK, MAXIMA, MAX_LETRA, MINIMA, MINIMAS, SENAS, deMotivo, fallaHook, fuertesCortas, silabasDe, vivas } from '../../theory/hook.js'
import { Check } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import DosCompases, { useHook } from '../Hook.jsx'
import CasillasZona from './CasillasZona.jsx'
import { Instruccion, Segmentado } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'
import { useJuicio } from './useJuicio.js'
import { useListo, useOidas } from './useZonas.js'

/** Cuánto hay que oír cada versión (ms): casi un compás. */
const OIR = 2000

/**
 * Paso `pule` (R11 «Púlelo», M3.5): los dos compases de un hook, girando. Tocar una nota la calla o la regresa; arrastrarla la mueve.
 *  - objetivo { tipo: 'explorar', instruccion, desde, tituloBien, mensaje }: acaba al oírlo lleno, a medias y casi vacío. No puntúa.
 *  - { tipo: 'arreglar', rondas: [{ idea, pide, desde, sol: { notas?, callan? }, bien, explicacion }] }: PUNTÚA (`fallaHook`).
 *      pide: 'original' (de oído, con `sobran`) | 'aire' (con `maximo`) | 'salto' (se mueve, no se calla)
 *  - { tipo: 'libre', instruccion, tituloBien, mensaje }: el tuyo, desde tu motivo (progress/melodia.js) · { tipo: 'letra', … }: sus palabras. No puntúan.
 */
export default function PuleEjercicio(props) {
  const Modo = { explorar: Explorar, arreglar: Arreglar, libre: Libre, letra: Letra }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

const alterna = (l, i) => (l.includes(i) ? l.filter((x) => x !== i) : [...l, i])

/** Callar y mover, con lo que suena: tocar algo lo pone a girar. */
function useCambios(x, setX, suena, alCambiar) {
  const [elegida, setElegida] = useState(null)
  const pon = (nuevo) => {
    setX(nuevo)
    alCambiar?.()
    suena.empezar()
  }
  const mover = (i, e) => e >= MINIMA && e <= MAXIMA && pon({ callan: x.callan.filter((k) => k !== i), notas: x.notas.map((z, k) => (k === i ? [z[0], z[1], e] : z)) })
  return {
    elegida,
    setElegida,
    mover,
    callar: (i) => pon({ ...x, callan: alterna(x.callan, i) }),
    puede: (n) => elegida !== null && x.notas[elegida][2] + n >= MINIMA && x.notas[elegida][2] + n <= MAXIMA,
    paso: (n) => mover(elegida, x.notas[elegida][2] + n),
  }
}

const Mandos = ({ suena, m, children }) => (
  <div className="flex items-center gap-2">
    <BotonBucle sonando={suena.sonando} onClick={suena.alternar} />
    {children}
    {m && (
      <div className="ml-auto flex gap-2">
        {[['Subir', 1], ['Bajar', -1]].map(([nombre, n]) => (
          <Pulsable key={n} disabled={!m.puede(n)} onClick={() => m.paso(n)} className="min-h-12 rounded-2xl border border-zinc-200 bg-white px-3 text-base font-semibold text-zinc-800 disabled:opacity-40">
            {nombre}
          </Pulsable>
        ))}
      </div>
    )}
  </div>
)

const VERSIONES = [
  ['Lleno', (n, total) => n === total],
  ['A la mitad', (n, total) => n > 3 && n <= total / 2 + 1],
  ['Casi vacío', (n) => n > 0 && n <= 3],
]

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [x, setX] = useState({ notas: objetivo.desde, callan: [] })
  const [oidas, contar] = useOidas(VERSIONES.length, OIR)
  const n = vivas(x).length
  const suena = useHook(x, (dt) => contar(dt, (i) => VERSIONES[i][1](n, x.notas.length)))
  const m = useCambios(x, setX, suena)
  const listo = useListo({ oidas, total: VERSIONES.length, primero: 'Óyelo y luego quítale', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-pule-paso={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <Mandos suena={suena} />
      <DosCompases {...x} onCallar={m.callar} lineas={suena.lineas} />
      <CasillasZona zonas={VERSIONES.map(([nombre]) => ({ nombre }))} oidas={oidas} />
    </div>
  )
}

const AVISOS = {
  dos: () => ['Todavía no es igual.', 'Compara **los dos compases** con el original.'],
  compas0: () => ['El segundo compás ya está.', 'Compara **el primero** con el original.'],
  compas1: () => ['El primer compás ya está.', 'Compara **el segundo** con el original.'],
  notas: (n, { maximo }) => [`Todavía son ${n}.`, `Quítale hasta dejar **${maximo} o menos**.`],
  vacio: () => ['Te pasaste un poco.', 'Un compás quedó **casi vacío**. Regrésale una nota.'],
  aire: () => ['Falta un silencio de verdad.', 'Calla **dos notas seguidas**.'],
  cae: () => ['Respira, pero termina en el aire.', 'Haz que la última que suene sea **un Sol**.'],
  varias: (n) => [`Moviste ${n}.`, 'Con **una sola** basta. Regresa las demás.'],
  paso: () => ['Todavía es un pasito.', 'Llévala **más lejos** de sus vecinas.'],
  pierde: () => ['Esa era la que descansaba.', 'Regrésala a **Sol** y mueve otra.'],
}

function Arreglar({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const [i0, setI0] = useState(0)
  const [x, setX] = useState({ notas: rondas[0].desde, callan: [] })
  const [original, setOriginal] = useState(true)
  const [cambio, setCambio] = useState(false)
  const [oro, setOro] = useState([])
  const [corregidos, setCorregidos] = useState([])
  const { pide, sobran, desde } = rondas[i0]
  const deOido = pide === 'original'
  const suena = useHook(deOido && original ? { notas: desde, callan: sobran } : x)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: cambio,
    ayuda: { original: 'Oye el original y quita lo que sobra', aire: 'Toca una nota para callarla', salto: 'Arrastra una nota' }[pide],
    falla: (y) => {
      const f = fallaHook(y, x)
      setOro(f?.en ?? [])
      return f
    },
    aviso: ({ que, n }, y) => [...AVISOS[que](n, y), true],
    respuesta: (res, y) => [res === 'bien' ? y.bien : deOido ? 'Era así:' : 'Una salida: óyela.', y.explicacion, true],
    resolver: ({ desde, sol }) => {
      const { notas = desde, callan = [] } = sol
      setCorregidos(notas.flatMap((z, i) => (z[2] !== x.notas[i][2] || callan.includes(i) !== x.callan.includes(i) ? [i] : [])))
      setOro([])
      setX({ notas, callan })
      setOriginal(false)
    },
    pasar: ({ desde }) => {
      suena.parar()
      setI0((i) => i + 1)
      setX({ notas: desde, callan: [] })
      setOriginal(true)
      setCambio(false)
      setOro([])
      setCorregidos([])
      m.setElegida(null)
    },
  })
  const m = useCambios(x, setX, suena, () => {
    setOriginal(false)
    setCambio(true)
    setOro([])
    limpiar()
  })
  const mueve = ronda.pide === 'salto'
  return (
    <div className="flex flex-col gap-3" data-pule-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <Mandos suena={suena} m={mueve && !resultado ? m : null}>
        {deOido && (
          <div className="min-w-0 flex-1">
            <Segmentado
              nombre="Qué suena"
              opciones={[
                [true, 'Original', 'original'],
                [false, 'El tuyo', 'tuyo'],
              ]}
              elegido={original}
              onElegir={(v) => {
                setOriginal(v)
                suena.empezar()
              }}
            />
          </div>
        )}
      </Mandos>
      <DosCompases {...x} onCallar={mueve ? undefined : m.callar} onMover={mueve ? m.mover : undefined} elegida={m.elegida} onElegir={m.setElegida} oro={oro} estado={resultado} corregidos={corregidos} lineas={suena.lineas} />
    </div>
  )
}

/** Tu hook: el guardado, tu motivo de la M3.3 dicho dos veces, o el de la lección. */
const elTuyo = () => {
  const suyo = leerMotivo()?.idea
  return leerHook() ?? { notas: suyo ? deMotivo(suyo) : HOOK, callan: [], letra: '' }
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [previo] = useState(leerHook)
  const [x, setX] = useState(elTuyo)
  const [tuyo, setTuyo] = useState(Boolean(previo))
  const suena = useHook(x)
  const m = useCambios({ notas: x.notas, callan: x.callan }, (y) => setX((antes) => ({ ...antes, ...y })), suena, () => setTuyo(true))
  const n = vivas(x)
  const sirve = tuyo && n.length >= MINIMAS
  useEffect(() => {
    if (sirve) guardarHook(x)
  }, [sirve, x])
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !sirve,
      ayuda: sirve ? null : tuyo ? 'Déjale tres notas por lo menos' : 'Quítale o muévele algo',
      feedback: sirve ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [sirve, tuyo, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-2" data-pule-paso={sirve ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <Mandos suena={suena} m={m} />
      <DosCompases {...x} onCallar={m.callar} onMover={m.mover} elegida={m.elegida} onElegir={m.setElegida} lineas={suena.lineas} alto="h-24" />
      <ul className="grid grid-cols-[1fr_1fr_1.2fr_1.35fr] gap-1.5" aria-label="Las cuatro señas">
        {SENAS.map(([nombre, hay]) => (
          <li
            key={nombre}
            data-sena={nombre}
            data-si={hay(n) || undefined}
            className={`flex min-h-9 items-center justify-center gap-0.5 rounded-xl border-2 text-sm font-semibold transition-colors duration-200 ${hay(n) ? 'border-bien bg-bien-suave text-bien-tinta' : 'border-zinc-200 text-zinc-600'}`}
          >
            {hay(n) && <Check className="size-3.5 shrink-0" />}
            {nombre}
          </li>
        ))}
      </ul>
    </div>
  )
}

const cuantas = (n) => (n === 1 ? 'una sílaba' : `${n} sílabas`)

function Letra({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const id = useId()
  const [x, setX] = useState(elTuyo)
  const suena = useHook(x)
  const n = vivas(x)
  const silabas = silabasDe(x.letra)
  const falta = n.length - silabas.length
  const oro = fuertesCortas(n, silabas).map((i) => x.notas.indexOf(n[i]))
  const listo = silabas.length > 1
  const dice = !listo ? null : falta > 0 ? `Faltan ${cuantas(falta)}` : falta < 0 ? `Sobran ${cuantas(-falta)}` : oro.length ? 'En oro, la fuerte quedó en una nota corta' : 'Cada sílaba tiene su nota'
  useEffect(() => {
    if (x.letra) guardarHook(x)
  }, [x])
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : `Escribe algo de unas ${n.length} sílabas`,
      feedback: listo && !falta && !oro.length ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: objetivo.mensaje, plegable: true } : null,
      onClick: siguiente,
    })
  }, [listo, falta, oro.length, n.length, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-pule-paso={listo ? 'listo' : 'jugando'}>
      <Instruccion texto={objetivo.instruccion} />
      <label htmlFor={id} className="sr-only">
        Las palabras de tu hook
      </label>
        <input
          id={id}
          value={x.letra}
          maxLength={MAX_LETRA}
          placeholder="Tu frase"
          autoComplete="off"
          enterKeyHint="done"
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          onChange={(e) => setX({ ...x, letra: e.target.value })}
          className="min-h-12 w-full rounded-2xl border border-zinc-200 bg-white px-4 text-lg text-zinc-900 placeholder:text-zinc-500"
        />
      <Mandos suena={suena}>
        <p className={`min-w-0 flex-1 text-sm font-semibold ${oro.length && !falta ? 'text-fijate-tinta' : 'text-zinc-600'}`} aria-live="polite" data-cuenta-letra>
          {dice}
        </p>
      </Mandos>
      <DosCompases {...x} silabas={silabas} oro={oro} lineas={suena.lineas} alto="h-24" />
    </div>
  )
}
