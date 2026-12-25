import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { pararProgramado } from '../audio/engine.js'
import { tocarPedazo } from '../audio/pedazos.js'
import HojaAfinar from '../components/HojaAfinar.jsx'
import HojaGuardar from '../components/HojaGuardar.jsx'
import OndaSample from '../components/OndaSample.jsx'
import { PadsPedazos, PasosPedazos } from '../components/Pedazos.jsx'
import TraerAudio from '../components/TraerAudio.jsx'
import { Sensibilidad } from '../components/exercises/CortesEjercicio.jsx'
import { BotonRevolver } from '../components/exercises/PedazosEjercicio.jsx'
import { Segmentado } from '../components/exercises/PuntoFiltro.jsx'
import { BotonBucle } from '../components/exercises/SubidaEjercicio.jsx'
import { useBufer } from '../components/exercises/useBufer.js'
import { guardarAudio, leerAudio, limpiarAudios } from '../progress/audios.js'
import { guardarCortadora, leerCortadora } from '../progress/cortadora.js'
import { useOpciones } from '../progress/opciones.js'
import { useProgreso } from '../progress/progreso.js'
import { conSigno } from '../theory/afinar.js'
import { BPM, DE_LA_APP, MAX_CORTES, corteDe, cortar, cuantosHay, dondeVa, esDeLaApp, moverCorte, muestrasPad, pedazoDe, ponerCorte, quitarCorte, suenaCorte } from '../theory/cortadora.js'
import { duraDisco, pedazoEn, ponerDisco, revolver } from '../theory/samples.js'
import { SR } from '../theory/cortes.js'
import { claro, tinta } from '../ui/color.js'
import { Corchea, Mas, Pads } from '../ui/Iconos.jsx'
import { itemLista, lista } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { BotonInicio } from '../ui/Volver.jsx'

const ACENTO = 'var(--color-produccion)'
const nuevoId = (x) => `${x}-${Date.now().toString(36)}`

/**
 * CORTADORA (#/cortadora; herramienta del área Producción, se abre con la P3.11): una grabación —de la app, tuya o del micrófono—, sus cortes, un
 * pad por pedazo y 16 pasos para tocarlos en otro orden. Con la P3.12, «Afinar» (components/HojaAfinar.jsx): la nota y el tempo del sample, y la
 * nota y el golpe de cada pad. Todo se queda en el dispositivo: los cortes en progress/cortadora.js y los audios en
 * progress/audios.js.
 */
export default function Cortadora() {
  const [{ actual, mios }, setDatos] = useState(leerCortadora)
  const [listo, setListo] = useState(false)
  const [aviso, setAviso] = useState(null)
  // El audio del corte de ahora puede ser tuyo: hay que traerlo antes de dibujar.
  useEffect(() => {
    let vivo = true
    const audio = actual && !esDeLaApp(actual.fuente) ? leerAudio(actual.fuente) : null
    Promise.resolve(audio).then((d) => {
      if (!vivo) return
      if (d) ponerDisco(actual.fuente, d)
      if (!actual || (audio && !d)) {
        if (audio) setAviso(`El audio de «${actual.nombre}» ya no está en este dispositivo.`)
        setDatos((x) => ({ ...x, actual: corteDe(DE_LA_APP[0].id, DE_LA_APP[0].nombre) }))
      }
      setListo(true)
      limpiarAudios([actual, ...mios].filter(Boolean).map((c) => c.fuente))
    })
    return () => {
      vivo = false
    }
    // Solo al entrar.
  }, [])
  useEffect(() => {
    if (listo) guardarCortadora({ actual, mios })
  }, [listo, actual, mios])
  if (!listo || !actual) return <main className="min-h-dvh" aria-busy="true" />
  return <Mesa c={actual} mios={mios} setDatos={setDatos} aviso={aviso} setAviso={setAviso} />
}

function Mesa({ c, mios, setDatos, aviso, setAviso }) {
  const [original, setOriginal] = useState(true)
  const [elegido, setElegido] = useState(null)
  const [suelto, setSuelto] = useState(null)
  const [va, setVa] = useState({ paso: -1, pad: null })
  const [afinando, setAfinando] = useState(false)
  const { lecciones } = useProgreso()
  const { admin } = useOpciones()
  const conAfinar = admin || Boolean(lecciones?.['13.12']?.completada)
  const [trayendo, setTrayendo] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const segundo = useRef(null)
  const dur = duraDisco(c.fuente)
  const { sonando, alternar } = useBufer(
    suenaCorte(c, original),
    (s) => {
      const d = s !== null && s >= 0 ? dondeVa(c, s, original) : { paso: -1, pad: null, t: null }
      segundo.current = d.pad === null ? null : d.t
      setVa((v) => (v.paso === d.paso && v.pad === d.pad ? v : { paso: d.paso, pad: d.pad }))
    },
    // Estirar una grabación larga tarda: se espera a que el dedo se quede quieto.
    { proporcion: true, espera: dur > 6 ? 300 : 90 },
  )
  const cambiar = (n) => setDatos((x) => ({ ...x, actual: { ...x.actual, ...n } }))
  /** Pone otro corte (de la app o tuyo): empieza por el original. */
  const cargar = (n) => {
    if (sonando) alternar()
    setDatos((x) => ({ ...x, actual: n }))
    setOriginal(true)
    setElegido(null)
    setSuelto(null)
    setAviso(null)
  }
  const elegir = async (n) => {
    if (n.id === c.id) return
    if (!esDeLaApp(n.fuente)) {
      const d = await leerAudio(n.fuente)
      if (!d) return setAviso(`El audio de «${n.nombre}» ya no está en este dispositivo.`)
      ponerDisco(n.fuente, d)
    }
    cargar(n)
  }
  const mover = (n) => {
    cambiar(n)
    setOriginal(false)
  }
  const tocar = (i) => {
    pararProgramado()
    tocarPad(c, i)
    setSuelto(i)
  }
  const cambiado = c.semis !== 0 || c.tempo !== null
  const prendido = sonando ? va.pad : suelto
  const cantidades = cuantosHay(c.fuente, c.modo)
  const cual = cantidades.reduce((m, n, i) => (Math.abs(n - c.cortes.length) < Math.abs(cantidades[m] - c.cortes.length) ? i : m), 0)
  const tuyo = !esDeLaApp(c.fuente)

  return (
    <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-2.5 px-5 pt-3 pb-10 sm:gap-3 sm:pt-8" data-cortadora={c.id}>
      <motion.header variants={itemLista} className="flex items-center gap-3">
        <BotonInicio />
        <h1 className="min-w-0 flex-1 truncate font-titulo text-2xl font-bold tracking-tight">Cortadora</h1>
        <Pulsable onClick={() => setGuardando(true)} data-guardar className="min-h-11 rounded-full bg-zinc-900 px-4 text-base font-semibold text-white">
          Guardar
        </Pulsable>
      </motion.header>

      <motion.div variants={itemLista} className="relative -mx-5 flex gap-2 overflow-x-auto px-5 pb-0.5 [scrollbar-width:none]" role="group" aria-label="Qué cortas">
        <Pulsable onClick={() => setTrayendo(true)} data-traer-audio aria-label="Tu audio: grabar o abrir" className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-zinc-200 bg-white" style={{ color: tinta(ACENTO) }}>
          <Mas className="size-6" />
        </Pulsable>
        {[...(tuyo && !mios.some((m) => m.id === c.id) ? [c] : []), ...mios, ...DE_LA_APP].map((x) => (
          <Pulsable
            key={x.id}
            data-fuente={x.id}
            aria-pressed={c.id === x.id}
            onClick={() => elegir(x.cortes ? x : corteDe(x.id, x.nombre))}
            className={`min-h-12 shrink-0 rounded-2xl border-2 px-4 text-base font-semibold ${c.id === x.id ? 'border-zinc-900 bg-zinc-100 text-zinc-900' : 'border-zinc-200 bg-white text-zinc-700'}`}
          >
            {x.nombre}
          </Pulsable>
        ))}
      </motion.div>

      {aviso && (
        <p role="alert" data-aviso className="rounded-2xl bg-fijate-suave px-4 py-3 text-base text-fijate-tinta">
          {aviso}
        </p>
      )}

      <motion.div variants={itemLista} className="flex items-center gap-2">
        <BotonBucle sonando={sonando} onClick={alternar} />
        <div className="min-w-0 flex-1">
          <Segmentado
            nombre="Qué suena"
            opciones={[
              [true, cambiado ? 'Entero' : 'Original', 'original'],
              [false, 'Tu orden', 'tuyo'],
            ]}
            elegido={original}
            onElegir={(si) => {
              setOriginal(si)
              if (!sonando) alternar()
            }}
          />
        </div>
      </motion.div>

      <motion.section variants={itemLista} className="flex flex-col gap-1 rounded-3xl border border-zinc-200 bg-white p-2.5" aria-label="Los cortes">
        <OndaSample
          id={c.fuente}
          alto={118}
          cortes={c.cortes}
          prendido={prendido === null ? null : pedazoDe(c, prendido)}
          donde={() => segundo.current}
          color={ACENTO}
          onToca={(t) => {
            const n = ponerCorte(c, t)
            if (n) cambiar(n)
            else tocar(pedazoEn(c.cortes, t))
          }}
          onCorte={(i) => cambiar(quitarCorte(c, i))}
          onMover={(i, t) => cambiar(moverCorte(c, i, t))}
        />
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <Segmentado
              nombre="Cómo se corta"
              opciones={[
                ['golpes', 'Por golpes', 'golpes'],
                ['tiempos', 'Por tiempos', 'tiempos'],
              ]}
              elegido={c.modo}
              onElegir={(modo) => cambiar(cortar(c, modo, cuantosHay(c.fuente, modo).at(-1)))}
            />
          </div>
          {conAfinar && (
            <Pulsable
              onClick={() => setAfinando(true)}
              data-afinar-corte
              className="flex min-h-13 shrink-0 items-center gap-1 rounded-2xl px-2.5 text-base font-semibold"
              style={{ background: claro(ACENTO), color: tinta(ACENTO) }}
            >
              <Corchea className="size-5" />
              {c.semis ? <span className="font-dato">{conSigno(c.semis)}</span> : 'Afinar'}
            </Pulsable>
          )}
        </div>
        {cantidades.length > 1 && <Sensibilidad valor={cual / (cantidades.length - 1)} pasos={cantidades.length - 1} etiqueta="Cuántos cortes" onCambio={(x) => cambiar(cortar(c, c.modo, cantidades[Math.round(x * (cantidades.length - 1))]))} color={ACENTO} />}
      </motion.section>

      <motion.div variants={itemLista}>
        <PadsPedazos
          id={c.fuente}
          cortes={c.cortes}
          copias={c.copias}
          pads={c.pads}
          prendido={prendido}
          color={ACENTO}
          onPad={(i) => {
            if (elegido !== null) {
              mover({ orden: c.orden.map((x, k) => (k === elegido ? i : x)) })
              setElegido(null)
              setSuelto(i)
              if (!sonando) tocar(i)
            } else tocar(i)
          }}
        />
      </motion.div>

      <motion.div variants={itemLista}>
        <PasosPedazos
          orden={c.orden}
          va={sonando ? va.paso : -1}
          elegido={elegido}
          color={ACENTO}
          onPaso={(i) => {
            if (elegido !== i) return setElegido(i)
            mover({ orden: c.orden.map((x, k) => (k === i ? null : x)) })
            setElegido(null)
          }}
        />
      </motion.div>

      <motion.div variants={itemLista} className="flex items-center gap-2">
        <BotonRevolver
          chico
          onClick={() => {
            mover({ orden: revolver(c.pads.length) })
            setElegido(null)
            if (!sonando) alternar()
          }}
        />
        <Pulsable
          onClick={() => mover({ beat: !c.beat })}
          aria-pressed={c.beat}
          data-beat
          className={`flex min-h-12 items-center gap-2 rounded-2xl border px-3 text-base font-medium ${c.beat ? 'border-transparent' : 'border-zinc-200 bg-white text-zinc-800'}`}
          style={c.beat ? { background: claro(ACENTO), color: tinta(ACENTO) } : undefined}
        >
          <Pads className="size-5" />
          Beat
        </Pulsable>
        <Tempo bpm={c.bpm} onBpm={(bpm) => mover({ bpm })} />
      </motion.div>

      <HojaAfinar
        abierta={afinando}
        onCerrar={() => setAfinando(false)}
        c={c}
        pad={Math.min(suelto ?? 0, c.pads.length - 1)}
        prendido={prendido}
        sonando={sonando}
        alternar={alternar}
        color={ACENTO}
        onTodo={cambiar}
        onPad={(n, i) => {
          mover(n)
          setSuelto(i)
          // Se oye el cambio; si tu orden ya está sonando, ahí se oye.
          if (!sonando) tocarPad(n, i)
        }}
        onToca={tocar}
      />
      <TraerAudio
        abierta={trayendo}
        onCerrar={() => setTrayendo(false)}
        recortable={tuyo ? c : null}
        color={ACENTO}
        onListo={async (muestras, nombre) => {
          const id = nuevoId('audio')
          ponerDisco(id, muestras)
          let n = 1
          while (mios.some((m) => m.nombre === (n > 1 ? `${nombre} ${n}` : nombre))) n++
          const nuevo = corteDe(id, n > 1 ? `${nombre} ${n}` : nombre)
          cargar(nuevo)
          setTrayendo(false)
          // Lo tuyo se guarda solo, si cabe: no hay de dónde volver a sacarlo.
          if (mios.length < MAX_CORTES) setDatos((x) => ({ ...x, mios: [...x.mios, nuevo] }))
          else setAviso(`Ya tienes ${MAX_CORTES}. Borra uno y guarda este, o se pierde al cambiar.`)
          if (!(await guardarAudio(id, muestras))) setAviso('No se pudo guardar el audio en este dispositivo: se perderá al salir.')
        }}
      />
      <HojaGuardar
        abierta={guardando}
        onCerrar={() => setGuardando(false)}
        que="corte"
        maximo={MAX_CORTES}
        actual={c}
        mios={mios}
        onGuardar={(id, nombre) => {
          const n = { ...c, id, nombre }
          setDatos((x) => ({ ...x, actual: n, mios: x.mios.some((m) => m.id === id) ? x.mios.map((m) => (m.id === id ? n : m)) : [...x.mios, n] }))
          setGuardando(false)
        }}
        onBorrar={() => {
          setDatos((x) => ({ ...x, mios: x.mios.filter((m) => m.id !== c.id) }))
          cargar(corteDe(DE_LA_APP[0].id, DE_LA_APP[0].nombre))
          setGuardando(false)
        }}
      />
    </motion.main>
  )
}

/** Toca un pad ya, con su nota y su golpe. */
function tocarPad(c, i) {
  const d = muestrasPad(c, i)
  ponerDisco('pad-cortadora', d)
  tocarPedazo('pad-cortadora', 0, d.length / SR)
}

function Tempo({ bpm, onBpm }) {
  const boton = 'grid size-11 place-items-center rounded-full bg-zinc-100 text-2xl font-semibold text-zinc-700 disabled:text-zinc-400'
  const a = (d) => onBpm(Math.max(BPM[0], Math.min(BPM[1], bpm + d)))
  return (
    <div className="ml-auto flex items-center gap-1" role="group" aria-label="Tempo">
      <Pulsable onClick={() => a(-5)} disabled={bpm <= BPM[0]} aria-label="Más lento" className={boton}>
        −
      </Pulsable>
      <span className="min-w-[4.5rem] text-center font-dato text-base font-medium tabular-nums text-zinc-700" data-bpm={bpm}>
        {bpm} BPM
      </span>
      <Pulsable onClick={() => a(5)} disabled={bpm >= BPM[1]} aria-label="Más rápido" className={boton}>
        +
      </Pulsable>
    </div>
  )
}
