import { useState } from 'react'
import { LARGO, ideasPara, leerTarjeta, textoTarjeta } from '../theory/bingo.js'
import { copiar } from '../ui/copiar.js'
import Hoja from '../ui/Hoja.jsx'
import { Check } from '../ui/Iconos.jsx'
import Pulsable from '../ui/Pulsable.jsx'

const CAMPO = 'min-h-13 w-full rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg font-medium text-zinc-900'
const SEGUNDO = 'min-h-12 rounded-2xl border-2 border-zinc-200 bg-white text-base font-semibold text-zinc-800'
const ETIQUETA = 'flex flex-col gap-1.5 text-base font-semibold text-zinc-600'
const Punto = ({ area }) => <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: `var(--color-${area}-tinta)` }} />

/** Cambiar el propósito de una casilla: escribir el tuyo o tocar otra idea. */
export function HojaCasilla({ abierta, onCerrar, celda, celdas, onGuardar, onIdea }) {
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} etiqueta="Cambiar propósito">
      {abierta && <FormaCasilla celda={celda} celdas={celdas} onGuardar={onGuardar} onIdea={onIdea} />}
    </Hoja>
  )
}

function FormaCasilla({ celda, celdas, onGuardar, onIdea }) {
  const [c, setC] = useState(celda.c)
  const [q, setQ] = useState(celda.q)
  const [n, setN] = useState(celda.n)
  return (
    <>
      <form
        className="flex flex-col gap-4"
        data-forma-casilla
        onSubmit={(e) => {
          e.preventDefault()
          if (c.trim()) onGuardar({ c, q, n })
        }}
      >
        <h2 className="font-titulo text-2xl font-bold tracking-tight">Cambiar propósito</h2>
        <label className={ETIQUETA}>
          En la casilla
          <input value={c} maxLength={LARGO.c} onChange={(e) => setC(e.target.value)} autoComplete="off" enterKeyHint="done" data-corto className={CAMPO} />
        </label>
        <label className={ETIQUETA}>
          Qué vas a hacer
          <textarea value={q} maxLength={LARGO.q} rows={2} onChange={(e) => setQ(e.target.value)} data-largo className={`${CAMPO} resize-none py-3 leading-snug`} />
        </label>
        <div className="flex items-center gap-2" role="group" aria-label="Cuántas veces">
          <span className="flex-1 text-base font-semibold text-zinc-600">¿Cuántas veces?</span>
          <Pulsable disabled={n <= 1} onClick={() => setN(n - 1)} aria-label="Una menos" data-menos className="grid size-12 place-items-center rounded-full bg-zinc-100 text-2xl font-semibold text-zinc-800 disabled:opacity-40">
            −
          </Pulsable>
          <span className="w-10 text-center font-dato text-xl font-medium text-zinc-900" aria-live="polite" data-veces>
            {n}
          </span>
          <Pulsable disabled={n >= LARGO.n} onClick={() => setN(n + 1)} aria-label="Una más" data-mas className="grid size-12 place-items-center rounded-full bg-zinc-100 text-2xl font-semibold text-zinc-800 disabled:opacity-40">
            +
          </Pulsable>
        </div>
        <Pulsable type="submit" disabled={!c.trim()} data-guardar className="min-h-14 rounded-2xl bg-zinc-900 text-lg font-semibold text-white disabled:opacity-40">
          Guardar
        </Pulsable>
      </form>
      <div>
        <h3 className="font-titulo text-lg font-bold text-zinc-900">Otras ideas</h3>
        <ul className="flex flex-col">
          {ideasPara(celdas).map((x) => (
            <li key={x.c} className="border-b border-zinc-100 last:border-0">
              <Pulsable tipo="tarjeta" onClick={() => onIdea(x)} data-idea={x.c} className="flex min-h-12 w-full items-center gap-3 py-2 text-left text-base leading-snug text-zinc-900">
                <Punto area={x.a} />
                {x.q}
              </Pulsable>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

/** Los 24 propósitos en lista, y la copia en texto (respaldo u otro teléfono). */
export function HojaPropositos({ abierta, onCerrar, pegando, setPegando, ...resto }) {
  return (
    <Hoja abierta={abierta} onCerrar={onCerrar} etiqueta="Tus propósitos">
      {abierta && (pegando ? <Pegar onPegar={resto.onPegar} /> : <Lista {...resto} onPegar={() => setPegando(true)} />)}
    </Hoja>
  )
}

function Lista({ vistas, celdas, anio, onElegir, onPegar }) {
  const [copiada, setCopiada] = useState(null)
  return (
    <div className="flex flex-col gap-4" data-lista-bingo>
      <h2 className="font-titulo text-2xl font-bold tracking-tight">Tus propósitos</h2>
      <div className="grid grid-cols-2 gap-2">
        <Pulsable onClick={async () => setCopiada(await copiar(textoTarjeta(celdas, anio)))} data-copiar className={SEGUNDO}>
          <span aria-live="polite">{copiada === null ? 'Copiar mi tarjeta' : copiada ? 'Copiada' : 'No se pudo'}</span>
        </Pulsable>
        <Pulsable onClick={onPegar} data-pegar className={SEGUNDO}>
          Pegar una tarjeta
        </Pulsable>
      </div>
      <ul className="flex flex-col">
        {vistas.map((x, i) =>
          x.libre ? null : (
            <li key={i} className="border-b border-zinc-100 last:border-0">
              <Pulsable tipo="tarjeta" onClick={() => onElegir(i)} data-proposito={i} className="flex min-h-12 w-full items-center gap-3 py-2 text-left text-base leading-snug">
                <Punto area={x.a} />
                <span className="min-w-0 flex-1 text-zinc-900">{x.q || x.c}</span>
                {x.f ? <Check className="size-5 shrink-0 text-bien-tinta" /> : x.n > 1 && <span className="font-dato text-sm font-medium text-zinc-500">{`${x.v}/${x.n}`}</span>}
              </Pulsable>
            </li>
          ),
        )}
      </ul>
      <p className="text-base text-zinc-500">Se queda en este dispositivo.</p>
    </div>
  )
}

function Pegar({ onPegar }) {
  const [texto, setTexto] = useState('')
  const t = leerTarjeta(texto)
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (t) onPegar(t)
      }}
    >
      <h2 className="font-titulo text-2xl font-bold tracking-tight">Pegar una tarjeta</h2>
      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        rows={7}
        autoCapitalize="off"
        spellCheck={false}
        aria-label="La tarjeta que copiaste"
        data-foco
        data-texto-tarjeta
        className="w-full rounded-2xl border-2 border-zinc-200 bg-white p-4 font-dato text-base font-medium text-zinc-900"
      />
      {texto.trim() && !t && (
        <p className="text-base text-fijate-tinta" role="status" data-incompleta>
          No es una tarjeta completa: copia desde «Bingo» hasta la última línea.
        </p>
      )}
      <Pulsable type="submit" disabled={!t} data-poner className="min-h-14 rounded-2xl bg-zinc-900 text-lg font-semibold text-white disabled:opacity-40">
        {t ? `Cambiar la de ${t.anio}` : 'Cambiar'}
      </Pulsable>
    </form>
  )
}
