import { ALTOS, EJE, cifra, fijas, notaAlta, nom } from '../theory/septimas.js'
import Riel from './Riel.jsx'

/**
 * VÍSTELO (R13, A3.1): cuatro acordes en columnas. Las tres notas de abajo no se mueven; la de arriba, en su riel, decide la séptima.
 *  - loop, altos: [12 | 11 | 10] · mel: lo que canta la melodía en cada uno · onPoner(c, valor), onSoltar · va: el que suena
 *  - oro: [acordes] · estado: 'bien' | 'rojo', con `corregidos: [acordes]`
 */
export default function Vistelo({ loop, altos, mel, onPoner, onSoltar, va = null, oro = [], estado = null, corregidos = [] }) {
  const pinta = (a, c) => (estado ? (corregidos.includes(c) ? 'mal' : 'bien') : oro.includes(c) ? 'oro' : a === 12 ? 'sola' : 'normal')
  return (
    <div className="grid grid-cols-[1.9rem_repeat(4,minmax(0,1fr))] gap-x-1.5" data-vistelo={altos.join()}>
      <div className="flex flex-col gap-1.5 font-dato text-sm font-medium text-zinc-600" aria-hidden>
        {mel && <span className="grid h-9 place-items-center font-sans text-xl text-melodia-tinta">♪</span>}
        <span className="h-7" />
        <div className="flex flex-col pt-1">
          {ALTOS.map((x) => (
            <span key={x} className="grid h-11 items-center justify-end">
              {EJE[x]}
            </span>
          ))}
        </div>
      </div>
      {altos.map((a, c) => {
        const cifrado = cifra(loop, c, a)
        return (
          <div key={c} className="flex min-w-0 flex-col gap-1.5" data-columna={c} data-va={va === c || undefined}>
            {mel && <span className="grid h-9 place-items-center rounded-xl bg-melodia-suave text-base font-bold text-melodia-tinta">{nom(mel[c])}</span>}
            <p className={`grid h-7 place-items-center whitespace-nowrap font-dato font-medium text-zinc-900 ${cifrado.length > 5 ? 'text-sm tracking-tighter' : 'text-base'}`} data-cifra={cifrado}>
              {cifrado}
            </p>
            <div className={`flex flex-col gap-1 rounded-2xl pt-1 transition-shadow duration-150 ${va === c ? 'ring-4 ring-sky-300 dark:ring-sky-500' : ''}`}>
              <Riel
                id={c}
                nombre={`Nota de arriba del acorde ${c + 1}`}
                casillas={ALTOS}
                valor={a}
                alto={44}
                texto={(x) => nom(notaAlta(loop, c, x))}
                dice={(x) => `${nom(notaAlta(loop, c, x))}, ${cifra(loop, c, x)}`}
                onPoner={onPoner && !estado ? (x) => onPoner(c, x) : undefined}
                onSoltar={onSoltar}
                pinta={pinta(a, c)}
              />
              <div className="flex flex-col gap-0.5 pb-1 text-center text-sm font-semibold text-zinc-600">
                {[...fijas(loop, c)].reverse().map((n) => (
                  <span key={n} className="grid h-6 place-items-center rounded-lg bg-zinc-100">
                    {nom(n)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
