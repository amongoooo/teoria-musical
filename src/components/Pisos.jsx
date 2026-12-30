import { ES_COMO, PISOS, TORRES, nombrePisos } from '../theory/extensiones.js'
import { nombre } from '../theory/notas.js'
import Pulsable from '../ui/Pulsable.jsx'

const nom = (n) => nombre(n, { octava: false })
const PRENDIDO = { normal: 'border-transparent bg-armonia-relleno text-blanco', oro: 'border-transparent bg-fijate text-zinc-950 ring-2 ring-zinc-900', bien: 'border-transparent bg-bien-relleno text-blanco', mal: 'border-transparent bg-mal-relleno text-blanco' }
const APAGADO = { normal: 'border-dashed border-zinc-400 text-zinc-600', oro: 'border-dashed border-fijate bg-fijate-suave text-zinc-900', bien: 'border-dashed border-zinc-300 text-zinc-500', mal: 'border-dashed border-mal text-mal-tinta' }

/**
 * LOS PISOS (P12, A3.2): un acorde de séptima de abajo arriba y tres pisos encima (9, 11 y 13) que se prenden y se apagan.
 *  - acorde: 'C' | 'D' | 'G' (`TORRES`) · pisos: [9 | 11 | 13] · onPoner(piso) · suena: [notas que suenan]
 *  - oculto: el nombre sale «¿?» · oro: [pisos] · estado: 'bien' | 'rojo', con `corregidos: [pisos]`
 */
export default function Pisos({ acorde, pisos, onPoner, suena = [], oculto = false, oro = [], estado = null, corregidos = [], children }) {
  const { notas, partes, pisos: altas } = TORRES[acorde]
  const aro = (n) => (suena.includes(n) ? 'ring-4 ring-sky-300 dark:ring-sky-500' : '')
  const pinta = (p) => (estado ? (corregidos.includes(p) ? 'mal' : 'bien') : oro.includes(p) ? 'oro' : 'normal')
  const cifrado = nombrePisos(acorde, pisos)
  return (
    <div className="grid grid-cols-[2.25rem_minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-x-2 gap-y-1.5" data-pisos={[...pisos].sort((a, b) => a - b).join()}>
      {PISOS.map((p) => {
        const va = pisos.includes(p)
        return (
          <div key={p} className="contents">
            <span className="text-center font-dato text-base font-medium text-zinc-700" aria-hidden>
              {p}
            </span>
            <Pulsable
              onClick={() => onPoner?.(p)}
              disabled={!onPoner || Boolean(estado)}
              aria-pressed={va}
              aria-label={`${p}, ${nom(altas[p])}${pinta(p) === 'oro' ? ', por revisar' : ''}`}
              data-piso={p}
              data-pinta={pinta(p)}
              className={`grid h-[46px] place-items-center rounded-2xl border-2 text-lg font-bold transition-[background-color,box-shadow] duration-150 ${(va ? PRENDIDO : APAGADO)[pinta(p)]} ${aro(altas[p])}`}
            >
              {nom(altas[p])}
            </Pulsable>
            <span className="text-sm leading-tight text-zinc-600">{ES_COMO[p]}, una octava arriba</span>
          </div>
        )
      })}
      {/* Las cuatro de siempre, que no se tocan; a su lado, el nombre. */}
      <div className="col-span-2 grid grid-cols-subgrid gap-y-0.5">
        {[3, 2, 1, 0].map((i) => (
          <div key={i} className="contents">
            <span className="self-center text-center font-dato text-sm font-medium text-zinc-600" aria-hidden>
              {partes[i]}
            </span>
            <span className={`grid h-7 place-items-center rounded-xl bg-zinc-200 text-base font-semibold text-zinc-800 transition-shadow duration-150 ${aro(notas[i])}`}>{nom(notas[i])}</span>
          </div>
        ))}
      </div>
      <div className="flex min-w-0 flex-col gap-2 self-center">
        <p className="font-dato text-3xl font-medium leading-tight text-zinc-900" aria-live="polite" data-nombre-pisos>
          {oculto ? '¿?' : cifrado}
        </p>
        {children}
      </div>
    </div>
  )
}
