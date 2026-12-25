// Banco de la prueba rápida «¿Ya lo sabes?» — Producción 3 «Sound design» (3 preguntas por lección).
import { enCinta } from '../../theory/afinar.js'
import { con, unisono } from '../../theory/capas.js'
import { conEnv, loopEnv } from '../../theory/envolvente.js'
import { cartas, frasePreset, ondaDe } from '../../theory/preset.js'
import { filtrada } from '../../theory/filtro.js'
import { conLfo, loopLfo } from '../../theory/lfo.js'
import { conCamino } from '../../theory/mueve.js'
import { notaOnda } from '../../theory/ondas.js'
import { CAMPANA, conCaidaFm, conFm, loopFm, notaFm } from '../../theory/fm.js'
import { FRASE_CANTO, LEAD_CANTO, loopCanto } from '../../theory/duo.js'
import { ENTERO, SIN, con808, nota808Sola } from '../../theory/ocho.js'
import { corteCon } from '../../theory/samples.js'
import { conTabla, conViaje, loopTabla } from '../../theory/tabla.js'

export default {
  '13.1': [
    {
      pregunta: 'Escucha. **¿Qué onda es?**',
      sonidos: [notaOnda('cuadrada', { nota: 'A3', duracion: 1.8, etiqueta: 'Escuchar' })],
      opciones: ['Seno', 'Triángulo', 'Cuadrada', 'Sierra'],
      ordenFijo: true,
      correcta: 2,
      onda: { forma: 'cuadrada' },
      explicacion: '**Cuadrada**: solo armónicos impares, y fuertes. Por eso suena hueca.',
    },
    {
      pregunta: 'A una **sierra** le quitas todos los armónicos **pares**. **¿Qué te queda?**',
      opciones: ['Una cuadrada', 'Un seno', 'Ruido blanco', 'Otra sierra, una octava arriba'],
      correcta: 0,
      explicacion: 'La cuadrada lleva los mismos **impares** que la sierra, sin los pares.',
    },
    {
      pregunta: '¿Por qué el **ruido** no tiene nota?',
      opciones: ['Porque nunca se repite', 'Porque solo lleva agudos', 'Porque suena muy bajito', 'Porque es una sola frecuencia'],
      correcta: 0,
      explicacion: 'La nota sale de una vuelta que **se repite**. El ruido no repite nada.',
    },
  ],
  '13.2': [
    {
      pregunta: 'Primero sola, luego con otra sierra encima. **¿Qué le sumaron?**',
      sonidos: [notaOnda('sierra', { duracion: 1.4, etiqueta: 'Sin sumar' }), notaOnda(con({ octava: 1 }), { duracion: 1.8, etiqueta: 'Con la suma' })],
      opciones: ['Una octava arriba', 'Una quinta', 'La misma nota, desafinada', 'Una octava abajo'],
      correcta: 0,
      onda: con({ octava: 1 }),
      explicacion: '**Una octava arriba**: más brillo, y se sigue oyendo una sola nota.',
    },
    {
      pregunta: 'Dos sierras en la misma nota, a **12 cents**. ¿Por qué suena así?',
      sonidos: [notaOnda(unisono(2, 12), { duracion: 3, etiqueta: 'Escuchar' })],
      opciones: ['A ratos se suman y a ratos se borran', 'Una está una octava arriba', 'Tiene un delay', 'Alguien le mueve el volumen'],
      correcta: 0,
      explicacion: 'Una va un poquito más rápido que la otra. Ese ir y venir es el **latido**.',
    },
    {
      pregunta: 'Tu bajo tiene **unísono de 7 voces** y pierde fuerza a ratos. **¿Qué haces?**',
      opciones: ['Dejar una sola voz en el grave', 'Subirle el volumen', 'Ponerle más voces', 'Separar más las voces'],
      correcta: 0,
      explicacion: 'En el grave el latido es muy lento. **Una voz abajo** y lo ancho arriba.',
    },
  ],
  '13.3': [
    {
      pregunta: 'Antes y después. **¿Qué se movió en el filtro?**',
      sonidos: [notaOnda(filtrada({ corte: 1100 }), { duracion: 1.6, etiqueta: 'Antes' }), notaOnda(filtrada({ corte: 1100, reso: 0.95 }), { duracion: 1.6, etiqueta: 'Después' })],
      opciones: ['Subió la resonancia', 'Se abrió el corte', 'Se cerró el corte', 'Cambió la nota'],
      correcta: 0,
      onda: filtrada({ corte: 1100, reso: 0.95 }),
      explicacion: 'Hay un pico justo en el corte: eso es la **resonancia**.',
    },
    {
      pregunta: 'Cierras un **pasa-bajos** sobre una sierra hasta dejar solo la nota. **¿A qué se parece?**',
      opciones: ['A un seno', 'A una cuadrada', 'A ruido', 'A la misma sierra, más aguda'],
      correcta: 0,
      explicacion: 'Sin armónicos, lo que queda es un **seno**.',
    },
    {
      pregunta: 'Tu sinte suena bien abajo, pero **las notas agudas se apagan**. ¿Qué haces?',
      opciones: ['Que el corte siga a la nota', 'Subirle la resonancia', 'Cambiar a un pasa-altos', 'Cerrar más el filtro'],
      correcta: 0,
      explicacion: 'Con el corte quieto, las agudas quedan **del lado que se quita**. Si sube con la nota, todas brillan igual.',
    },
  ],
  '13.4': [
    {
      pregunta: 'Antes y después. **¿Qué parte de la envolvente cambió?**',
      sonidos: [loopEnv('golpes', conEnv({ a: 0.005, d: 0.3, s: 0.8, r: 0.08 }), { etiqueta: 'Antes' }), loopEnv('golpes', conEnv({ a: 0.005, d: 0.3, s: 0.8, r: 2 }), { etiqueta: 'Después' })],
      opciones: ['El release', 'El ataque', 'El decay', 'El sustain'],
      correcta: 0,
      onda: conEnv({ a: 0.005, d: 0.3, s: 0.8, r: 2 }),
      explicacion: 'Sigue sonando **después** de soltar la tecla: eso es el **release**.',
    },
    {
      pregunta: 'Tienes el **sustain al 100 %** y mueves el **decay**. ¿Qué pasa?',
      opciones: ['Nada', 'La nota entra más lento', 'La nota se queda sonando al soltar', 'La nota se apaga sola'],
      correcta: 0,
      explicacion: 'El decay es lo que tarda en **bajar** al sustain. Si el sustain está hasta arriba, no hay a dónde bajar.',
    },
    {
      pregunta: 'Tu bajo hace un **clic** al empezar y al terminar cada nota. **¿Qué haces?**',
      opciones: ['Darle unos milisegundos de ataque y de release', 'Bajarle el volumen', 'Subirle el sustain', 'Darle medio segundo de ataque'],
      correcta: 0,
      explicacion: 'Truena porque aparece y se corta **de golpe**. Con 5 a 20 ms en cada orilla se quita y sigue pegando.',
    },
  ],
  '13.5': [
    {
      pregunta: 'Escucha cada nota. **¿Qué está moviendo la envolvente?**',
      sonidos: [loopEnv('grave', conCamino({ a: 0.12, d: 0.4, s: 0.05, r: 0.1, cant: 4 }), { etiqueta: 'Escuchar' })],
      opciones: ['El corte del filtro', 'El volumen', 'La altura', 'La resonancia'],
      correcta: 0,
      onda: conCamino({ a: 0.12, d: 0.4, s: 0.05, r: 0.1, cant: 4 }),
      explicacion: 'Tapada, brillante y tapada otra vez, con la misma nota: es el **filtro**.',
    },
    {
      pregunta: 'Le pones una envolvente al corte, le das **toda la cantidad** y no cambia nada. **¿Qué revisas primero?**',
      opciones: ['Que el corte no esté ya abierto', 'Que el release sea largo', 'Que la nota sea aguda', 'Que haya suficiente volumen'],
      correcta: 0,
      explicacion: 'Si el corte ya deja pasar todo, **no hay a dónde subir**. Ciérralo y la envolvente se oye.',
    },
    {
      pregunta: 'Quieres hacer un **bombo** con un seno grave. **¿Qué mueves con la envolvente?**',
      opciones: ['La altura, con una caída muy rápida', 'La altura, con una caída lenta', 'El filtro, con mucho ataque', 'Solo el volumen'],
      correcta: 0,
      explicacion: 'Una caída de unos **30 a 150 ms** se oye como un golpe. Si es más lenta, suena a láser.',
    },
  ],
  '13.6': [
    {
      pregunta: 'Un bajo de una sola nota larga. **¿Qué mueve al filtro?**',
      sonidos: [loopLfo('contar', conLfo({ hz: 8 / 3, filtro: 4 }), { etiqueta: 'Escuchar' })],
      opciones: ['Un LFO a dos vueltas por tiempo', 'Un LFO a una vuelta por tiempo', 'Una envolvente, una vez por nota', 'La fuerza con la que se toca'],
      correcta: 0,
      onda: conLfo({ hz: 8 / 3, filtro: 4, ver: { tiempo: 0.75, tiempos: 4 } }),
      explicacion: 'Se abre **dos veces entre pulso y pulso**, sin que la nota vuelva a sonar: es un LFO en **1/8**.',
    },
    {
      pregunta: 'Tu vibrato suena a **sirena**. **¿Qué haces?**',
      opciones: ['Bajarle la cantidad y que entre tarde', 'Subirle la velocidad', 'Mandarlo al filtro', 'Ponerlo a tempo'],
      correcta: 0,
      explicacion: 'Un vibrato que canta mueve **menos de un semitono** y aparece cuando la nota ya está firme.',
    },
    {
      pregunta: 'Quieres que las notas **fuertes** suenen más **brillantes**. **¿Qué conectas?**',
      opciones: ['La fuerza al filtro', 'El LFO al filtro', 'La fuerza a la altura', 'La envolvente al volumen'],
      correcta: 0,
      explicacion: 'La **fuente** es la fuerza y el **destino** es el corte del filtro, que es el brillo.',
    },
  ],
  '13.7': [
    {
      pregunta: 'Una sola nota larga. **¿Qué le pasa al timbre?**',
      sonidos: [loopTabla('quieta', conViaje(['sierra', 'cuadrada'], { de: 0, a: 1, t: 2.4 }), { etiqueta: 'Escuchar' })],
      opciones: ['Pasa de sierra a cuadrada', 'Un filtro le quita el brillo', 'Pasa de sierra a seno', 'Baja de volumen'],
      correcta: 0,
      onda: conViaje(['sierra', 'cuadrada'], { de: 0, a: 1, t: 2.4 }),
      explicacion: 'Se vuelve **hueca** sin perder brillo: la **posición** avanzó hasta otra onda.',
    },
    {
      pregunta: 'Un bajo se queda en una vocal. **¿Cuál dice?**',
      sonidos: [loopTabla('quieta', conTabla('voz', 1), { etiqueta: 'Escuchar' })],
      opciones: ['A', 'O', 'I', 'U'],
      ordenFijo: true,
      correcta: 2,
      onda: conTabla('voz', 1),
      explicacion: 'La **I** tiene una montaña muy grave y otra muy aguda, sin casi nada en medio.',
    },
    {
      pregunta: 'Tu pad con wavetable **distrae**. **¿Qué haces?**',
      opciones: ['Que recorra un pedacito, más lento', 'Que recorra la tabla entera', 'Ponerlo a saltos', 'Subirle la velocidad al LFO'],
      correcta: 0,
      explicacion: 'Un fondo se mueve **poco y despacio**. Recorrer toda la tabla llama la atención.',
    },
  ],

  '13.8': [
    {
      pregunta: 'Una onda **mueve** a otra. **¿Qué proporción suena?**',
      sonidos: [notaFm(conFm(3.5, 0.32), { etiqueta: 'Escuchar' })],
      opciones: ['Entera', 'Partida', 'Ninguna: es un seno', 'Ninguna: es ruido'],
      correcta: 1,
      onda: conFm(3.5, 0.32),
      explicacion: '**Partida**: sus barras caen entre los armónicos y suena a **metal**.',
    },
    {
      pregunta: 'En esta campana de FM, **¿qué hace la cantidad en cada nota?**',
      sonidos: [loopFm('campana', conCaidaFm(3.5, { de: 0.5, a: 0.02, t: 1.8 }, CAMPANA), { etiqueta: 'Escuchar' })],
      opciones: ['Sube', 'Se queda quieta', 'Cae poco a poco', 'Va y viene'],
      correcta: 2,
      onda: conCaidaFm(3.5, { de: 0.5, a: 0.02, t: 1.8 }, CAMPANA),
      explicacion: 'El golpe es brillante y luego queda redonda: la cantidad **cae** con su envolvente.',
    },
    {
      pregunta: 'Tu piano de FM **suena a órgano**. **¿Qué haces?**',
      opciones: ['Que la cantidad caiga pronto en cada nota', 'Subir la cantidad', 'Usar una proporción partida', 'Alargar el ataque'],
      correcta: 0,
      explicacion: 'Al órgano le falta el **martillo**: un golpe brillante que se apaga enseguida.',
    },
  ],

  '13.9': [
    {
      pregunta: '**¿Qué le falta** a este 808?',
      sonidos: [nota808Sola(con808({ ...ENTERO, ...SIN.golpe }), { etiqueta: 'Escuchar' })],
      opciones: ['El golpe', 'La cola', 'La suciedad', 'Nada'],
      correcta: 0,
      onda: con808({ ...ENTERO, ...SIN.golpe }),
      explicacion: 'Raspa y dura, pero la altura **no cae** al entrar: suena a bajo, no a bombo.',
    },
    {
      pregunta: 'Ensuciaste el 808 y ahora **tapa el bombo que sigue**. **¿Qué haces?**',
      opciones: ['Acortar la cola', 'Subir el golpe', 'Alargar la nota', 'Bajarle al bombo'],
      correcta: 0,
      explicacion: 'Al ensuciar, lo suave sube y la cola parece crecer. Se compensa con **menos cola**.',
    },
    {
      pregunta: 'Quieres que el 808 **se deslice** de La a Do. **¿Cómo escribes las notas?**',
      opciones: ['Encimadas, con Mono prendido', 'Con un hueco en medio', 'Una sola nota más larga', 'Las dos al mismo tiempo'],
      correcta: 0,
      explicacion: 'Si una **toca a la siguiente**, se liga y se desliza. Con un hueco, vuelve a golpear.',
    },
  ],

  '13.10': [
    {
      pregunta: '**¿Qué hace** este lead?',
      sonidos: [loopCanto('cuatro', [0, 1, 1, 1], { etiqueta: 'Escuchar' })],
      opciones: ['Va recto', 'Se desliza', 'Tiembla', 'Se desliza y tiembla'],
      correcta: 1,
      onda: { canto: { notas: FRASE_CANTO, modos: [0, 1, 1, 1], lead: LEAD_CANTO } },
      explicacion: 'La altura **se dobla** hasta la nota que sigue y ahí se queda quieta: glide, sin vibrato.',
    },
    {
      pregunta: 'El lead no se oye y **no puedes subirle el volumen**. **¿Qué haces?**',
      opciones: ['Cerrar el pad y abrir el lead', 'Abrir el pad y cerrar el lead', 'Ponerle vibrato a todas las notas', 'Alargar el release del pad'],
      correcta: 0,
      explicacion: 'Se estorban en el **brillo**. Si el fondo deja libre lo agudo, el frente aparece solo.',
    },
    {
      pregunta: 'Los acordes de tu pad **se hacen lodo** al cambiar. **¿Qué mueves?**',
      opciones: ['Acortar el release', 'Alargar el release', 'Alargar el ataque', 'Abrirlo más a los lados'],
      correcta: 0,
      explicacion: 'El de antes sigue sonando encima del nuevo. Con **menos release** solo se tocan un momento.',
    },
  ],
  '13.11': [
    {
      pregunta: 'El sample cae en cada pulso. **¿Qué le pasa?**',
      sonidos: [{ bufer: { id: 'corte', ...corteCon('tarde') }, etiqueta: 'Escuchar' }],
      opciones: ['Está limpio', 'Llega tarde', 'Perdió el golpe', 'Truena'],
      ordenFijo: true,
      correcta: 1,
      onda: { corte: { ...corteCon('tarde'), falla: 'tarde' } },
      explicacion: 'El corte trae **aire** antes del golpe. Se arregla moviendo el inicio hasta donde pega.',
    },
    {
      pregunta: 'Tu sample hace **clic** al terminar. **¿Qué haces?**',
      opciones: ['Ponerle un fundido muy corto', 'Subirle el volumen', 'Mover el inicio', 'Tocarlo más rápido'],
      correcta: 0,
      explicacion: 'Se cortó **a media onda**. Unas milésimas de fundido quitan el escalón.',
    },
    {
      pregunta: 'Tocas los pedazos de un loop en otro orden y **se enciman**. **¿Qué los arregla?**',
      opciones: ['Que cada uno calle al anterior', 'Más reverb', 'Cortar el loop en más pedazos', 'Cortarlo por tiempos'],
      correcta: 0,
      explicacion: 'Así solo suena **uno a la vez**, como en la grabación. En Fruity Slicer 2 se llama Monophonic.',
    },
  ],
  '13.12': [
    {
      pregunta: 'Frenas un sample como si fuera una **cinta**. **¿Qué pasa?**',
      opciones: ['Dura más y suena más grave', 'Dura más, en la misma nota', 'Suena más grave y dura lo mismo', 'Dura más y suena más agudo'],
      correcta: 0,
      explicacion: 'En una cinta la nota y el tempo van **juntos**. Para separarlos hay que estirar.',
    },
    {
      pregunta: 'Escucha el original y el cambiado. **¿Cómo lo cambiaron?**',
      sonidos: [
        { bufer: { id: 'cambio', disco: 'frase2' }, etiqueta: 'Original' },
        { bufer: { id: 'cambio', disco: 'frase2', bpm: enCinta(-4) }, etiqueta: 'Cambiado' },
      ],
      opciones: ['Solo el tempo: lo estiraron', 'Como cinta', 'Solo la nota', 'No le hicieron nada'],
      ordenFijo: true,
      correcta: 0,
      onda: { cambio: { semis: 0, bpm: enCinta(-4) } },
      explicacion: 'Va más lento, pero **en la misma nota**: se repitieron granos.',
    },
    {
      pregunta: 'Pones dos cajas a la vez y juntas suenan **más huecas** que cada una sola. **¿Qué pruebas?**',
      opciones: ['Voltear la onda de una', 'Subirles el volumen', 'Bajar el tempo', 'Ponerles más reverb'],
      correcta: 0,
      explicacion: 'Una empuja mientras la otra jala. Al **voltear** una, las dos empujan hacia el mismo lado.',
    },
  ],
  '13.13': [
    {
      pregunta: 'Escucha los dos. **¿Qué parte cambió?**',
      sonidos: [frasePreset('melodia', ondaDe(cartas('campana golpe claro quieto')), { etiqueta: 'Antes' }), frasePreset('melodia', ondaDe(cartas('campana lento claro quieto')), { etiqueta: 'Después' })],
      opciones: ['La onda', 'La forma', 'El brillo', 'El movimiento'],
      ordenFijo: true,
      correcta: 1,
      onda: { partes: { que: 'forma', antes: cartas('campana golpe claro quieto'), despues: cartas('campana lento claro quieto') } },
      explicacion: 'El mismo metal, igual de claro. Solo cambió **cómo entra** cada nota.',
    },
    {
      pregunta: 'Una **macro** mueve el brillo de 20 a 90 y la reverb de 80 a 10. Al subirla, **¿qué se oye?**',
      opciones: ['Se acerca y se aclara', 'Se aleja y se aclara', 'Se acerca y se tapa', 'Solo sube el volumen'],
      correcta: 0,
      explicacion: 'Cada cosa va de su 0 a su 100: el brillo **sube** mientras la reverb **baja**.',
    },
    {
      pregunta: 'Tu preset suena precioso, pero al apagar la reverb **se cae**. **¿Qué haces?**',
      opciones: ['Trabajarlo antes del efecto', 'Ponerle más reverb', 'Subirle el volumen', 'Cambiarle el nombre'],
      correcta: 0,
      explicacion: 'Vuelve a la **onda, la forma, el brillo o el movimiento**. La reverb adorna; no lo hace por ti.',
    },
  ],
}
