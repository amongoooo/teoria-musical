import { useRef } from 'react'
import { ALTURAS, cifraMitad, media, nom, novena } from '../theory/suspendidos.js'
import Pulsable from '../ui/Pulsable.jsx'

const PIEZA = {
  llega: 'border-2 border-armonia bg-armonia-suave text-armonia-tinta',
  espera: 'bg-armonia-relleno text-blanco',
  oro: 'bg-fijate text-zinc-950 ring-2 ring-zinc-900',
  bien: 'bg-bien-relleno text-blanco',
  mal: 'bg-mal-relleno text-blanco',
}
const ALTO = 50

/**
 * LA ESPERA (R15, A3.3): cuatro acordes, cada uno en dos mitades. Solo se mueve la nota de en medio: 4.ª, 3.ª o 2.ª. El dedo la dibuja al pasar.
 *  - loop, mitades: [4 | 3 | 2] × 8 · onPoner(i, altura) · va: la mitad que suena
 *  - nueves: [bool] × 4 y onNueve(c): la 9.ª de cada acorde (solo en la tuya)
 *  - oro: [mitades] · estado: 'bien' | 'rojo', con `corregidas: [mitades]`
 */
export default function Espera({ loop, mitades, onPoner, va = null, nueves, onNueve, oro = [], estado = null, corregidas = [] }) {
  const reja = useRef(null)
  const jala = useRef(null) // la última casilla por la que pasó el dedo: 'i,altura'
  const activo = Boolean(onPoner) && !estado
  const pinta = (i) => (estado ? (corregidas.includes(i) ? 'mal' : 'bien') : oro.includes(i) ? 'oro' : mitades[i] === 3 ? 'llega' : 'espera')
  const pon = (e) => {
    const cols = [...reja.current.querySelectorAll('[data-mitad]')].map((c) => c.getBoundingClientRect())
    const lejos = (b) => Math.max(b.left - e.clientX, e.clientX - b.right, 0)
    const i = cols.reduce((mejor, b, k) => (lejos(b) < lejos(cols[mejor]) ? k : mejor), 0)
    const x = ALTURAS[Math.max(0, Math.min(2, Math.floor((e.clientY - cols[i].top) / ALTO)))]
    if (`${i},${x}` === jala.current) return
    jala.current = `${i},${x}`
    if (x !== mitades[i]) onPoner(i, x)
  }
  const suelta = () => (jala.current = null)
  return (
    <div className="grid grid-cols-[1.6rem_minmax(0,1fr)] gap-x-1.5" data-espera={mitades.join()}>
      {nueves && (
        <>
          <span />
          <div className="grid grid-cols-4 gap-1.5 pb-2">
            {nueves.map((hay, c) => (
              <Pulsable
                key={c}
                onClick={() => onNueve(c)}
                aria-pressed={hay}
                aria-label={`9.ª de ${cifraMitad(loop, 2 * c, 3)[0]}: ${nom(novena(loop, c))}`}
                data-nueve={c}
                className={`min-h-11 rounded-2xl border-2 text-base font-semibold ${hay ? 'border-transparent bg-armonia-relleno text-blanco' : 'border-dashed border-zinc-400 text-zinc-600'}`}
              >
                + {nom(novena(loop, c))}
              </Pulsable>
            ))}
          </div>
        </>
      )}
      <div className="flex flex-col font-dato text-sm font-medium text-zinc-600" aria-hidden>
        {ALTURAS.map((x) => (
          <span key={x} className="grid items-center" style={{ height: ALTO }}>
            {x}.ª
          </span>
        ))}
      </div>
      <div
        ref={reja}
        data-aire
        className={`grid select-none grid-cols-4 gap-1.5 ${activo ? 'cursor-pointer' : ''}`}
        style={{ touchAction: activo ? 'none' : undefined }}
        onPointerDown={(e) => {
          if (!activo) return
          e.currentTarget.setPointerCapture(e.pointerId)
          jala.current = null
          pon(e)
        }}
        onPointerMove={(e) => jala.current !== null && pon(e)}
        onPointerUp={suelta}
        onPointerCancel={suelta}
      >
        {[0, 1, 2, 3].map((c) => (
          <div key={c} className="grid min-w-0 grid-cols-2 gap-0.5">
            {[2 * c, 2 * c + 1].map((i) => {
              const x = mitades[i]
              return (
                <div
                  key={i}
                  role="slider"
                  tabIndex={activo ? 0 : -1}
                  aria-orientation="vertical"
                  aria-label={`${cifraMitad(loop, i, 3)[0]}, ${i % 2 ? 'segunda' : 'primera'} mitad`}
                  aria-valuemin={2}
                  aria-valuemax={4}
                  aria-valuenow={x}
                  aria-valuetext={`${nom(media(loop, i, x))}, ${x}.ª${pinta(i) === 'oro' ? ', por revisar' : ''}`}
                  aria-disabled={!activo}
                  data-mitad={i}
                  data-va={va === i || undefined}
                  data-pinta={pinta(i)}
                  className={`relative min-w-0 bg-zinc-100 outline-offset-2 transition-shadow duration-150 ${i % 2 ? 'rounded-r-xl' : 'rounded-l-xl'} ${va === i ? 'ring-4 ring-sky-300 dark:ring-sky-500' : ''}`}
                  style={{ height: ALTO * 3 }}
                  onKeyDown={(e) => {
                    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
                    if (!d || !activo) return
                    e.preventDefault()
                    if (ALTURAS.includes(x + d)) onPoner(i, x + d)
                  }}
                >
                  {ALTURAS.map((y, k) => (
                    <span key={y} className="pointer-events-none absolute left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-zinc-300" style={{ top: ALTO * k + ALTO / 2 - 3 }} aria-hidden />
                  ))}
                  <span
                    aria-hidden
                    className={`pointer-events-none absolute inset-x-0 grid place-items-center rounded-xl text-sm font-bold transition-[top,background-color] duration-150 ${PIEZA[pinta(i)]}`}
                    style={{ top: ALTO * (4 - x) + 1, height: ALTO - 2 }}
                  >
                    {nom(media(loop, i, x))}
                  </span>
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <span />
      <div className="grid grid-cols-4 gap-1.5 pt-1.5">
        {[0, 1, 2, 3].map((c) => (
          <div key={c} className="grid grid-cols-2 gap-0.5">
            {[2 * c, 2 * c + 1].map((i) => {
              const [letra, mas] = cifraMitad(loop, i, mitades[i], nueves?.[c])
              if (i % 2 && mitades[i] === mitades[i - 1]) return <span key={i} />
              return (
                <p key={i} data-cifra={letra + mas} className="flex h-10 min-w-0 flex-col items-center whitespace-nowrap font-dato font-medium leading-none text-zinc-900">
                  <span className="text-base">{letra}</span>
                  <span className="pt-0.5 text-xs tracking-tighter text-zinc-700">{mas}</span>
                </p>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
