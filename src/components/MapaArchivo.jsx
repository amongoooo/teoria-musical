import { useEffect, useRef } from 'react'
import { COLUMNAS, FILAS, dibujoSalio } from '../theory/archivo.js'
import { contorno } from '../theory/cortes.js'
import { useRaya } from './Cadena.jsx'

const [AN, AL] = [680, 304]

/**
 * EL MAPA DE UN ARCHIVO (S58, P4.8): arriba lo agudo, abajo lo grave; en coral lo que se quedó y en oro lo que se tiró. `mapa` =
 * { nivel, tirado } (`comparar` de theory/archivo.js) · solo: nada más lo tirado · donde(): la vuelta que suena (0–1).
 */
export default function MapaArchivo({ mapa, solo = false, donde, nombre, alto = AL, className = '' }) {
  const lienzo = useRef(null)
  const raya = useRaya(donde, (n, v) => (n.style.left = `${(v * 100).toFixed(1)}%`))
  useEffect(() => {
    const pintar = () => {
      const g = lienzo.current?.getContext('2d')
      if (!g) return
      const estilo = getComputedStyle(document.documentElement)
      const colores = ['--color-produccion', '--color-fijate'].map((c) => estilo.getPropertyValue(c).trim())
      const [w, h] = [AN / COLUMNAS, alto / FILAS]
      g.clearRect(0, 0, AN, alto)
      mapa.nivel.forEach((v, i) => {
        const fuera = mapa.tirado[i]
        if (v <= 0.02 || (solo && !fuera)) return
        g.fillStyle = colores[fuera]
        g.globalAlpha = 0.18 + 0.82 * v
        g.fillRect(Math.floor(i / FILAS) * w, alto - ((i % FILAS) + 1) * h, w - 1.5, h - 1.5)
      })
    }
    pintar()
    // El lienzo no se entera solo de que cambió el tema.
    const mira = new MutationObserver(pintar)
    mira.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => mira.disconnect()
  }, [mapa, solo, alto])
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <canvas ref={lienzo} width={AN} height={alto} role={nombre ? 'img' : undefined} aria-label={nombre} aria-hidden={nombre ? undefined : true} className="block w-full" data-mapa-archivo />
      {donde && <i ref={raya} aria-hidden className="absolute inset-y-0 w-0.5 bg-zinc-800" style={{ opacity: 0 }} />}
    </div>
  )
}

/** Lo que le pasó a un archivo, en la respuesta: en oro, lo que ya no está; o, si quedó de un lado, lo que sale por cada bocina. */
export function ArchivoChico({ valores: { que, dif } }) {
  const x = dibujoSalio(que, dif)
  if (!x.lados)
    return (
      <div data-archivo-chico={que}>
        <MapaArchivo mapa={x} alto={560} />
      </div>
    )
  const alturas = contorno(x.onda, 30)
  return (
    <svg viewBox="0 0 90 90" className="block w-full" data-archivo-chico={que} aria-hidden>
      {x.lados.map((k, j) => (
        <g key={j}>
          {alturas.map((v, i) => {
            const h = Math.max(1, v * k * 36)
            return <rect key={i} x={12 + i * 2.6} y={22 + j * 45 - h / 2} width="1.9" height={h} style={{ fill: j ? 'var(--color-fijate)' : 'var(--color-produccion)' }} />
          })}
          <text x="1" y={26 + j * 45} fontSize="11" fontWeight="600" style={{ fill: 'var(--color-zinc-700)' }}>
            {j ? 'D' : 'I'}
          </text>
        </g>
      ))}
    </svg>
  )
}
