import { useEffect, useRef, useState } from 'react'
import { pararProgramado, startAudio } from '../audio/engine.js'
import { abrirAudio, grabar } from '../audio/grabar.js'
import { callarPedazos, tocarPedazo } from '../audio/pedazos.js'
import { LARGO, tramoUtil } from '../theory/cortadora.js'
import { SR } from '../theory/cortes.js'
import { disco, duraDisco, ponerDisco } from '../theory/samples.js'
import { claro, oscuro } from '../ui/color.js'
import Hoja from '../ui/Hoja.jsx'
import { Carpeta, Microfono, Reproducir, Tijeras } from '../ui/Iconos.jsx'
import Pulsable from '../ui/Pulsable.jsx'
import OndaSample from './OndaSample.jsx'

/** El disco de paso mientras se elige el tramo. */
const PASO = 'por-recortar'
const ERRORES = {
  permiso: 'Falta el permiso del **micrófono**. Dáselo a esta página en los ajustes del navegador.',
  micro: 'No pude usar el **micrófono**. Prueba a abrir un audio.',
  mudo: 'No se oyó nada. Prueba otra vez, **más cerca**.',
  largo: 'Es muy largo. Abre uno de **10 minutos** o menos.',
  formato: 'No pude abrir ese archivo. Prueba con **MP3, WAV o M4A**.',
}

/**
 * Traer un audio a la Cortadora: abrir uno del teléfono, grabarlo o recortar el que ya está (`recortable` = { fuente, nombre }); luego se
 * elige el tramo (hasta 20 s). `onListo(muestras, nombre)`. `soloAbrir`: sin grabar (la referencia de la Caja de ritmos, P4.6), con su `titulo`.
 */
export default function TraerAudio({ abierta, onCerrar, ...datos }) {
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} etiqueta="Tu audio">
      {abierta && <Pasos {...datos} />}
    </Hoja>
  )
}

function Pasos({ recortable, color, onListo, titulo = 'Tu audio', soloAbrir = false }) {
  const [va, setVa] = useState('inicio') // inicio | pide | graba | abre | recorta
  const [falla, setFalla] = useState(null)
  const [nombre, setNombre] = useState('')
  const [tramo, setTramo] = useState(null)
  const archivo = useRef(null)
  const cinta = useRef(null)
  const vivo = useRef(true)
  useEffect(() => {
    vivo.current = true
    return () => {
      vivo.current = false
      cinta.current?.cancelar()
      callarPedazos()
    }
  }, [])

  const recortar = (d, comoSeLlama, de) => {
    ponerDisco(PASO, d)
    setNombre(comoSeLlama)
    setTramo(de)
    setVa('recorta')
  }
  const fallo = (e) => {
    if (!vivo.current) return
    setFalla(e.que ?? 'formato')
    setVa('inicio')
  }
  const abrir = async (f) => {
    if (!f) return
    setFalla(null)
    setVa('abre')
    try {
      const d = await abrirAudio(f)
      if (vivo.current) recortar(d, f.name.replace(/\.[^.]*$/, '').slice(0, 20).trim() || 'Mi audio', [0, Math.min(d.length / SR, LARGO[1])])
    } catch (e) {
      fallo(e)
    }
  }
  const empezar = async () => {
    startAudio()
    pararProgramado()
    callarPedazos()
    setFalla(null)
    setVa('pide')
    try {
      const c = await grabar()
      if (!vivo.current) return c.cancelar()
      cinta.current = c
      setVa('graba')
    } catch (e) {
      fallo(e)
    }
  }
  const terminar = async () => {
    const c = cinta.current
    if (!c) return
    cinta.current = null
    setVa('abre')
    try {
      const d = await c.parar()
      if (vivo.current) recortar(d, 'Grabación', tramoUtil(d))
    } catch (e) {
      fallo(e)
    }
  }

  if (va === 'recorta') return <Recortar tramo={tramo} setTramo={setTramo} color={color} onUsar={() => onListo(disco(PASO).slice(Math.round(tramo[0] * SR), Math.round(tramo[1] * SR)), nombre)} />
  if (va === 'graba') return <Grabando cinta={cinta} color={color} onParar={terminar} />
  const espera = va !== 'inicio'
  const boton = 'flex min-h-16 items-center gap-4 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-left text-lg font-semibold text-zinc-800 disabled:opacity-50'
  return (
    <div className="flex flex-col gap-3" data-traer={va}>
      <h2 className="font-titulo text-2xl font-bold tracking-tight">{va === 'abre' ? 'Abriendo…' : titulo}</h2>
      {!soloAbrir && (
        <Pulsable onClick={empezar} disabled={espera} data-grabar className={boton}>
          <Microfono className="size-7 shrink-0" style={{ color: oscuro(color) }} />
          Grabar
        </Pulsable>
      )}
      <Pulsable onClick={() => archivo.current.click()} disabled={espera} data-abrir className={boton}>
        <Carpeta className="size-7 shrink-0" style={{ color: oscuro(color) }} />
        Abrir un audio
      </Pulsable>
      {recortable && (
        <Pulsable onClick={() => recortar(disco(recortable.fuente), recortable.nombre, [0, duraDisco(recortable.fuente)])} disabled={espera} data-recortar className={boton}>
          <Tijeras className="size-7 shrink-0" style={{ color: oscuro(color) }} />
          Recortar este
        </Pulsable>
      )}
      <input
        ref={archivo}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a,.aac,.flac,.ogg"
        className="hidden"
        data-archivo
        onChange={(e) => {
          abrir(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {falla && (
        <p role="alert" data-falla={falla} className="rounded-2xl bg-fijate-suave px-4 py-3 text-base text-fijate-tinta">
          {ERRORES[falla].split('**').map((x, i) => (i % 2 ? <strong key={i}>{x}</strong> : x))}
        </p>
      )}
      <p className="text-base text-zinc-500">Se queda en este dispositivo.</p>
    </div>
  )
}

/** Grabando: el botón crece con lo que se oye; tocarlo termina (o solo, a los 20 s). */
function Grabando({ cinta, color, onParar }) {
  const [seg, setSeg] = useState(0)
  const halo = useRef(null)
  const parar = useRef(onParar)
  parar.current = onParar
  useEffect(() => {
    const desde = performance.now()
    let reloj = 0
    const tic = () => {
      const s = (performance.now() - desde) / 1000
      setSeg(Math.floor(s))
      if (halo.current) halo.current.style.transform = `scale(${1 + 0.45 * (cinta.current?.nivel() ?? 0)})`
      if (s >= LARGO[1]) return parar.current()
      reloj = requestAnimationFrame(tic)
    }
    reloj = requestAnimationFrame(tic)
    return () => cancelAnimationFrame(reloj)
  }, [cinta])
  return (
    <div className="flex flex-col items-center gap-6 py-6" data-traer="graba">
      <div className="relative grid size-32 place-items-center">
        <span ref={halo} className="absolute inset-3 rounded-full" style={{ background: claro(color) }} aria-hidden />
        <Pulsable onClick={onParar} aria-label="Terminar de grabar" data-terminar className="relative grid size-24 place-items-center rounded-full" style={{ background: oscuro(color) }}>
          <span className="size-8 rounded-lg bg-blanco" aria-hidden />
        </Pulsable>
      </div>
      <p className="font-dato text-xl font-medium tabular-nums text-zinc-900" role="timer">
        {seg} / {LARGO[1]} s
      </p>
    </div>
  )
}

function Recortar({ tramo, setTramo, color, onUsar }) {
  const [de, a] = tramo
  const dur = duraDisco(PASO)
  const [corto, largo] = [LARGO[0], Math.min(dur, LARGO[1])]
  return (
    <div className="flex flex-col gap-4" data-traer="recorta">
      <h2 className="font-titulo text-2xl font-bold tracking-tight">¿Qué parte?</h2>
      <div data-sin-arrastre>
        <OndaSample
          id={PASO}
          alto={150}
          region={tramo}
          color={color}
          manijas={[
            { id: 'inicio', t: de, nombre: 'Inicio', min: 0, max: dur - corto },
            { id: 'final', t: a, nombre: 'Final', min: corto, max: dur },
          ]}
          // Una empuja a la otra: así el tramo nunca pasa de 20 s.
          onManija={(cual, t) => setTramo(cual === 'inicio' ? [t, Math.min(dur, Math.max(t + corto, Math.min(a, t + largo)))] : [Math.max(0, Math.min(t - corto, Math.max(de, t - largo))), t])}
        />
      </div>
      <div className="flex items-center justify-between gap-3">
        <Pulsable
          onClick={() => {
            pararProgramado()
            tocarPedazo(PASO, de, a)
          }}
          data-oir-tramo
          className="flex min-h-12 items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-4 text-base font-medium text-zinc-800"
        >
          <Reproducir className="size-6" />
          Escuchar
        </Pulsable>
        <span className="font-dato text-base font-medium tabular-nums text-zinc-700" data-dura={(a - de).toFixed(2)}>
          {(a - de).toFixed(1)} s
        </span>
      </div>
      <Pulsable onClick={onUsar} data-usar className="min-h-14 rounded-2xl bg-zinc-900 text-lg font-semibold text-white">
        Usar
      </Pulsable>
    </div>
  )
}
