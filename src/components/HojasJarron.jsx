import { useState } from 'react'
import { LARGO_NOMBRE, hoy, leerLista, textoLista } from '../progress/jarron.js'
import { COLOR_MES, mesDe } from '../theory/arena.js'
import { copiar } from '../ui/copiar.js'
import Hoja from '../ui/Hoja.jsx'
import Pulsable from '../ui/Pulsable.jsx'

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
        {beat ? 'Guardar' : 'Soltar la arena'}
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
