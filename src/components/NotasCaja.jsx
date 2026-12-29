import { useState } from 'react'
import { startAudio } from '../audio/engine.js'
import { LARGO_NOTA, MAX_NOTAS, caeEn, cambiarNota, desdeNota, marcar, quitarNota } from '../theory/cancionesCaja.js'
import { reloj } from '../theory/forma.js'
import { CAUSAS } from '../theory/proyecto.js'
import { Check } from '../ui/Iconos.jsx'
import Pulsable from '../ui/Pulsable.jsx'

/**
 * TUS NOTAS en la Caja de ritmos (P5.5), junto al play de tu mapa: «Aquí» marca el momento que suena; luego dices qué pasó y la tachas al arreglarla.
 *  - lista: las notas (theory/cancionesCaja.js) o null · donde(): el compás que suena, o null · onCambio(notas) · onTocar(bloque, compás)
 */
export default function NotasCaja({ lista, donde, onCambio, partes, bpm, sonando, onTocar }) {
  const [abierta, setAbierta] = useState(null) // el `en` de la que se escribe
  const llenas = lista?.length >= MAX_NOTAS
  const aqui = () => {
    const compas = donde()
    if (compas === null) return
    const x = marcar(lista, compas)
    onCambio(x.notas)
    setAbierta(x.en)
  }
  return (
    <div className="flex min-w-0 flex-col gap-2" data-notas-caja={lista?.length ?? 0}>
      {/* pointerdown: la nota es del momento en que baja el dedo. */}
      <Pulsable
        onPointerDown={(e) => e.button === 0 && aqui()}
        onClick={(e) => e.detail === 0 && aqui()}
        disabled={!sonando || llenas}
        data-aqui
        className="min-h-11 rounded-2xl bg-zinc-900 px-4 text-base font-semibold text-white disabled:bg-zinc-100 disabled:text-zinc-500"
      >
        {llenas ? `Ya tienes ${MAX_NOTAS} notas` : 'Aquí'}
      </Pulsable>
      {lista && (
        <ol className="-ml-13 flex flex-col gap-1.5" aria-label="Tus notas">
          {lista.map((n, i) => (
            <Nota
              key={n.en}
              n={n}
              numero={i + 1}
              tiempo={reloj((caeEn(n, partes) * 240) / bpm)}
              abierta={n.en === abierta}
              onAbrir={() => setAbierta(n.en === abierta ? null : n.en)}
              onOir={() => {
                startAudio()
                onTocar(undefined, desdeNota(n, partes))
              }}
              onCambio={(cambio) => onCambio(cambiarNota(lista, n.en, cambio))}
              onQuitar={() => onCambio(quitarNota(lista, n.en))}
            />
          ))}
        </ol>
      )}
    </div>
  )
}

function Nota({ n, numero, tiempo, abierta, onAbrir, onOir, onCambio, onQuitar }) {
  const dice = n.texto || CAUSAS.find((c) => c.id === n.causa)?.nombre
  return (
    <li className={`flex flex-col gap-2 rounded-2xl border p-1 ${abierta ? 'border-zinc-400 bg-white' : 'border-zinc-200 bg-white'}`} data-nota-caja={numero} data-lista={n.lista ? 'si' : 'no'}>
      <div className="grid grid-cols-[4.75rem_1fr_2.75rem] items-center gap-1">
        <Pulsable onClick={onOir} aria-label={`Oír la nota ${numero}, en ${tiempo}`} data-oir-nota className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-zinc-100 font-dato text-base font-medium tabular-nums text-zinc-800">
          <svg viewBox="0 0 10 12" className="h-3 w-2.5" fill="currentColor" aria-hidden>
            <path d="M0 0L10 6L0 12Z" />
          </svg>
          {tiempo}
        </Pulsable>
        <Pulsable onClick={onAbrir} aria-expanded={abierta} data-abrir-nota className={`min-h-11 min-w-0 rounded-xl px-2 text-left text-base font-semibold leading-tight ${n.lista ? 'text-zinc-500 line-through' : dice ? 'text-zinc-900' : 'text-zinc-500'}`}>
          <span className="block truncate">{dice ?? '¿Qué pasó ahí?'}</span>
        </Pulsable>
        <Pulsable
          onClick={() => onCambio({ lista: !n.lista })}
          aria-pressed={Boolean(n.lista)}
          aria-label={`Nota ${numero} arreglada`}
          data-tachar
          className="grid size-11 place-items-center rounded-full"
        >
          <span className={`grid size-7 place-items-center rounded-full border-2 ${n.lista ? 'border-bien-relleno bg-bien-relleno text-blanco' : 'border-zinc-400 bg-white'}`}>{n.lista && <Check className="size-4" />}</span>
        </Pulsable>
      </div>
      {abierta && (
        <div className="flex flex-col gap-2 px-1 pb-1">
          <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="¿Qué pasó ahí?">
            {CAUSAS.map((c) => {
              const si = n.causa === c.id && !n.texto
              return (
                <Pulsable
                  key={c.id}
                  onClick={() => onCambio({ causa: c.id, texto: undefined })}
                  aria-pressed={si}
                  data-causa={c.id}
                  className={`min-h-11 rounded-xl border-2 px-1 text-base font-semibold ${si ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 bg-white text-zinc-800'}`}
                >
                  {c.nombre}
                </Pulsable>
              )
            })}
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-1.5">
            <input
              value={n.texto ?? ''}
              maxLength={LARGO_NOTA}
              onChange={(e) => onCambio({ texto: e.target.value || undefined })}
              placeholder="O escríbelo"
              aria-label="Escribe qué pasó"
              autoComplete="off"
              data-texto-nota
              className="min-h-11 min-w-0 rounded-xl border-2 border-zinc-200 bg-white px-3 text-base text-zinc-900 placeholder:text-zinc-500"
            />
            <Pulsable onClick={onQuitar} data-quitar-nota className="min-h-11 rounded-xl px-3 text-base font-semibold text-mal-tinta">
              Borrar
            </Pulsable>
          </div>
        </div>
      )}
    </li>
  )
}
