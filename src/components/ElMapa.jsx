import { NOMBRE } from '../theory/forma.js'
import { Bombilla, Check, Repaso } from '../ui/Iconos.jsx'

const COLOR = {
  puesta: ['color-mix(in srgb, var(--color-produccion) 45%, var(--color-zinc-200))', null],
  oro: ['var(--color-fijate)', Bombilla],
  bien: ['var(--color-bien-relleno)', Check],
  mal: ['var(--color-mal-relleno)', Repaso],
}

/** El coro, más fuerte: es lo que vuelve. */
const CORO = ['var(--color-produccion)', null]

/**
 * EL MAPA (S60, P5.1): una columna por cada cuatro compases y una fila por parte; el número de arriba es su primer compás.
 *  - puesto: la parte de cada columna (o null) · marcas: { columna: 'oro' | 'bien' | 'mal' } · oidas: filas con ✓
 *  - va: la columna que suena · linea: ref de la línea azul · onNumero(c): oír desde ahí · onCelda(c, fila)
 */
export default function ElMapa({ filas, puesto, marcas = {}, oidas = [], va = null, linea, onNumero, onCelda, fijas = [], disabled = false }) {
  const n = puesto.length
  return (
    <div className="relative grid gap-1" style={{ gridTemplateColumns: `4rem repeat(${n}, minmax(0, 1fr))` }} data-el-mapa={puesto.map((p) => p ?? '-').join('')}>
      <span />
      {puesto.map((_, c) => (
        <button
          key={c}
          type="button"
          onClick={() => onNumero(c)}
          aria-label={`Oír desde el compás ${c * 4 + 1}`}
          data-compas={c}
          className={`min-h-11 touch-manipulation rounded-xl font-dato text-sm font-medium tabular-nums transition-colors duration-200 ${va === c ? 'bg-sky-500 text-blanco' : 'text-zinc-600'}`}
        >
          {c * 4 + 1}
        </button>
      ))}
      {filas.map((f, i) => (
        <Fila key={f} nombre={NOMBRE[f]} oida={oidas.includes(i)}>
          {puesto.map((p, c) => {
            const si = p === f
            const [fondo, Icono] = si ? (f === 'C' && !marcas[c] ? CORO : COLOR[marcas[c] ?? 'puesta']) : []
            return (
              <button
                key={c}
                type="button"
                disabled={disabled || fijas.includes(c)}
                aria-pressed={si}
                aria-label={`${NOMBRE[f]}, compás ${c * 4 + 1}`}
                data-celda={`${f}${c}`}
                data-marca={si ? (marcas[c] ?? 'puesta') : undefined}
                onClick={() => onCelda(c, f)}
                className="grid min-h-11 touch-manipulation place-items-center rounded-lg bg-zinc-100 text-blanco transition-colors duration-200"
                style={si ? { background: fondo } : undefined}
              >
                {Icono && <Icono className={`size-4 ${marcas[c] === 'oro' ? 'text-negro' : ''}`} />}
              </button>
            )
          })}
        </Fila>
      ))}
      <div className="pointer-events-none absolute inset-y-0 right-0 left-[4.25rem]">
        <span ref={linea} className="absolute top-11 bottom-0 w-0.5 rounded-full bg-sky-500 opacity-0" />
      </div>
    </div>
  )
}

function Fila({ nombre, oida, children }) {
  return (
    <>
      <span className="flex min-h-11 items-center gap-0.5 text-sm font-semibold text-zinc-700">
        {nombre}
        {oida && <Check className="size-3.5 shrink-0 text-bien-tinta" />}
      </span>
      {children}
    </>
  )
}
