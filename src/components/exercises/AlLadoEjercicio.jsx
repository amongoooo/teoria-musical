import { useState } from 'react'
import { REF, REFERENCIAS, ZONAS, barrasDe, fallaBalance, fallaVolumen, preparar, suena } from '../../theory/referencias.js'
import Siluetas from '../Siluetas.jsx'
import { useBocinas } from './BocinasEjercicio.jsx'
import { Controles } from './EscenarioEjercicio.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { useJuicio } from './useJuicio.js'
import { usePreparar } from './usePreparar.js'
import { useListo, useOidas } from './useZonas.js'

/** Cuánto hay que oír cada una (ms). */
export const OIR = 800
export const TUYA_REF = [
  ['tuya', 'Tuya', 'tuya'],
  ['ref', 'Referencia', 'ref'],
]
const FADERS = [
  ['grave', 'Bombo y 808'],
  ['acordes', 'Acordes'],
  ['melodia', 'Melodía'],
  ['hats', 'Hats'],
]
const RANGO = 14

/** El bucle de una mezcla (`x` de theory/referencias.js): `alOir(ms)` mientras suena; al cambiarla, no pierde el lugar. */
export const useMezclada = (x, alOir) => useBocinas(suena(x).bufer, undefined, alOir)

/**
 * Paso `alLado` (S54 «Al lado de la referencia», P4.6): dos canciones que suenan a la vez y un botón para cambiar entre ellas.
 *  - objetivo { tipo: 'volumen', rondas: [{ idea, desde (dB de más), bien, explicacion }] }: que ninguna gane por volumen. PUNTÚA.
 *  - { tipo: 'balance', rondas: [{ idea, desde: { papel: dB }, bien, explicacion }] }: con los faders, hasta que sean de la misma familia
 *    (`fallaBalance`). PUNTÚA. La silueta de la referencia sale solo al fallar.
 *  - { tipo: 'rango', instruccion, tituloBien, mensaje }: tres referencias; donde coinciden y donde no. No puntúa.
 */
export default function AlLadoEjercicio(props) {
  return props.paso.objetivo.tipo === 'rango' ? <Rango {...props} /> : <Igualar {...props} />
}

function Igualar({ paso, ...visor }) {
  const { tipo, rondas } = paso.objetivo
  const deVolumen = tipo === 'volumen'
  const [mueve, setMueve] = useState({})
  const [quien, setQuien] = useState('tuya')
  const [oidas, oir, reinicia] = useOidas(2, OIR)
  usePreparar(preparar())
  const [falla, setFalla] = useState(null)
  const lasDos = oidas.length === 2
  const movido = Object.keys(mueve).length > 0
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: lasDos && movido,
    ayuda: !lasDos ? 'Oye las dos' : deVolumen ? 'Mueve la referencia' : 'Mueve un fader',
    falla: () => {
      if (deVolumen) return fallaVolumen(ronda.desde + (mueve.ref ?? 0))
      const f = fallaBalance(tuya, ref)
      setFalla(f)
      setQuien('tuya')
      return f
    },
    aviso: (f) =>
      deVolumen
        ? ['Todavía no.', f === 'sobra' ? 'La referencia **sigue ganando**.' : 'Ahora gana **la tuya**: te pasaste.']
        : ['Todavía no.', `**${ZONAS[f.z].nombre}**: te ${f.sobra ? 'sobra' : 'falta'}. La línea de oro es la referencia.`],
    respuesta: (res, x) => [res === 'bien' ? x.bien : 'Así queda.', x.explicacion],
    resolver: (x) => setMueve(deVolumen ? { ref: -x.desde } : Object.fromEntries(Object.entries(x.desde).map(([id, v]) => [id, -v]))),
    pasar: () => {
      setMueve({})
      setQuien('tuya')
      setFalla(null)
      reinicia()
    },
  })
  const off = deVolumen ? {} : Object.fromEntries(FADERS.map(([id]) => [id, (ronda.desde[id] ?? 0) + (mueve[id] ?? 0)]))
  const x = { tuya: { cancion: 'tuya', off }, ref: { ...REF, vol: deVolumen ? ronda.desde + (mueve.ref ?? 0) : 0 } }
  const [tuya, ref] = [barrasDe(x.tuya), barrasDe(x.ref)]
  const { sonando, alternar, empezar } = useMezclada(x[quien], (dt) => oir(dt, (i) => TUYA_REF[i][0] === quien))
  const marca = resultado ? (resultado === 'bien' ? 'bien' : 'mal') : aviso ? 'oro' : null
  const zona = deVolumen ? null : resultado ? fallaBalance(barrasDe({ off: ronda.desde }), ref).z : falla?.z
  return (
    <div className="flex flex-col gap-4" data-al-lado={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      {rondas.length > 1 && <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />}
      <Instruccion texto={ronda.idea} />
      <Siluetas barras={quien === 'tuya' ? tuya : ref} quien={quien} otra={marca ? (quien === 'tuya' ? ref : tuya) : null} zona={zona} marca={marca} />
      <Controles
        sonando={sonando}
        alternar={alternar}
        opciones={TUYA_REF}
        elegido={quien}
        onElegir={(q) => {
          setQuien(q)
          empezar()
        }}
      />
      <div className="flex flex-col">
        {(deVolumen ? [['ref', 'Referencia']] : FADERS).map(([id, nombre]) => (
          <Relativo
            key={id}
            id={id}
            nombre={nombre}
            valor={mueve[id] ?? 0}
            disabled={Boolean(resultado)}
            onCambio={(v) => {
              setMueve((m) => ({ ...m, [id]: v }))
              setQuien(deVolumen ? 'ref' : 'tuya')
              limpiar()
              empezar()
            }}
          />
        ))}
      </div>
    </div>
  )
}

/** Un fader que siempre empieza en medio: su lugar no dice la respuesta. */
function Relativo({ id, nombre, valor, onCambio, disabled }) {
  const texto = `${valor > 0 ? '+' : valor < 0 ? '−' : ''}${Math.abs(valor)} dB`
  return (
    <label className="flex min-h-11 items-center gap-3 text-base font-semibold text-zinc-700">
      <span className="w-26 shrink-0">{nombre}</span>
      <input
        type="range"
        min={-RANGO}
        max={RANGO}
        step="1"
        value={valor}
        disabled={disabled}
        onChange={(e) => onCambio(Number(e.target.value))}
        aria-label={nombre}
        aria-valuetext={texto}
        data-fader={id}
        className="h-11 min-w-0 flex-1"
        style={{ accentColor: 'var(--color-produccion)' }}
      />
      <span className="w-15 shrink-0 text-right font-dato font-medium tabular-nums">{texto}</span>
    </label>
  )
}

const TRES = Object.keys(REFERENCIAS)
const CUATRO = [
  ['tuya', 'Tuya', 'tuya'],
  ['una', '1', 'una'],
  ['dos', '2', 'dos'],
  ['tres', '3', 'tres'],
]
function Rango({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [quien, setQuien] = useState('tuya')
  const [oidas, oir] = useOidas(3, OIR)
  usePreparar(preparar(['tuya', 'otra', 'tercera']))
  const listo = useListo({ oidas, total: 3, primero: 'Oye las tres referencias', objetivo, setAccion, siguiente })
  const x = quien === 'tuya' ? {} : REFERENCIAS[quien]
  const { sonando, alternar, empezar } = useMezclada(x, (dt) => oir(dt, (i) => TRES[i] === quien))
  return (
    <div className="flex flex-col gap-4" data-al-lado={listo ? 'listo' : 'rango'}>
      <Instruccion texto={objetivo.instruccion} />
      <Siluetas barras={barrasDe(x)} quien={quien === 'tuya' ? 'tuya' : 'ref'} franja={quien === 'tuya' ? oidas.map((i) => barrasDe(REFERENCIAS[TRES[i]])) : null} />
      <Controles
        sonando={sonando}
        alternar={alternar}
        opciones={CUATRO}
        columnas="2fr 1fr 1fr 1fr"
        elegido={quien}
        onElegir={(q) => {
          setQuien(q)
          empezar()
        }}
      />
    </div>
  )
}
