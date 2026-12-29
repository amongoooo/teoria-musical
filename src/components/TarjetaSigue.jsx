import Pulsable from '../ui/Pulsable.jsx'
import { labio, oscuro } from '../ui/color.js'
import { Check } from '../ui/Iconos.jsx'

const CLASE = 'flex w-full flex-col rounded-[1.75rem] p-5 text-left text-blanco'

/**
 * «SIGUE AQUÍ»: el siguiente paso del camino en el que vas, del color de su área, con un solo botón grande.
 *  - sigue: el paso (components/caminoActual.js) · termino: el camino que ya acabaste, si por eso se recomienda este
 *  - sin `sigue`, todo hecho: `titulo` y `href`
 */
export default function TarjetaSigue({ sigue, termino, titulo, href }) {
  if (!sigue) {
    return (
      <Pulsable href={href} tipo="tarjeta" data-sigue-aqui="hecho" className={`${CLASE} gap-3`} style={{ backgroundColor: 'var(--color-bien-relleno)', boxShadow: `0 7px 0 ${labio('var(--color-bien)')}` }}>
        <span className="flex items-center gap-2 font-juego text-base uppercase tracking-wide text-blanco/90">
          <Check className="size-5" /> Todo hecho
        </span>
        <span className="font-titulo text-2xl font-bold leading-tight">{titulo}</span>
      </Pulsable>
    )
  }
  const { acento, insignia } = sigue
  return (
    <Pulsable
      onClick={sigue.ir}
      tipo="tarjeta"
      aria-label={`${termino ? `Terminaste ${termino}. ` : ''}${sigue.boton}: ${sigue.titulo}`}
      data-sigue-aqui={sigue.id}
      className={`${CLASE} gap-4`}
      style={{ backgroundColor: oscuro(acento), boxShadow: `0 7px 0 ${labio(acento)}` }}
    >
      <span className="flex flex-col gap-1.5 font-juego text-base uppercase leading-tight tracking-wide text-blanco/85">
        {termino && (
          <span className="flex items-center gap-1.5 text-blanco" data-termino>
            <Check className="size-5 shrink-0" /> Terminaste {termino}
          </span>
        )}
        <span>
          {termino ? 'Sigue con' : 'Sigue aquí ·'} {sigue.arriba}
        </span>
      </span>
      <span className="flex items-center gap-4">
        <span className={`grid size-14 shrink-0 place-items-center bg-blanco/15 font-titulo text-xl font-bold ${insignia.cuadro ? 'rounded-2xl' : 'rounded-full'} ${insignia.texto?.length > 4 ? 'text-lg' : ''}`} aria-hidden>
          {insignia.texto ?? (insignia.Icono && <insignia.Icono className="size-7" />)}
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="font-juego text-base uppercase tracking-wide text-blanco/85">{sigue.tipo}</span>
          <span className="font-titulo text-2xl font-bold leading-tight">{sigue.titulo}</span>
        </span>
      </span>
      <span
        className="grid min-h-14 place-items-center rounded-2xl bg-blanco font-juego text-2xl font-semibold uppercase tracking-wide"
        // El color de relleno (no la tinta): sobre el blanco fijo se lee igual en claro y en oscuro.
        style={{ color: oscuro(acento), boxShadow: '0 5px 0 rgb(0 0 0 / 0.22)' }}
      >
        {sigue.boton}
      </span>
    </Pulsable>
  )
}
