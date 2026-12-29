import { SEIS, movidas, valorDe } from '../theory/clima.js'

const COLOR = { bien: 'border-bien-relleno bg-bien-relleno text-blanco', rojo: 'border-mal-relleno bg-mal-relleno text-blanco' }

/**
 * LOS SEIS (S67, P5.4): seis ajustes con sus botones. Lo movido, en su color; lo de antes, punteado.
 *  - a, desde: ajustes · onPoner(id, valor) (sin él, quieto) · fijo: el que no se toca · en rojo, lo que cambia la respuesta
 *  - estado: 'bien' | 'rojo'
 */
export default function LosSeis({ a, desde, onPoner, fijo, estado }) {
  const van = movidas(a, desde)
  return (
    <div className="flex flex-col gap-1.5 rounded-3xl border border-zinc-200 bg-white p-2.5">
      {SEIS.map(({ id, nombre, opciones }) => {
        const movio = van.includes(id)
        const elegido = movio ? COLOR[estado] ?? 'border-produccion-relleno bg-produccion-relleno text-blanco' : 'border-zinc-300 bg-zinc-200 text-zinc-900'
        return (
          <div key={id} className="grid grid-cols-[4.25rem_1fr] items-center gap-2" data-ajuste={id} data-movio={movio || undefined}>
            <span className={`text-base font-semibold ${fijo === id ? 'text-zinc-500' : 'text-zinc-800'}`}>{nombre}</span>
            <div className="grid auto-cols-fr grid-flow-col gap-1.5" role="group" aria-label={nombre}>
              {opciones.map((o, i) => {
                const v = valorDe(id, i)
                const es = a[id] === v
                return (
                  <button
                    key={o}
                    type="button"
                    disabled={!onPoner || fijo === id}
                    aria-pressed={es}
                    data-poner={`${id}:${v}`}
                    onClick={() => onPoner(id, v)}
                    className={`min-h-11 touch-manipulation rounded-xl border-2 text-base font-semibold transition-colors duration-150 ${es ? elegido : movio && desde[id] === v ? 'border-dashed border-zinc-400 text-zinc-600' : 'border-transparent bg-zinc-100 text-zinc-600'} ${fijo === id ? 'opacity-50' : ''}`}
                  >
                    {o}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
