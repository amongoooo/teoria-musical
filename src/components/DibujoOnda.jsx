import { useMemo } from 'react'
import Dibujo808 from './Dibujo808.jsx'
import DibujoCanto from './DibujoCanto.jsx'
import { DibujoCorte } from './OndaSample.jsx'
import DibujoCaida from './DibujoCaida.jsx'
import DibujoEnvolvente from './DibujoEnvolvente.jsx'
import { ResumenFm } from './DibujoFm.jsx'
import DibujoFiltro from './DibujoFiltro.jsx'
import DibujoLfo from './DibujoLfo.jsx'
import { ResumenTabla } from './DibujoTabla.jsx'
import { DibujoCambio } from './MapaAfinar.jsx'
import { DibujoPartes } from './CartasRetrato.jsx'
import { DibujoTramos } from './Franjas.jsx'
import Portada from './Portadas.jsx'
import Silueta from './Silueta.jsx'
import DibujoVoces from './DibujoVoces.jsx'
import { prendido } from '../theory/lfo.js'
import { de808, es808 } from '../theory/ocho.js'
import { BARRAS, altoBarra, dibujoOnda, esRuido, recetaDe } from '../theory/ondas.js'

/**
 * LA ONDA dibujada (P3.1, theory/ondas.js) y, con `receta`, sus 16 barras debajo: la primera, oscura = la nota; las demás,
 * los armónicos en el color del área.
 *  - valores: { forma, ancho } o { barras } · vueltas: cuántas se ven (más aguda = más vueltas)
 *  - { capas } (P3.2): las voces de cada oscilador (DibujoVoces) o, con `crudo`, su suma
 *  - { filtro } (P3.3): la curva del filtro y lo que deja pasar (DibujoFiltro)
 *  - { env } (P3.4): cómo entra, se queda y se va (DibujoEnvolvente)
 *  - { filtro.mueve } y { caida } (P3.5): el camino del filtro y la altura que cae
 *  - { lfo } (P3.6): lo que se mueve sin parar (DibujoLfo; `lfo.ver` = los tiempos que se ven)
 *  - { tabla } (P3.7): la hoja en la que está o, si se mueve, de cuál a cuál (DibujoTabla)
 *  - { fm } (P3.8): la pareja con sus barras o, si su cantidad se mueve, el camino (DibujoFm)
 *  - { canto } (P3.10): una línea cantada (DibujoCanto)
 *  - { corte } (P3.11): un pedazo de un sample; en oro, lo que le pasa (OndaSample)
 *  - { cambio } (P3.12): cuánto cambiaron la nota y el tempo de un sample (MapaAfinar)
 *  - { partes } (P3.13): qué carta de un sonido cambió, antes y después (CartasRetrato)
 *  - { tramos } (P4.5): qué tan ancha está una canción en cada tramo (Franjas)
 *  - { portada } (P4.8): una portada del tamaño en que se ve en una lista (Portadas)
 *  - { silueta } (P5.1): la forma de una canción (Silueta)
 *  - un 808 (P3.9): su onda de principio a fin (Dibujo808)
 *  - otra: otra onda detrás, punteada en gris (la meta de S18) · chica: para la tarjeta de la respuesta
 */
export default function DibujoOnda(props) {
  if (props.valores.corte) return <DibujoCorte corte={props.valores.corte} color={props.color} />
  if (props.valores.cambio) return <DibujoCambio cambio={props.valores.cambio} color={props.color} />
  if (props.valores.partes) return <DibujoPartes partes={props.valores.partes} color={props.color} />
  if (props.valores.portada) return <Portada que={props.valores.portada} />
  if (props.valores.silueta) return <Silueta mapa={props.valores.silueta} color={props.color} />
  if (props.valores.tramos) return <DibujoTramos tramos={props.valores.tramos} color={props.color} />
  if (props.valores.canto) return <DibujoCanto canto={props.valores.canto} color={props.color} chica={props.chica} />
  if (props.valores.tabla) return <ResumenTabla onda={props.valores} color={props.color} />
  if (props.valores.fm) return <ResumenFm {...props} />
  // Lo que mueve la envolvente (P3.5): el filtro o la altura.
  const { filtro, caida, lfo } = props.valores
  if (lfo?.ver || prendido(lfo)) return <DibujoLfo lfo={lfo} corte={filtro?.corte} {...lfo.ver} color={props.color} chica={props.chica} />
  if (es808(props.valores)) return <Dibujo808 ocho={de808(props.valores)} color={props.color} chica />
  if (caida) return <DibujoCaida caida={caida} color={props.color} chica={props.chica} />
  if (filtro?.mueve) return <DibujoEnvolvente env={filtro.mueve} corte={filtro.corte} color={props.color} chica={props.chica} />
  // Con envolvente (P3.4): la forma de la nota en el tiempo.
  if (props.valores.env) return <DibujoEnvolvente env={props.valores.env} color={props.color} chica={props.chica} />
  // Con filtro (P3.3): su curva y los armónicos que deja pasar.
  if (props.valores.filtro) return <DibujoFiltro valores={props.valores} color={props.color} chica={props.chica} />
  // Varias capas (P3.2): sus voces separadas. Con `crudo` (dos iguales), la suma de sus formas, a su altura.
  return props.valores.capas && !props.valores.crudo ? <DibujoVoces {...props} /> : <Forma {...props} />
}

function Forma({ valores, color = 'var(--color-produccion)', vueltas = 2, receta = false, otra = null, chica = false, apagada = false }) {
  const W = chica ? 120 : 300
  const H = chica ? 52 : 110
  const clave = JSON.stringify(valores)
  const trazo = useMemo(() => camino(JSON.parse(clave), vueltas, W, H), [clave, vueltas, W, H])
  const barras = receta && !esRuido(valores) ? recetaDe(valores) : null
  const id = valores.capas ? 'suma' : valores.barras ? 'propia' : valores.forma
  return (
    <div className="flex flex-col gap-1.5" data-dibujo-onda={id} aria-hidden>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full rounded-xl bg-zinc-50">
        <line x1="6" x2={W - 6} y1={H / 2} y2={H / 2} strokeWidth="1.5" style={{ stroke: 'var(--color-zinc-200)' }} />
        {otra && <path d={camino(otra, vueltas, W, H)} fill="none" strokeWidth="2.5" strokeDasharray="4 4" strokeLinejoin="round" style={{ stroke: 'var(--color-zinc-400)' }} />}
        <path d={trazo} data-trazo fill="none" strokeWidth={chica ? 2.5 : esRuido(valores) ? 2 : 3.5} strokeLinejoin="round" strokeLinecap="round" style={{ stroke: apagada ? 'var(--color-zinc-300)' : color, transition: 'stroke 200ms' }} />
      </svg>
      {barras && (
        <svg viewBox={`0 0 ${W} ${chica ? 30 : 48}`} className="h-auto w-full" data-receta>
          {barras.map((a, i) => {
            const c = (W - 8) / BARRAS
            const h = altoBarra(a) * (chica ? 28 : 46)
            return <rect key={i} x={4 + i * c + c * 0.14} y={(chica ? 30 : 48) - Math.max(1.5, h)} width={c * 0.72} height={Math.max(1.5, h)} rx="1.5" style={{ fill: a < 0.001 ? 'var(--color-zinc-300)' : i ? color : 'var(--color-zinc-900)' }} />
          })}
        </svg>
      )}
    </div>
  )
}

function camino(v, vueltas, W, H) {
  const n = 300
  // La suma cabe a la mitad: dos iguales la llenan y una volteada la deja en cero.
  const y = v.capas
    ? v.capas.map((c) => dibujoOnda(c, vueltas, n).map((x) => (x * (c.nivel ?? 1)) / 2)).reduce((a, b) => a.map((x, i) => x + b[i]))
    : dibujoOnda(v, vueltas, n)
  return y.map((x, i) => `${i ? 'L' : 'M'}${(6 + ((W - 12) * i) / n).toFixed(1)} ${(H / 2 - x * (H / 2 - 9)).toFixed(1)}`).join('')
}
