import { useState } from 'react'
import { LARGO_NOMBRE, hoy, leerLista, textoLista } from '../progress/jarron.js'
import { COLOR_MES, FORMAS, PREMIOS, VIDRIOS, mesDe } from '../theory/pelotitas.js'
import { copiar } from '../ui/copiar.js'
import BarraProgreso from '../ui/BarraProgreso.jsx'
import Hoja from '../ui/Hoja.jsx'
import { Candado } from '../ui/Iconos.jsx'
import Pulsable from '../ui/Pulsable.jsx'
import Jarron from './Jarron.jsx'

const CAMPO = 'min-h-13 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg font-medium text-zinc-900'
const SEGUNDO = 'min-h-12 rounded-2xl border-2 border-zinc-200 bg-white text-base font-semibold text-zinc-800'

/** La pastilla del color de un mes. */
export function Mes({ fecha }) {
  return <span aria-hidden className="inline-block size-3 shrink-0 rounded" style={{ backgroundColor: COLOR_MES[mesDe(fecha)] }} />
}

/** Anotar un beat (o corregirlo, con `beat`): su nombre y su fecha. */
export function HojaBeat({ abierta, onCerrar, beat, onGuardar, onQuitar }) {
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} etiqueta={beat ? 'Corregir beat' : 'Anotar un beat'}>
      {abierta && <FormaBeat beat={beat} onGuardar={onGuardar} onQuitar={onQuitar} />}
    </Hoja>
  )
}

function FormaBeat({ beat, onGuardar, onQuitar }) {
  const [n, setN] = useState(beat?.n ?? '')
  const [f, setF] = useState(beat?.f ?? hoy())
  const bien = /^\d{4}-/.test(f) && (f <= hoy() || f === beat?.f)
  return (
    <form
      className="flex flex-col gap-4"
      data-forma-beat
      onSubmit={(e) => {
        e.preventDefault()
        if (bien) onGuardar({ n, f })
      }}
    >
      <h2 className="font-titulo text-2xl font-bold tracking-tight">Tu beat</h2>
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
          Quitar este beat
        </Pulsable>
      )}
    </form>
  )
}

const cuantos = (n) => `${n} ${n === 1 ? 'beat' : 'beats'}`

/** Tus beats en lista: tocar uno lo enseña en el jarrón. Se copia en texto y se pega (respaldo, otro teléfono, los de antes). */
export function HojaLista({ abierta, onCerrar, beats, pegando, setPegando, onElegir, onPegar }) {
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} etiqueta="Tus beats">
      {abierta && (pegando ? <Pegar onPegar={onPegar} /> : <Lista beats={beats} onElegir={onElegir} onPegar={() => setPegando(true)} />)}
    </Hoja>
  )
}

function Lista({ beats, onElegir, onPegar }) {
  const [copiada, setCopiada] = useState(null)
  return (
    <div className="flex flex-col gap-4" data-lista-beats>
      <h2 className="font-titulo text-2xl font-bold tracking-tight">Tus beats</h2>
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
              <Mes fecha={b.f} />
              <span className="min-w-0 flex-1 truncate text-base font-semibold text-zinc-900">{b.n || 'Sin nombre'}</span>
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
        Un beat por línea, con su fecha
        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={6}
          autoCapitalize="off"
          spellCheck={false}
          placeholder={'2026-03-14 trap lluvia.flp\n20/03/2026 noche sin luna.flp'}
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
        {beats.length ? `Echar ${cuantos(beats.length)}` : 'Echar'}
      </Pulsable>
    </form>
  )
}

/** Tus jarras: 1 beat = 1 punto; los puntos no se gastan, abren formas y vidrios. Tocar uno viste la jarra que ves. */
export function HojaJarras({ abierta, onCerrar, puntos, jarra, onCambiar }) {
  const sigue = PREMIOS.find((p) => p.puntos > puntos)
  const antes = PREMIOS.filter((p) => p.puntos <= puntos).at(-1)?.puntos ?? 0
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} etiqueta="Tus jarras">
      {abierta && (
        <div className="flex flex-col gap-5" data-jarras>
          <div className="flex flex-col gap-2">
            <h2 className="font-titulo text-2xl font-bold tracking-tight" data-puntos={puntos}>
              {puntos} {puntos === 1 ? 'punto' : 'puntos'}
            </h2>
            {sigue && <BarraProgreso valor={(puntos - antes) / (sigue.puntos - antes)} color="var(--color-produccion)" fondo="bg-zinc-100" alto="h-3" />}
            <p className="text-base text-zinc-500">Cada beat es un punto.{sigue && ` Te faltan ${sigue.puntos - puntos} para estrenar «${sigue.nombre}».`}</p>
          </div>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Forma">
            {FORMAS.map((f) => (
              <Opcion key={f.id} de={f} puntos={puntos} puesta={jarra.forma === f.id} onElegir={() => onCambiar({ forma: f.id })}>
                <Jarron beats={[]} jarra={{ ...jarra, forma: f.id }} className="w-14" />
              </Opcion>
            ))}
          </div>
          <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Vidrio">
            {VIDRIOS.map((v) => (
              <Opcion key={v.id} de={v} puntos={puntos} puesta={jarra.vidrio === v.id} onElegir={() => onCambiar({ vidrio: v.id })}>
                <span className="block size-9 rounded-full border-4" style={{ borderColor: v.color, backgroundColor: `color-mix(in srgb, ${v.color} 20%, var(--color-white))` }} />
              </Opcion>
            ))}
          </div>
        </div>
      )}
    </Hoja>
  )
}

function Opcion({ de, puntos, puesta, onElegir, children }) {
  const cerrada = de.puntos > puntos && !puesta
  return (
    <Pulsable
      tipo="tarjeta"
      disabled={cerrada}
      onClick={onElegir}
      aria-pressed={puesta}
      aria-label={cerrada ? `${de.nombre}: se abre con ${de.puntos} puntos` : de.nombre}
      data-opcion={de.id}
      className={`flex min-w-0 flex-col items-center gap-1.5 rounded-2xl border-2 py-2.5 ${puesta ? 'border-zinc-900' : 'border-zinc-200'}`}
    >
      <span className={cerrada ? 'opacity-35' : ''}>{children}</span>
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
