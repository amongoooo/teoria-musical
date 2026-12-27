import { useDeferredValue, useEffect, useState } from 'react'
import { AVISO_MURO, EMPUJE_MAX, deMas, dibujoMuro, fallaMuro, medidas, mueve, oye, preparar } from '../../theory/master.js'
import OndaMuro, { MedidorLufs, numero } from '../Muro.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import { useBocinas } from './BocinasEjercicio.jsx'
import CasillasZona from './CasillasZona.jsx'
import { Controles } from './EscenarioEjercicio.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { useJuicio } from './useJuicio.js'
import { usePreparar } from './usePreparar.js'
import { useListo, useOidas } from './useZonas.js'

/** Cuánto hay que oírlo (ms). */
const OIR = 900
const MEZCLA_MASTER = [
  [false, 'Mezcla', 'mezcla'],
  [true, 'Máster', 'master'],
]
const AQUI_ALLA = [
  [false, 'Tu FL', 'aqui'],
  [true, 'Plataforma', 'alla'],
]
const CONTROL = {
  empuje: { nombre: 'Empuje', min: 0, max: EMPUJE_MAX },
  caja: { nombre: 'Caja', min: -14, max: 0 },
}

/** El bucle de un máster (`x` de theory/master.js): `alOir(ms)` mientras suena; `donde()` = la vuelta que va. */
export function useMaster(x, alOir) {
  const { bufer } = oye(x)
  const b = useBocinas(bufer, undefined, alOir)
  const dura = (x.cancion ? 4 : 2) * COMPAS
  return { ...b, donde: b.sonando ? () => (b.segundo.current === null || b.segundo.current < 0 ? null : (b.segundo.current / dura) % 1) : undefined }
}
/** Un compás de la mezcla (s): 92 BPM. */
const COMPAS = 240 / 92

/**
 * Paso `muro` (S56 «El muro», P4.7): la mezcla se empuja contra el techo; en oro, lo que se aplasta, y abajo sus LUFS (theory/master.js).
 *  - objetivo { tipo: 'explorar', instruccion, zonas: [{ nombre, baja: [de, a] }], tituloBien, mensaje }: hasta oír cada zona. No puntúa.
 *  - { tipo: 'zona', rondas: [{ idea, x: { caja, desde }, empuje, controles: ['empuje', 'caja'], sol: { empuje, caja }, bien, explicacion }] }: hasta la
 *    zona sin aplastar de más (`fallaMuro`). PUNTÚA; vale todo lo que quepa en ella.
 *  - { tipo: 'libre', instruccion, tituloBien }: una canción completa, y en la plataforma. Sale lo que ganó y lo que dio a cambio. No puntúa.
 */
export default function MuroEjercicio(props) {
  const Modo = { explorar: Explorar, zona: HastaLaZona, libre: Libre }[props.paso.objetivo.tipo]
  return <Modo {...props} />
}

/** El dibujo y su medidor. Mientras el dedo se mueve, el dibujo lo alcanza cuando puede. */
function Vista({ x, master, zona, marca, donde }) {
  const y = useDeferredValue(JSON.stringify(master ? x : { ...x, empuje: undefined }))
  const visto = JSON.parse(y)
  const m = medidas(visto)
  const { sale, pide } = dibujoMuro(visto)
  return (
    <div className="flex flex-col gap-2">
      <OndaMuro sale={sale} pide={pide} donde={donde} nombre={master ? `Tu máster: el muro aplasta ${numero(m.baja)} decibeles en lo más duro` : 'Tu mezcla, sin muro'} />
      <MedidorLufs valor={m.lufs} zona={zona} marca={marca} />
    </div>
  )
}

export function Mueve({ id, valor, onCambio, disabled }) {
  const { nombre, min, max } = CONTROL[id]
  const texto = `${valor > 0 ? '+' : valor < 0 ? '−' : ''}${Math.abs(valor)} dB`
  return (
    <label className="flex min-h-11 items-center gap-3 text-base font-semibold text-zinc-700">
      <span className="w-17 shrink-0">{nombre}</span>
      <input
        type="range"
        min={min}
        max={max}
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

/** Cuánto aplasta el muro en lo más duro (en rojo si ya es de más) y, al lado, «Al parejo». */
function Aplastado({ x, children }) {
  return <CuantoAplasta baja={medidas(JSON.parse(useDeferredValue(JSON.stringify(x)))).baja}>{children}</CuantoAplasta>
}
export function CuantoAplasta({ baja, children }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-2">
      <p className="flex flex-wrap gap-x-2 text-base text-zinc-600">
        Aplastado
        <span className={`font-dato font-medium tabular-nums ${deMas(baja) ? 'text-mal-tinta' : 'text-zinc-900'}`} data-aplastado={baja.toFixed(1)}>
          {numero(baja)} dB
        </span>
      </p>
      {children}
    </div>
  )
}

/** Mezcla y máster al mismo volumen: solo así se oye lo que se perdió. */
function AlParejo({ si, onCambio }) {
  return (
    <Pulsable
      data-al-parejo
      aria-pressed={si}
      onClick={() => onCambio(!si)}
      className={`min-h-11 shrink-0 rounded-full px-4 text-base font-semibold transition-colors duration-200 ${si ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-700'}`}
    >
      Al parejo
    </Pulsable>
  )
}
/** Lo que se oye: la mezcla o el máster; al parejo, el máster baja hasta la mezcla. */
const aOir = (x, master, parejo) => {
  const mezcla = { ...x, empuje: undefined }
  return master ? (parejo ? { ...x, a: medidas(mezcla).lufs } : x) : mezcla
}

function Explorar({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const { zonas } = objetivo
  const [empuje, setEmpuje] = useState(0)
  const [master, setMaster] = useState(true)
  const [parejo, setParejo] = useState(false)
  const [oidas, oir] = useOidas(zonas.length, OIR)
  usePreparar(preparar([{}]))
  const x = { caja: 0, empuje }
  const { sonando, alternar, empezar, donde } = useMaster(aOir(x, master, parejo), (dt) => {
    const { baja } = medidas(x)
    if (master) oir(dt, (i) => baja >= zonas[i].baja[0] && baja <= zonas[i].baja[1])
  })
  const listo = useListo({ oidas, total: zonas.length, primero: 'Escucha y empuja', objetivo, setAccion, siguiente })
  return (
    <div className="flex flex-col gap-3" data-muro-paso={listo ? 'listo' : 'explorar'}>
      <Instruccion texto={objetivo.instruccion} />
      <CasillasZona zonas={zonas} oidas={oidas} />
      <Vista x={x} master={master} zona={null} donde={donde} />
      <Botones {...{ sonando, alternar, empezar, master, setMaster }} />
      <Mueve
        id="empuje"
        valor={empuje}
        onCambio={(v) => {
          setEmpuje(v)
          setMaster(true)
          empezar()
        }}
      />
      <Aplastado x={x}>
        <AlParejo
          si={parejo}
          onCambio={(si) => {
            setParejo(si)
            empezar()
          }}
        />
      </Aplastado>
    </div>
  )
}
function Botones({ sonando, alternar, empezar, master, setMaster }) {
  return (
    <Controles
      sonando={sonando}
      alternar={alternar}
      opciones={MEZCLA_MASTER}
      elegido={master}
      onElegir={(si) => {
        setMaster(si)
        empezar()
      }}
    />
  )
}

function HastaLaZona({ paso, ...visor }) {
  const { rondas } = paso.objetivo
  const inicio = (y) => ({ empuje: y.empuje, caja: 0 })
  const [v, setV] = useState(inicio(rondas[0]))
  const [master, setMaster] = useState(true)
  const [parejo, setParejo] = useState(false)
  const [movido, setMovido] = useState(false)
  const [oidas, oir, reinicia] = useOidas(1, OIR)
  usePreparar(preparar(rondas.map((y) => y.x)))
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: movido && oidas.length === 1,
    ayuda: movido ? 'Oye tu máster' : 'Mueve el empuje',
    falla: () => {
      setMaster(true)
      return fallaMuro(x)
    },
    aviso: (f) => ['Todavía no.', AVISO_MURO[f]],
    respuesta: (res, y) => [res === 'bien' ? y.bien : 'Así queda.', y.explicacion],
    resolver: (y) => setV(y.sol),
    pasar: (y) => {
      setV(inicio(y))
      setMaster(true)
      setParejo(false)
      setMovido(false)
      reinicia()
    },
  })
  const x = { ...ronda.x, caja: ronda.x.caja + v.caja, empuje: v.empuje }
  const { sonando, alternar, empezar, donde } = useMaster(aOir(x, master, parejo), (dt) => oir(dt, () => master))
  return (
    <div className="flex flex-col gap-3" data-muro-paso={resultado ?? (aviso ? 'aviso' : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={ronda.idea} />
      <Vista x={x} master={master} marca={resultado ? (resultado === 'bien' ? 'bien' : 'mal') : null} donde={donde} />
      <Botones {...{ sonando, alternar, empezar, master, setMaster }} />
      <div className="flex flex-col">
        {ronda.controles.map((id) => (
          <Mueve
            key={id}
            id={id}
            valor={v[id]}
            disabled={Boolean(resultado)}
            onCambio={(n) => {
              setV((y) => ({ ...y, [id]: n }))
              setMaster(true)
              setMovido(true)
              limpiar()
              empezar()
            }}
          />
        ))}
        <Aplastado x={x}>
          <AlParejo
            si={parejo}
            onCambio={(si) => {
              setParejo(si)
              empezar()
            }}
          />
        </Aplastado>
      </div>
    </div>
  )
}

function Libre({ paso, setAccion, siguiente }) {
  const { objetivo } = paso
  const [empuje, setEmpuje] = useState(0)
  const [alla, setAlla] = useState(false)
  const [oidas, oir] = useOidas(2, OIR)
  usePreparar(preparar([{ cancion: true }]))
  const x = { cancion: true, empuje }
  const { sonando, alternar, empezar, donde } = useMaster(alla ? { ...x, alla } : x, (dt) => empuje > 0 && oir(dt, (i) => i === Number(alla)))
  const listo = oidas.length === 2
  const m = medidas(JSON.parse(useDeferredValue(JSON.stringify(x))))
  const [gana, queda, baja] = [m.lufs - medidas({ cancion: true, empuje: 0 }).lufs, m.lufs + mueve(m), m.baja]
  const mensaje = `En tu programa ganaste **${numero(gana)} LUFS** y aplastaste **${numero(baja)} dB** en lo más duro. En la plataforma suena a **${numero(queda)}**.`
  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : empuje ? 'Óyelo aquí y en la plataforma' : 'Empuja lo que quieras',
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien, texto: mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, empuje, mensaje, objetivo, setAccion, siguiente])
  return (
    <div className="flex flex-col gap-3" data-muro-paso="libre">
      <Instruccion texto={objetivo.instruccion} />
      <Vista x={x} master zona={null} donde={donde} />
      <Controles
        sonando={sonando}
        alternar={alternar}
        opciones={AQUI_ALLA}
        elegido={alla}
        onElegir={(si) => {
          setAlla(si)
          empezar()
        }}
      />
      <Mueve
        id="empuje"
        valor={empuje}
        onCambio={(v) => {
          setEmpuje(v)
          empezar()
        }}
      />
      <Aplastado x={x} />
    </div>
  )
}
