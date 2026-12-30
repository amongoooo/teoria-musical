import { useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import BotonSonido from '../BotonSonido.jsx'
import { CirculoSonoro } from '../CirculoQuintas.jsx'
import Fichas from './Fichas.jsx'
import LetraAnalizada from '../LetraAnalizada.jsx'
import MapaBandas from '../MapaBandas.jsx'
import MapaCanales from '../MapaCanales.jsx'
import MapaFunciones from '../MapaFunciones.jsx'
import PianoRoll, { conIds } from '../PianoRoll.jsx'
import { EjemplosSobre } from '../SobreAcorde.jsx'
import { TarjetasLinea } from '../LaLinea.jsx'
import { TarjetasMotivo } from '../Motivo.jsx'
import { EscenaSuena } from '../LaEscena.jsx'
import Rejilla from '../Rejilla.jsx'
import Rich from '../Rich.jsx'
import Nota from './Nota.jsx'
import CurvasFiltro from '../CurvasFiltro.jsx'
import { CurvasCompresor } from '../Compresor.jsx'
import Envolvente from '../Envolvente.jsx'
import ManoSola from '../ManoSola.jsx'
import Granos from '../Granos.jsx'
import Relojes from '../Relojes.jsx'
import EntrePuntos from '../EntrePuntos.jsx'
import Escalones from '../Escalones.jsx'
import { MapaSuena } from '../Silueta.jsx'
import { ArcoSuena } from '../ElArco.jsx'
import { ARCOS, PARTES_ARCO } from '../../theory/arco.js'
import LoQueQuita from '../LoQueQuita.jsx'
import NotaOForma from '../NotaOForma.jsx'
import RecetasEncimadas from '../RecetasEncimadas.jsx'
import EscaleraArmonicos from '../EscaleraArmonicos.jsx'
import PartesReverb from '../PartesReverb.jsx'
import QuienEscucha from '../QuienEscucha.jsx'

/** Paso de explicación: párrafos, una letra analizada (colores de rima, esquema, sílabas), Piano Roll de ejemplo, círculo de quintas, mapa de funciones (T · S · D), rejilla de compases (blues), mapa de bandas (P2.2), mapa de canales (P2.3), curvas de filtro que suenan (P2.2), curvas del compresor (P2.4), el golpe y la cola (P2.6), las partes de una reverb (P2.7), la escalera de armónicos (P2.9), quién escucha a quién en un sidechain (P2.10), la perilla que se gira sola (P2.11), los granos de un sample estirado (P3.12), los tres relojes de los LUFS y el pico real (P4.7), los escalones de guardar con pocos bits (P4.8), mapas de canciones que suenan (P5.1), sus arcos (P5.2), fichas que suenan y botones de sonido opcionales, y una nota al pie. */
export default function PasoTexto({ paso, leccionId }) {
  const [notasRoll] = useState(() => (paso.roll ? conIds(paso.roll.notas) : null))
  const color = acentoLeccion(leccionId)
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 text-lg leading-relaxed text-zinc-600">
        {paso.parrafos?.map((p, i) => (
          <p key={i}>
            <Rich>{p}</Rich>
          </p>
        ))}
      </div>

      {paso.letra && <LetraAnalizada letra={paso.letra} />}

      {paso.roll && <PianoRoll roll={paso.roll} notas={notasRoll} color={color} />}

      {paso.circulo && <CirculoSonoro circulo={paso.circulo} color={color} />}

      {paso.funciones && <MapaFunciones funciones={paso.funciones} color={color} />}

      {paso.rejilla && <Rejilla rejilla={paso.rejilla} color={color} />}

      {paso.bandas && <MapaBandas bandas={paso.bandas} />}

      {paso.canales && <MapaCanales canales={paso.canales} />}

      {paso.curvas && <CurvasFiltro curvas={paso.curvas} color={color} />}

      {paso.compresor && <CurvasCompresor curvas={paso.compresor} color={color} />}

      {paso.envolvente && <Envolvente color={color} />}

      {paso.partes && <PartesReverb color={color} />}
      {paso.armonicos && <EscaleraArmonicos color={color} receta={paso.armonicos === true ? null : paso.armonicos} />}
      {paso.mano && <ManoSola color={color} />}
      {paso.notaOForma && <NotaOForma color={color} />}
      {paso.quita && <LoQueQuita color={color} />}
      {paso.granos && <Granos color={color} />}
      {paso.relojes && <Relojes color={color} />}
      {paso.puntos && <EntrePuntos color={color} />}
      {paso.escalones && <Escalones color={color} />}
      {paso.sobre && <EjemplosSobre ejemplos={paso.sobre} />}
      {paso.lineas && <TarjetasLinea lineas={paso.lineas} />}
      {paso.motivos && <TarjetasMotivo motivos={paso.motivos} />}
      {paso.mapas && (
        <div className="grid gap-3 sm:grid-cols-2">
          {paso.mapas.map(({ nombre, texto, ...mapa }) => (
            <section key={nombre} className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-4">
              <h3 className="font-titulo text-xl font-bold tracking-tight">{nombre}</h3>
              <p className="text-base leading-snug text-zinc-600">{texto}</p>
              <MapaSuena {...mapa} color={color} />
            </section>
          ))}
        </div>
      )}
      {paso.arcos && (
        <div className="grid gap-3 sm:grid-cols-2">
          {paso.arcos.map((id) => (
            <section key={id} className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-4">
              <h3 className="font-titulo text-xl font-bold tracking-tight">{ARCOS[id].nombre}</h3>
              <p className="text-base leading-snug text-zinc-600">{ARCOS[id].texto}</p>
              <ArcoSuena es={PARTES_ARCO} altos={ARCOS[id].altos} compases={1} color={color} />
            </section>
          ))}
        </div>
      )}
      {paso.escena && <EscenaSuena {...paso.escena} />}
      {paso.encimadas && <RecetasEncimadas color={color} />}
      {paso.llave && <QuienEscucha color={color} />}

      {paso.fichas && <Fichas fichas={paso.fichas} />}

      {paso.sonidos?.length > 0 && (
        <div className="grid gap-3">
          {paso.sonidos.map((s, i) => (
            <BotonSonido key={i} sonido={s} ver color={color} />
          ))}
        </div>
      )}

      {paso.nota && <Nota>{paso.nota}</Nota>}
    </div>
  )
}
