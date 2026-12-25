import Pulsable from '../ui/Pulsable.jsx'

/**
 * Respuestas de la práctica FRECUENCIAS (modo con `bandas`, theory/oidoFrecuencias.js): las bandas EN ORDEN, de graves a
 * agudos, como el eje de un EQ, cada una con el color de su zona del MAPA DE BANDAS y su rango en Hz. Con dirección
 * (nivel «¿Subió o bajó?»), una fila por banda con ▲ y ▼.
 * opciones: [{ id, label, detalle, color, banda, dir?, texto? }] (`texto` = lo que dice el botón en vez de ▲ Subió / ▼ Bajó) · clase(id) = colores según la respuesta (los de Oido.jsx)
 */
export default function OpcionesBandas({ opciones, clase, pista, disabled, onResponder }) {
  if (opciones.some((o) => o.dir)) return <ConDireccion opciones={opciones} clase={clase} pista={pista} disabled={disabled} onResponder={onResponder} />
  const cols = opciones.length >= 10 ? 'grid-cols-5' : opciones.length >= 7 ? 'grid-cols-4' : 'grid-cols-3'
  return (
    <div className={`grid gap-2 ${cols}`} data-opciones-bandas={opciones.length}>
      {opciones.map((op) => (
        <Pulsable
          key={op.id}
          onClick={() => onResponder(op.id)}
          disabled={disabled}
          data-opcion={op.id}
          data-pista={pista === op.id || undefined}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border-2 px-1 pb-2 pt-1.5 text-center transition-colors duration-200 disabled:opacity-50 ${
            pista === op.id ? 'border-fijate bg-fijate-suave text-fijate-tinta' : clase(op.id)
          }`}
        >
          <span aria-hidden className="h-1.5 w-8 rounded-full" style={{ background: op.color }} />
          <span className="whitespace-nowrap text-base font-semibold leading-tight">{op.label}</span>
          {op.detalle && <span className="whitespace-nowrap font-dato text-xs opacity-75">{op.detalle}</span>}
        </Pulsable>
      ))}
    </div>
  )
}

/** «¿Subió o bajó?»: una fila por banda (de graves a agudos) con sus dos botones. */
function ConDireccion({ opciones, clase, pista, disabled, onResponder }) {
  const bandas = []
  for (const o of opciones) {
    let b = bandas.find((x) => x.banda === o.banda)
    if (!b) bandas.push((b = { ...o, ops: [] }))
    b.ops.push(o)
  }
  return (
    <div className="flex flex-col gap-2" data-opciones-bandas={bandas.length}>
      {bandas.map((b) => (
        <div key={b.banda} className="flex items-center gap-2">
          <span aria-hidden className="h-10 w-2 shrink-0 rounded-full" style={{ background: b.color }} />
          <span className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="text-base font-semibold text-zinc-900">{b.label}</span>
            {b.detalle && <span className="whitespace-nowrap font-dato text-xs text-zinc-500">{b.detalle}</span>}
          </span>
          {b.ops.map((op) => (
            <Pulsable
              key={op.id}
              onClick={() => onResponder(op.id)}
              disabled={disabled}
              data-opcion={op.id}
              data-pista={pista === op.id || undefined}
              aria-label={`${b.label}: ${(op.texto ?? (op.dir === '+' ? 'Subió' : 'Bajó')).toLowerCase()}`}
              className={`flex min-h-12 w-24 items-center justify-center gap-1 rounded-2xl border-2 text-base font-semibold transition-colors duration-200 disabled:opacity-50 ${
                pista === op.id ? 'border-fijate bg-fijate-suave text-fijate-tinta' : clase(op.id)
              }`}
            >
              {op.texto ?? (
                <>
                  <span aria-hidden>{op.dir === '+' ? '▲' : '▼'}</span>
                  {op.dir === '+' ? 'Subió' : 'Bajó'}
                </>
              )}
            </Pulsable>
          ))}
        </div>
      ))}
    </div>
  )
}
