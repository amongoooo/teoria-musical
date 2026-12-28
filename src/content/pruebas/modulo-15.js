// Prueba rápida «¿Ya lo sabes?»: Producción 4 «Mezcla y máster» (módulo 15). 3 preguntas por lección (ver FORMATO.md).
import { MEZCLA, conDano, oye } from '../../theory/master.js'
import { elArchivo } from '../../theory/archivo.js'
import { DIRECTO, EN_GRUPOS, loopMapa, mapa } from '../../theory/buses.js'
import { BIEN, KIT, kit, loopKit } from '../../theory/kit.js'
import { REF, conProblema, suena } from '../../theory/referencias.js'
import { sinEfecto } from '../../theory/voz.js'
import { enSitio, loopMezcla } from '../../theory/mezcla.js'

const LEJOS = enSitio({ melodia: [0, 0.36] })
const LARGO = kit({ bombo: { golpe: 0.6, cola: 0.95 } })

export default {
  '15.1': [
    {
      pregunta: 'Un compás normal y otro con **un sonido movido**. **¿Qué pasó?**',
      sonidos: [loopMezcla(enSitio(), { despues: LEJOS, etiqueta: 'Antes y después' })],
      opciones: ['La melodía se alejó', 'La melodía se acercó', 'La caja se alejó', 'El bombo se acercó'],
      correcta: 0,
      mezcla: { antes: enSitio(), ahora: LEJOS },
      explicacion: 'Con menos volumen, la melodía se va **al fondo**. Lo demás no se movió.',
    },
    {
      pregunta: 'La voz no se entiende y el máster ya está cerca del techo. **¿Qué pruebas primero?**',
      opciones: ['Bajar lo que la tapa', 'Subir más la voz', 'Subir el máster', 'Ponerle reverb a la voz'],
      correcta: 0,
      explicacion: 'Antes de subir lo que falta, **baja lo que estorba**: se entiende igual y no pega en el techo.',
    },
    {
      pregunta: 'Los hats y una guitarra están a la **izquierda** y la mezcla se ladea. **¿Qué haces?**',
      opciones: ['Pasar uno a la derecha', 'Pasar el bombo a la derecha', 'Subir la guitarra', 'Bajar toda la mezcla'],
      correcta: 0,
      explicacion: 'Por cada cosa de un lado, algo que **pese parecido** del otro. El bombo sostiene desde el centro.',
    },
  ],
  '15.2': [
    {
      pregunta: 'Un compás normal y otro igual, pero el **bombo** suena más fuerte. Su fader **no se movió**. **¿Qué pasó?**',
      sonidos: [loopMapa(mapa(), { despues: mapa({ sale: { ...EN_GRUPOS, bombo: ['bateria', 'master'] } }), etiqueta: 'Antes y después' })],
      opciones: ['Llega por dos caminos', 'Salió de su bus', 'Su bus bajó', 'Su envío sale antes del fader'],
      correcta: 0,
      explicacion: 'Va por el bus **y** directo al Máster: dos copias iguales suman **6 dB**.',
    },
    {
      pregunta: 'La melodía baja hasta **desaparecer**, pero algo se queda. **¿De dónde sale su envío a la reverb?**',
      sonidos: [
        loopMapa(mapa({ sale: DIRECTO, manda: { melodia: 1.4 }, antes: true, cuarto: 'master' }), {
          despues: mapa({ sale: DIRECTO, sube: { melodia: -40 }, manda: { melodia: 1.4 }, antes: true, cuarto: 'master' }),
          cual: ['bombo', 'melodia'],
          etiqueta: 'Antes y después',
        }),
      ],
      opciones: ['Antes del fader', 'Después del fader'],
      correcta: 0,
      mezcla: { envio: { id: 'melodia', antes: true } },
      explicacion: 'Si la reverb se queda, la copia sale **antes** del fader. Después, se habría ido con ella.',
    },
    {
      pregunta: 'La batería entera suena a sonidos sueltos. **¿Dónde pones un compresor suave?**',
      opciones: ['En el bus de batería', 'En cada canal', 'Solo en el bombo', 'En el envío de la reverb'],
      correcta: 0,
      explicacion: 'En el bus escucha **la suma** y mueve a todos juntos.',
    },
  ],
  '15.3': [
    {
      pregunta: 'Un compás bien puesto y otro con **un problema**. **¿Qué le mueves al bombo?**',
      sonidos: [loopKit(BIEN, { cual: KIT, despues: LARGO, etiqueta: 'Bien y mal' })],
      opciones: ['Menos cola', 'Más golpe', 'Más volumen', 'Más cuerpo'],
      correcta: 0,
      mezcla: { kit: { id: 'bombo', antes: BIEN, ahora: LARGO } },
      explicacion: 'Sigue sonando cuando entra la caja. **Más corto**, caben los dos.',
    },
    {
      pregunta: 'En solo, tu bombo suena enorme. Con el 808 y los acordes, **desaparece**. **¿Qué pruebas primero?**',
      opciones: ['Darle más clic y menos cola', 'Subir su volumen', 'Ponerle más grave', 'Mandarlo a la reverb'],
      correcta: 0,
      explicacion: 'Abajo ya está el 808. El bombo se oye por su **clic**, arriba, donde nadie lo tapa.',
    },
    {
      pregunta: 'Tu bombo, tu caja y tus hats salen de tres paquetes y suenan a **tres lugares distintos**. **¿Qué los junta?**',
      opciones: ['Un cuarto corto en su bus', 'Un EQ en cada uno', 'Afinar los hats', 'Una reverb larga en el Máster'],
      correcta: 0,
      explicacion: 'Un poco del **mismo cuarto** para los tres, y parecen tocar juntos.',
    },
  ],
  '15.4': [
    {
      ...sinEfecto('eses'),
      pregunta: 'La misma frase, bien y mal. **¿Qué arreglas en la segunda?**',
      opciones: ['Las eses, con un de-esser', 'Lo grave, con un corte', 'El volumen, con un compresor', 'La distancia, con reverb'],
      correcta: 0,
      explicacion: 'Las **eses raspan**. El brillo las sube y nadie las cuida después.',
    },
    {
      pregunta: 'En tu canal va primero el compresor y luego el EQ que quita lo grave. En cada «p», **la voz se hunde**. **¿Qué haces?**',
      opciones: ['Pongo el corte antes del compresor', 'Comprimo más', 'Subo los agudos', 'Le pongo otra reverb'],
      correcta: 0,
      explicacion: 'El compresor oye **el soplo** de la «p» y baja todo. Quítaselo antes de que llegue.',
    },
    {
      pregunta: 'La voz suena bien sola, pero con el beat **no se entiende la letra**. **¿Qué pruebas primero?**',
      opciones: ['Bajarles un poco de 1 a 4 kHz a los acordes', 'Ponerle más reverb a la voz', 'Quitarle los agudos a la voz', 'Subir el bombo'],
      correcta: 0,
      explicacion: 'Ahí vive la letra. Un hueco **ancho y poco hondo** en los acordes le hace lugar sin subirla.',
    },
  ],
  '15.5': [
    {
      pregunta: 'Un compás en estéreo y el mismo en **una sola bocina**. **¿Quién se perdió?**',
      sonidos: [{ bufer: { id: 'junta', falla: 'melodia' }, etiqueta: 'Dos bocinas y una' }],
      opciones: ['La melodía', 'El 808', 'El bombo', 'Nadie'],
      correcta: 0,
      mezcla: { queda: { falla: 'melodia', dif: 1 } },
      explicacion: 'Tenía **un lado al revés** del otro: al juntarlos, se borran.',
    },
    {
      pregunta: 'Quieres abrir unos acordes **sin que se pierdan** en una bocina. **¿Qué haces?**',
      opciones: ['Los toco dos veces, una en cada lado', 'Copio la pista y volteo un lado', 'Copio la pista y retraso un lado', 'Les subo el volumen'],
      correcta: 0,
      explicacion: 'Dos tomas se parecen, pero **no son iguales**: al juntarse, siguen siendo dos.',
    },
    {
      pregunta: 'Tu coro ya está muy abierto y aun así **no se siente grande**. **¿Qué pruebas primero?**',
      opciones: ['Cerrar un poco el verso', 'Abrir también el 808', 'Voltear un lado del coro', 'Abrir más todo el coro'],
      correcta: 0,
      explicacion: 'Lo ancho se nota **por contraste**. El mismo coro crece si lo de antes estaba cerrado.',
    },
  ],
  '15.6': [
    {
      pregunta: 'Una canción terminada y luego **tu mezcla**, igual de fuertes. **¿Qué le pasa a la tuya?**',
      sonidos: [suena([REF, conProblema('melodia', 2)], 'Referencia y tuya')],
      opciones: ['La melodía quedó atrás', 'Le sobra grave', 'Le falta brillo', 'Está turbia'],
      correcta: 0,
      mezcla: { balance: conProblema('melodia', 2) },
      explicacion: 'En la referencia la melodía va adelante. En la tuya **hay que buscarla**.',
    },
    {
      pregunta: 'Pones una referencia al lado de tu mezcla. **¿Qué haces antes de compararlas?**',
      opciones: ['Las dejo igual de fuertes', 'Subo la mía hasta que gane', 'Le pongo mi mismo EQ', 'Copio su dibujo de frecuencias'],
      correcta: 0,
      explicacion: 'Lo más fuerte **siempre parece mejor**. Sin igualar el volumen, comparas otra cosa.',
    },
    {
      pregunta: 'En un coche, tu mezcla retumba. Pones la referencia en ese coche y **también retumba**. **¿Qué arreglas?**',
      opciones: ['Nada: es el coche', 'Le bajo al 808', 'Le corto los graves al Máster', 'Le subo a la melodía'],
      correcta: 0,
      explicacion: 'Ese coche infla el grave de **todas** las canciones. Si le bajas, en los demás lugares te faltará.',
    },
  ],
  '15.7': [
    {
      pregunta: 'Una mezcla y luego **su máster**, igual de fuertes. **¿Qué le pasó?**',
      sonidos: [oye([MEZCLA, conDano('golpe', 2)], 'Mezcla y máster')],
      opciones: ['Se murió el golpe', 'Le falta grave', 'Truena', 'Nada: quedó bien'],
      correcta: 0,
      mezcla: { master: [MEZCLA, conDano('golpe', 2)] },
      explicacion: 'El limitador aplastó **las puntas** del bombo y de la caja.',
    },
    {
      pregunta: 'Tu máster mide **−8 LUFS** y el de tu amigo **−14**. En una plataforma que empareja a −14, **¿qué pasa?**',
      opciones: ['Suenan casi igual de fuertes', 'El tuyo suena 6 dB más fuerte', 'El tuyo se corta', 'El de tu amigo sube a −8'],
      correcta: 0,
      explicacion: 'Al tuyo **le bajan 6 dB**. Lo que aplastaste para ganarlos se queda aplastado.',
    },
    {
      pregunta: 'El limitador trabaja muchísimo, y **solo cuando suena la caja**. **¿Qué haces?**',
      opciones: ['Bajo la caja en la mezcla', 'Le subo al empuje', 'Pongo otro limitador', 'Subo el techo a 0 dB'],
      correcta: 0,
      explicacion: 'Un solo sonido se come el espacio de todos. Eso se arregla **antes** del máster.',
    },
  ],
  '15.8': [
    {
      pregunta: 'Tu máster y luego **el archivo que salió**. **¿Qué le pasó?**',
      sonidos: [elArchivo('cortado', 2, 'Máster y archivo')],
      opciones: ['Le cortaron el final', 'Lo comprimieron de más', 'Le falta un canal', 'Nada: salió bien'],
      correcta: 0,
      mezcla: { archivo: { que: 'cortado', dif: 2 } },
      explicacion: 'El último golpe se calla de tajo. En FL Studio, deja la cola con **Tail**.',
    },
    {
      pregunta: 'Solo tienes tu canción en un **MP3 de 128**. La conviertes a **WAV** y la subes. **¿Qué ganaste?**',
      opciones: ['Nada: solo pesa más', 'Recuperó los agudos', 'Ahora es de 24 bits de verdad', 'La plataforma ya no la comprime'],
      correcta: 0,
      explicacion: 'Lo que el MP3 tiró **no regresa**. Hay que volver a exportarla desde el proyecto.',
    },
    {
      pregunta: 'Grabas una canción que escribió **alguien más**. **¿De quién es cada cosa?**',
      opciones: ['La grabación es tuya; la canción, no', 'Las dos son tuyas', 'Ninguna es tuya', 'La canción es tuya; la grabación, no'],
      correcta: 0,
      explicacion: 'La **canción** (letra y melodía) y la **grabación** son dos cosas, cada una con su dueño.',
    },
  ],
}
