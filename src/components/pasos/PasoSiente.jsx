import { acentoLeccion } from '../../content/index.js'
import BotonSonido from '../BotonSonido.jsx'
import { pedirGenero } from '../../progress/historia.js'
import { rutas } from '../../router.js'
import { tinta } from '../../ui/color.js'
import Pulsable from '../../ui/Pulsable.jsx'
import { Pasillo } from '../LaEscena.jsx'
import { LineaSuena } from '../LaLinea.jsx'
import { MotivoSuena } from '../Motivo.jsx'
import { MapaSuena } from '../Silueta.jsx'
import Nota from './Nota.jsx'

/** Tarjeta "¿Qué se siente?": conecta el concepto con la emoción que produce. Un lado con `mapa` (P5.1) suena por partes, con su silueta; con `linea` (M3.2), con el dibujo de su melodía; con `motivo` (M3.3), sus compases. `escena: 'puerta'` (A4.5): el dibujo de una puerta cerrada, arriba. `frase` (P5.5): de qué trata lo que suena, arriba. `historia: { genero, texto }` (P3.12): botón a la ficha de ese género. */
export default function PasoSiente({ paso, leccionId }) {
  const color = acentoLeccion(leccionId)
  return (
    <div className="flex flex-col gap-6">
      {paso.escena === 'puerta' && <Pasillo cerrada />}
      {paso.frase && <p className="text-2xl font-bold leading-snug">{paso.frase}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {paso.lados.map((lado) => (
          <section key={lado.etiqueta} className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-5">
            <h3 className="font-titulo text-2xl font-bold tracking-tight">{lado.etiqueta}</h3>
            <p className="text-lg font-medium text-zinc-800">{lado.emociones}</p>
            <p className="text-base text-zinc-500">{lado.ejemplos}</p>
            {lado.sonido && <BotonSonido sonido={lado.sonido} ver color={color} className="-mx-2 mt-1" />}
            {lado.mapa && <MapaSuena {...lado.mapa} color={color} />}
            {lado.linea && <LineaSuena {...lado.linea} />}
            {lado.motivo && <MotivoSuena {...lado.motivo} />}
          </section>
        ))}
      </div>

      {paso.nota && <Nota titulo="En producción">{paso.nota}</Nota>}
      {paso.historia && (
        <Pulsable href={rutas.historia()} onClick={() => pedirGenero(paso.historia.genero)} data-a-historia className="grid min-h-12 place-items-center rounded-2xl border border-zinc-200 bg-white px-5 text-base font-semibold" style={{ color: tinta(color) }}>
          {paso.historia.texto}
        </Pulsable>
      )}
    </div>
  )
}
