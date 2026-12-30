import { TORRE_SEPTIMAS } from '../theory/septimas.js'
import { Check } from '../ui/Iconos.jsx'
import Riel from './Riel.jsx'

/**
 * LA TORRE (P11, A3.1): un acorde de Do en grande. Arriba, la séptima; abajo, la tercera y la quinta: cada una sube y baja en su riel. El Do no se mueve.
 *  - juego: qué rieles lleva (`TORRE_SEPTIMAS` o, en la A3.3, `TORRE_SUS`: ahí la quinta es fija)
 *  - v { ter, qui, sep } en semitonos · onPoner(id, valor), onSoltar · suena: índice de la nota que suena (0 = el Do; 4 = todas)
 *  - oculto: el nombre sale «¿?» · hallados: los que ya se encontraron de la lista del juego (con ellos, su lista)
 *  - oro: [rieles] · estado: 'bien' | 'rojo', con `corregidos: [rieles]`
 */
export default function Torre({ juego = TORRE_SEPTIMAS, v, onPoner, onSoltar, suena = null, oculto = false, hallados, oro = [], estado = null, corregidos = [], children }) {
  const azul = (i) => suena === i || suena === 4
  const pinta = (id) => (estado ? (corregidos.includes(id) ? 'mal' : 'bien') : oro.includes(id) ? 'oro' : v[id] === 12 ? 'sola' : 'normal')
  const nombre = juego.nombre(v)
  const { nota, grado, fija } = juego
  /** `voz`: su lugar al sonar una por una (0 = el Do, 3 = la de arriba). */
  const riel = ({ id, nombre: suNombre, casillas }, voz) => {
    return (
      <Riel
        id={id}
        nombre={suNombre}
        casillas={casillas}
        valor={v[id]}
        texto={(x) => nota[x]}
        dice={(x) => `${nota[x]}, ${grado[x]}`}
        eje={(x) => grado[x]}
        onPoner={onPoner && !estado ? (x) => onPoner(id, x) : undefined}
        onSoltar={onSoltar}
        pinta={pinta(id)}
        suena={azul(voz)}
      />
    )
  }
  const { rieles } = juego
  return (
    <div className="grid grid-cols-2 gap-x-3" data-torre={rieles.map((x) => v[x.id]).reverse().join()}>
      <div className="flex flex-col gap-1.5">
        {riel(rieles[0], 3)}
        <div className="grid grid-cols-2 gap-1.5">
          {riel(rieles.at(-1), 1)}
          {fija ? (
            <span className={`grid h-11 place-items-center self-center rounded-2xl bg-zinc-200 text-base font-bold text-zinc-800 transition-shadow duration-150 ${azul(2) ? 'ring-4 ring-sky-300 dark:ring-sky-500' : ''}`}>{fija}</span>
          ) : (
            riel(rieles[1], 2)
          )}
        </div>
        <span className={`grid h-10 place-items-center rounded-2xl bg-zinc-200 text-base font-bold text-zinc-800 transition-shadow duration-150 ${azul(0) ? 'ring-4 ring-sky-300 dark:ring-sky-500' : ''}`}>Do</span>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <p className={`font-dato font-medium leading-tight text-zinc-900 ${nombre.length > 9 ? 'text-lg' : nombre.length > 6 ? 'text-2xl' : 'text-3xl'}`} aria-live="polite" data-nombre-torre>
          {oculto ? '¿?' : nombre}
        </p>
        {hallados && (
          <ul className="flex flex-col gap-1.5" aria-label="Los que buscas">
            {Object.keys(juego.lista).map((x) => {
              const ya = hallados.includes(x)
              return (
                <li
                  key={x}
                  data-hallado={ya ? x : undefined}
                  className={`flex min-h-9 items-center gap-1 rounded-xl border-2 px-2 font-dato text-base font-medium ${ya ? 'border-bien bg-bien-suave text-bien-tinta' : 'border-dashed border-zinc-300 text-zinc-500'}`}
                >
                  {ya ? <Check className="size-4 shrink-0" /> : null}
                  {ya ? x : <span aria-label="Falta">· · ·</span>}
                </li>
              )
            })}
          </ul>
        )}
        <div className="mt-auto flex flex-col gap-2">{children}</div>
      </div>
    </div>
  )
}
