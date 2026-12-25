import { duraDisco, finDe } from '../theory/samples.js'
import { conSigno } from '../theory/afinar.js'
import { claro, oscuro, tinta } from '../ui/color.js'
import Pulsable from '../ui/Pulsable.jsx'
import { MiniOnda } from './OndaSample.jsx'

/**
 * LOS PADS (S40, P3.11): cada uno toca un pedazo del sample. Suenan al apoyar el dedo.
 *  - id: el disco · cortes · prendido: el pad que suena · onPad(i) · lugares: cuántos pads hay (los que sobran, punteados)
 *  - copias: pads de más, con el pedazo que repiten · pads: [{ semis, golpe }], lo que lleva cada uno (Cortadora, P3.12)
 *  - elegido: el pad que se está cambiando (borde negro)
 */
export function PadsPedazos({ id, cortes, prendido, onPad, color, lugares = 8, copias = [], pads = [], elegido = null }) {
  const dur = duraDisco(id)
  const cuantos = cortes.length + copias.length
  return (
    <div className="grid grid-cols-4 gap-2" role="group" aria-label="Pedazos">
      {Array.from({ length: Math.max(lugares, cuantos) }, (_, i) => {
        if (i >= cuantos) return <span key={i} className="min-h-14 rounded-2xl border-2 border-dashed border-zinc-200" aria-hidden />
        const on = prendido === i
        const pedazo = i < cortes.length ? i : copias[i - cortes.length]
        const { semis = 0, golpe = null } = pads[i] ?? {}
        return (
          <Pulsable
            key={i}
            data-pad={i}
            data-on={on || undefined}
            aria-label={`Pedazo ${i + 1}${semis ? `, ${conSigno(semis)} semitonos` : ''}${golpe ? `, con ${golpe.que}` : ''}`}
            aria-pressed={elegido === null ? undefined : elegido === i}
            onPointerDown={() => onPad(i)}
            // Con el teclado no hay dedo que se apoye.
            onClick={(e) => e.detail === 0 && onPad(i)}
            className="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl border-2 px-1.5 py-1"
            style={on ? { background: oscuro(color), borderColor: oscuro(color), color: 'var(--color-blanco)' } : { background: 'var(--color-white)', borderColor: elegido === i ? 'var(--color-zinc-900)' : 'var(--color-zinc-200)', color: tinta(color) }}
          >
            <span className="flex items-center gap-1.5 font-dato text-sm font-medium leading-tight">
              <span className={on ? '' : 'text-zinc-900'}>{i + 1}</span>
              {semis !== 0 && <span data-nota-pad={semis}>{conSigno(semis)}</span>}
              {golpe && <span data-golpe-pad={golpe.que} className="size-2 rounded-full bg-current" />}
            </span>
            <MiniOnda id={id} de={cortes[pedazo]} a={finDe(cortes, pedazo, dur)} className="h-5 w-full" />
          </Pulsable>
        )
      })}
    </div>
  )
}

/** Los 16 pasos: qué pedazo entra en cada uno. `va`: el que suena · `elegido`: el que espera un pedazo · onPaso(i). */
export function PasosPedazos({ orden, va = -1, elegido = null, onPaso, color }) {
  return (
    <div className="grid grid-cols-8 gap-1" role="group" aria-label="Tu orden, en 16 pasos">
      {orden.map((x, i) => (
        <Pulsable
          key={i}
          data-paso-orden={i}
          data-pedazo={x ?? ''}
          data-elegido={elegido === i || undefined}
          aria-pressed={elegido === i}
          aria-label={`Paso ${i + 1}: ${x === null ? 'vacío' : `pedazo ${x + 1}`}`}
          onClick={() => onPaso(i)}
          className={`min-h-11 rounded-xl border-2 font-dato text-base font-medium ${x === null ? (Math.floor(i / 4) % 2 ? 'bg-zinc-100' : 'bg-zinc-200') : ''}`}
          style={{
            ...(x === null ? null : { background: claro(color), color: tinta(color) }),
            borderColor: elegido === i ? 'var(--color-fijate)' : va === i ? color : 'transparent',
          }}
        >
          {x === null ? '' : x + 1}
        </Pulsable>
      ))}
    </div>
  )
}
