import { useEffect, useState } from 'react'
import Pulsable from '../../ui/Pulsable.jsx'
import { Instruccion } from './PuntoFiltro.jsx'

/** Las lecciones en las que se dijo que no hay audífonos: lo que se contesta de oído por lados se salta. */
export const sinLados = new Set()

/** En lugar de una pregunta que pide audífonos: se puede seguir, o decir que ya los trae. `texto` = [título, explicación]. */
export function SinAudifonos({ texto: [titulo, texto], leccionId, onYa, setAccion, siguiente }) {
  useEffect(() => {
    setAccion({ label: 'Continuar', avanza: true, flotante: true, onClick: siguiente })
  }, [setAccion, siguiente])
  return (
    <div className="flex flex-col items-start gap-4 rounded-3xl border border-zinc-200 bg-white p-5" data-escena="sin-audifonos">
      <Instruccion texto={titulo} />
      <p className="text-base leading-relaxed text-zinc-600">{texto}</p>
      <Pulsable
        data-ya-tengo
        onClick={() => {
          sinLados.delete(leccionId)
          onYa()
        }}
        className="min-h-12 rounded-2xl border border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-800"
      >
        Ya los traigo
      </Pulsable>
    </div>
  )
}

/** Una pregunta que pide audífonos (`paso.audifonos`, P4.5): lleva abajo «No traigo audífonos», que la salta sin contar. */
export function PideAudifonos({ Paso, ...props }) {
  const { paso, leccionId } = props
  const [salta, setSalta] = useState(sinLados.has(leccionId))
  if (salta) return <SinAudifonos {...props} texto={paso.audifonos} onYa={() => setSalta(false)} />
  return (
    <Paso
      {...props}
      pie={
        <Pulsable
          data-sin-audifonos
          onClick={() => {
            sinLados.add(leccionId)
            setSalta(true)
          }}
          className="min-h-12 rounded-2xl border-2 border-dashed border-zinc-300 px-5 text-base font-semibold text-zinc-500"
        >
          No traigo audífonos
        </Pulsable>
      }
    />
  )
}
