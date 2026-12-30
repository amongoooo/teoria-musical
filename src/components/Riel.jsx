import { useRef } from 'react'

const PIEZA = {
  normal: 'bg-armonia-relleno text-blanco',
  sola: 'border-2 border-armonia bg-armonia-suave text-armonia-tinta',
  fija: 'bg-zinc-200 text-zinc-800',
  oro: 'bg-fijate text-zinc-950 ring-2 ring-zinc-900',
  bien: 'bg-bien-relleno text-blanco',
  mal: 'bg-mal-relleno text-blanco',
}

/**
 * RIEL (P11 y R13, A3.1): una nota que sube y baja entre sus casillas, medio tono cada una. Se arrastra o se toca.
 *  - casillas: [valor], de arriba abajo · valor · texto(valor): lo que dice la pieza · dice(valor): para quien no la ve
 *  - onPoner(valor): al pasar a otra casilla · onSoltar(): al levantar el dedo
 *  - pinta: 'normal' | 'sola' (sin séptima) | 'fija' | 'oro' | 'bien' | 'mal' · suena: aro azul · alto: px de cada casilla · eje(valor): lo que dice una casilla vacía (si no, un puntito)
 */
export default function Riel({ id, nombre, casillas, valor, texto, dice = texto, onPoner, onSoltar, pinta = 'normal', suena = false, alto = 44, eje }) {
  const jala = useRef(null)
  const activo = Boolean(onPoner)
  const i = casillas.indexOf(valor)
  const pon = (e) => {
    const caja = e.currentTarget.getBoundingClientRect()
    const va = casillas[Math.max(0, Math.min(casillas.length - 1, Math.floor((casillas.length * (e.clientY - caja.top)) / caja.height)))]
    if (va === jala.current) return
    jala.current = va
    if (va !== valor) onPoner(va)
  }
  const suelta = () => {
    if (jala.current !== null) onSoltar?.()
    jala.current = null
  }
  return (
    <div
      role="group"
      aria-label={nombre}
      data-aire
      data-riel={id}
      data-valor={valor}
      data-pinta={pinta}
      className={`relative w-full select-none rounded-2xl bg-zinc-100 ${activo ? 'cursor-grab active:cursor-grabbing' : ''}`}
      style={{ height: alto * casillas.length, touchAction: activo ? 'none' : undefined }}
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
      {casillas.map((x, k) => (
        <button
          key={x}
          type="button"
          disabled={!activo}
          aria-pressed={x === valor}
          aria-label={dice(x) + (x === valor && pinta === 'oro' ? ', por revisar' : '')}
          data-casilla-riel={x}
          className="absolute inset-x-0 grid place-items-center rounded-2xl"
          style={{ top: alto * k, height: alto }}
          onClick={(e) => {
            // Con el dedo ya se movió al bajar; esto es para el teclado.
            if (e.detail || x === valor) return
            onPoner(x)
            onSoltar?.()
          }}
        >
          {x !== valor && (eje ? <span className="font-dato text-sm font-medium text-zinc-600">{eje(x)}</span> : <span className="size-1.5 rounded-full bg-zinc-300" aria-hidden />)}
        </button>
      ))}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-x-0.5 grid place-items-center rounded-xl text-base font-bold transition-[top,background-color,box-shadow] duration-150 ${PIEZA[pinta]} ${suena ? 'ring-4 ring-sky-300 dark:ring-sky-500' : ''}`}
        style={{ top: alto * i + 2, height: alto - 4 }}
      >
        {texto(valor)}
      </span>
    </div>
  )
}
