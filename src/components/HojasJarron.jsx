import { useState } from 'react'
import { LARGO_NOMBRE, hoy, leerLista, textoCuenta, textoLista, textoPuntos } from '../progress/jarron.js'
import { COLOR_MES, FORMAS, PREMIOS, VIDRIOS, mesDe } from '../theory/pelotitas.js'
import { copiar } from '../ui/copiar.js'
import BarraProgreso from '../ui/BarraProgreso.jsx'
import Hoja from '../ui/Hoja.jsx'
import { Candado } from '../ui/Iconos.jsx'
import Pulsable from '../ui/Pulsable.jsx'
import Jarron from './Jarron.jsx'

const CAMPO = 'min-h-13 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg font-medium text-zinc-900'
const SEGUNDO = 'min-h-12 rounded-2xl border-2 border-zinc-200 bg-white text-base font-semibold text-zinc-800'

/** La pastilla del color de un mes; la de un loop, chica. */
export function Mes({ fecha, loop = false }) {
  return <span aria-hidden className={`inline-block shrink-0 ${loop ? 'mx-0.5 size-2 rounded-full' : 'size-3 rounded'}`} style={{ backgroundColor: COLOR_MES[mesDe(fecha)] }} />
}

/** Anotar un beat o un loop (o corregirlo, con `beat`): cuál es, su nombre y su fecha. `loop` = con cuál empieza. */
export function HojaBeat({ abierta, onCerrar, beat, loop, onGuardar, onQuitar }) {
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} etiqueta={beat ? 'Corregir' : 'Anotar'}>
      {abierta && <FormaBeat beat={beat} loop={loop} onGuardar={onGuardar} onQuitar={onQuitar} />}
    </Hoja>
  )
}

function FormaBeat({ beat, loop, onGuardar, onQuitar }) {
  const [n, setN] = useState(beat?.n ?? '')
  const [f, setF] = useState(beat?.f ?? hoy())
  const [l, setL] = useState(Boolean(beat ? beat.l : loop))
  const bien = /^\d{4}-/.test(f) && (f <= hoy() || f === beat?.f)
  return (
    <form
      className="flex flex-col gap-4"
      data-forma-beat
      onSubmit={(e) => {
        e.preventDefault()
        if (bien) onGuardar({ n, f, l })
      }}
    >
      <h2 className="font-titulo text-2xl font-bold tracking-tight">{l ? 'Tu loop' : 'Tu beat'}</h2>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Qué es">
        {[false, true].map((x) => (
          <Pulsable
            key={String(x)}
            onClick={() => setL(x)}
            aria-pressed={l === x}
            data-tipo={x ? 'loop' : 'beat'}
            className={`flex min-h-13 items-center justify-center gap-2.5 rounded-2xl border-2 text-lg font-semibold ${l === x ? 'border-zinc-900 text-zinc-900' : 'border-zinc-200 text-zinc-500'}`}
          >
            <Pelotita fecha={bien ? f : hoy()} loop={x} />
            {x ? 'Loop' : 'Beat'}
          </Pulsable>
        ))}
      </div>
      <label className="flex flex-col gap-1.5 text-base font-semibold text-zinc-600">
        Nombre del archivo
        <input value={n} maxLength={LARGO_NOMBRE} onChange={(e) => setN(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="done" data-foco data-nombre-beat className={CAMPO} />
      </label>
      <label className="flex flex-col gap-1.5 text-base font-semibold text-zinc-600">
        Fecha
        <input type="date" value={f} max={hoy()} onChange={(e) => setF(e.target.value)} data-fecha-beat className={`${CAMPO} appearance-none font-dato`} />
      </label>
      <Pulsable type="submit" disabled={!bien} data-soltar className="min-h-14 rounded-2xl bg-zinc-900 text-lg font-semibold text-white disabled:opacity-40">
        {beat ? 'Guardar' : 'Echarla a la jarra'}
      </Pulsable>
      {beat && (
        <Pulsable onClick={onQuitar} data-quitar className="min-h-12 text-base font-semibold text-mal-tinta">
          {beat.l ? 'Quitar este loop' : 'Quitar este beat'}
        </Pulsable>
      )}
    </form>
  )
}

/** Una pelotita a su tamaño: la de un loop es la mitad de ancha. */
const Pelotita = ({ fecha, loop }) => <span aria-hidden className={`block shrink-0 rounded-full ${loop ? 'size-3' : 'size-6'}`} style={{ backgroundColor: COLOR_MES[mesDe(fecha)] }} />

/** Tus beats y loops en lista: tocar uno lo enseña en el jarrón. Se copia en texto y se pega (respaldo, otro teléfono, los de antes). */
export function HojaLista({ abierta, onCerrar, beats, pegando, setPegando, onElegir, onPegar }) {
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} etiqueta="Tu lista">
      {abierta && (pegando ? <Pegar onPegar={onPegar} /> : <Lista beats={beats} onElegir={onElegir} onPegar={() => setPegando(true)} />)}
    </Hoja>
  )
}

function Lista({ beats, onElegir, onPegar }) {
  const [copiada, setCopiada] = useState(null)
  return (
    <div className="flex flex-col gap-4" data-lista-beats>
      <h2 className="font-titulo text-2xl font-bold tracking-tight">Tu lista</h2>
      <div className="grid grid-cols-2 gap-2">
        <Pulsable disabled={!beats.length} onClick={async () => setCopiada(await copiar(textoLista(beats)))} data-copiar-lista className={`${SEGUNDO} disabled:opacity-40`}>
          <span aria-live="polite">{copiada === null ? 'Copiar mi lista' : copiada ? 'Copiada' : 'No se pudo'}</span>
        </Pulsable>
        <Pulsable onClick={onPegar} data-pegar-lista className={SEGUNDO}>
          Pegar una lista
        </Pulsable>
      </div>
      <ul className="flex flex-col">
        {[...beats].reverse().map((b) => (
          <li key={b.id} className="border-b border-zinc-100 last:border-0">
            <Pulsable tipo="tarjeta" onClick={() => onElegir(b.id)} data-beat={b.id} className="flex min-h-12 w-full items-center gap-3 text-left">
              <Mes fecha={b.f} loop={b.l} />
              <span className="min-w-0 flex-1 truncate text-base font-semibold text-zinc-900">{b.n || 'Sin nombre'}</span>
              {b.l && <span className="font-dato text-sm font-medium text-zinc-500">loop</span>}
              <span className="font-dato text-sm font-medium text-zinc-500">{b.f}</span>
            </Pulsable>
          </li>
        ))}
      </ul>
      <p className="text-base text-zinc-500">Se queda en este dispositivo.</p>
    </div>
  )
}

function Pegar({ onPegar }) {
  const [texto, setTexto] = useState('')
  const { beats, mal } = leerLista(texto)
  return (
    <form
      className="flex flex-col gap-4"
      data-forma-pegar
      onSubmit={(e) => {
        e.preventDefault()
        if (beats.length) onPegar(beats)
      }}
    >
      <h2 className="font-titulo text-2xl font-bold tracking-tight">Pegar una lista</h2>
      <label className="flex flex-col gap-1.5 text-base font-semibold text-zinc-600">
        Uno por línea, con su fecha
        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={6}
          autoCapitalize="off"
          spellCheck={false}
          placeholder={'2026-03-14 trap lluvia.flp\n20/03/2026 (loop) noche sin luna.flp'}
          data-foco
          data-texto-lista
          className="w-full rounded-2xl border-2 border-zinc-200 bg-white p-4 font-dato text-base font-medium text-zinc-900 placeholder:text-zinc-400"
        />
      </label>
      {mal > 0 && (
        <p className="text-base text-fijate-tinta" role="status" data-lineas-mal={mal}>
          {mal === 1 ? '1 línea no trae una fecha que sirva' : `${mal} líneas no traen una fecha que sirva`}.
        </p>
      )}
      <Pulsable type="submit" disabled={!beats.length} data-echar-lista className="min-h-14 rounded-2xl bg-zinc-900 text-lg font-semibold text-white disabled:opacity-40">
        {beats.length ? `Echar ${textoCuenta(beats)}` : 'Echar'}
      </Pulsable>
    </form>
  )
}

/**
 * Tus jarras: 1 beat = 1 punto y 1 loop = ¼; los puntos no se gastan, abren formas y vidrios. Tocar uno lo enseña arriba con tus
 * pelotitas; si ya es tuyo, también viste la jarra que ves. Lo cerrado se puede ver, pero no se pone.
 */
export function HojaJarras({ abierta, onCerrar, ...resto }) {
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} etiqueta="Tus jarras">
      {abierta && <Jarras {...resto} />}
    </Hoja>
  )
}

function Jarras({ puntos, beats, jarra, onCambiar }) {
  const [vista, setVista] = useState(jarra)
  // Lo último que tocaste y sigue cerrado: de eso habla el texto.
  const cerradas = [FORMAS.find((f) => f.id === vista.forma), VIDRIOS.find((v) => v.id === vista.vidrio)].filter((x) => x.puntos > puntos && x.id !== jarra.forma && x.id !== jarra.vidrio)
  const sigue = cerradas.sort((a, b) => b.puntos - a.puntos)[0] ?? PREMIOS.find((p) => p.puntos > puntos)
  const antes = cerradas.length ? 0 : (PREMIOS.filter((p) => p.puntos <= puntos).at(-1)?.puntos ?? 0)
  const elegir = (cambio, de) => {
    setVista({ ...vista, ...cambio })
    if (de.puntos <= puntos) onCambiar(cambio)
  }
  return (
    <div className="flex flex-col gap-4" data-jarras>
      <h2 className="font-titulo text-2xl font-bold tracking-tight" data-puntos={puntos}>
        {textoPuntos(puntos)}
      </h2>
      <p className="-mt-2 flex gap-5 text-base font-semibold text-zinc-600" data-cuanto-vale>
        {[false, true].map((x) => (
          <span key={String(x)} className="flex items-center gap-2">
            <Pelotita fecha={hoy()} loop={x} />
            {x ? 'Loop, ¼' : 'Beat, 1'}
          </span>
        ))}
      </p>
      <div className="flex justify-center" data-vista-previa>
        <Jarron prueba beats={beats} jarra={vista} className="w-[min(46vw,11rem,26dvh)]" etiqueta={`Vista previa: ${vista.forma}, vidrio ${vista.vidrio}`} />
      </div>
      <div className="flex flex-col gap-2" aria-live="polite">
        {sigue && <BarraProgreso valor={(puntos - antes) / (sigue.puntos - antes)} color="var(--color-produccion)" fondo="bg-zinc-100" alto="h-3" />}
        <p className="text-base text-zinc-500" data-falta={sigue?.id}>
          {sigue ? `«${sigue.nombre}» se abre con ${sigue.puntos} puntos: te ${sigue.puntos - puntos <= 1 ? 'falta' : 'faltan'} ${textoPuntos(sigue.puntos - puntos).replace(/( de)? puntos?$/, '')}.` : 'Ya abriste todas.'}
        </p>
      </div>
      <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Forma">
        {FORMAS.map((f) => (
          <Opcion key={f.id} de={f} puntos={puntos} vista={vista.forma === f.id} puesta={jarra.forma === f.id} onElegir={() => elegir({ forma: f.id }, f)}>
            <Jarron beats={[]} jarra={{ forma: f.id, vidrio: vista.vidrio }} className="w-10" />
          </Opcion>
        ))}
      </div>
      <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Vidrio">
        {VIDRIOS.map((v) => (
          <Opcion key={v.id} de={v} puntos={puntos} vista={vista.vidrio === v.id} puesta={jarra.vidrio === v.id} onElegir={() => elegir({ vidrio: v.id }, v)}>
            <span className="block size-9 rounded-full border-4" style={{ borderColor: v.color, backgroundColor: `color-mix(in srgb, ${v.color} 20%, var(--color-white))` }} />
          </Opcion>
        ))}
      </div>
    </div>
  )
}

function Opcion({ de, puntos, vista, puesta, onElegir, children }) {
  const cerrada = de.puntos > puntos && !puesta
  return (
    <Pulsable
      tipo="tarjeta"
      onClick={onElegir}
      aria-pressed={vista}
      aria-label={cerrada ? `${de.nombre}: se abre con ${de.puntos} puntos` : de.nombre}
      data-opcion={de.id}
      data-cerrada={cerrada || undefined}
      className={`flex min-w-0 flex-col items-center gap-1.5 rounded-2xl border-2 py-2 ${vista ? 'border-zinc-900' : 'border-zinc-200'}`}
    >
      <span className={cerrada ? 'opacity-50' : ''}>{children}</span>
      {cerrada ? (
        <span className="flex items-center gap-1 font-dato text-sm font-medium text-zinc-500">
          <Candado className="size-4" />
          {de.puntos}
        </span>
      ) : (
        <span className="max-w-full truncate text-sm font-semibold text-zinc-700">{de.nombre}</span>
      )}
    </Pulsable>
  )
}
