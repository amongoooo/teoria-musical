// Banco de la prueba rápida del módulo 7 (se ve como Armonía 3): 3 preguntas por lección. Ver content/pruebas/index.js.
import { arpegioYAcorde, triada } from '../../theory/acordes.js'

export default {
  '7.1': [
    {
      pregunta: 'En **Re mayor**, ¿qué séptima le toca al **V**?',
      opciones: ['A7', 'Amaj7', 'Am7', 'Am7♭5'],
      correcta: 0,
      piano: { acorde: 'A3', tipo: 'dom7' },
      explicacion: 'En la escala mayor, el V es el único con **7** a secas: La · Do♯ · Mi · Sol.',
    },
    {
      pregunta: '¿Qué acorde es?',
      sonidos: [{ notas: arpegioYAcorde(triada('B3', 'semidis')), intervalo: 0.4, duracion: 1.2 }],
      opciones: ['m7♭5', 'm7', 'maj7', '7'],
      correcta: 0,
      piano: { acorde: 'B3', tipo: 'semidis' },
      explicacion: '**Bm7♭5**: un menor séptima con la quinta medio tono abajo.',
    },
    {
      pregunta: 'Tocas **Am** y el bajo toca **Fa**. ¿Qué suena?',
      opciones: ['Fmaj7', 'F7', 'Am7', 'Dm7'],
      correcta: 0,
      piano: { acorde: 'F3', tipo: 'maj7' },
      explicacion: 'Fa · La · Do · Mi: **Fmaj7**. La tríada empieza una tercera arriba del bajo.',
    },
  ],
  '7.2': [
    {
      pregunta: '¿Cuál es la **9** de Am?',
      opciones: ['Si', 'Sol', 'Do', 'Re'],
      correcta: 0,
      piano: { acorde: 'A3', tipo: 'm9' },
      explicacion: 'La 9 es la 2.ª, una octava arriba: La, **Si**.',
    },
    {
      pregunta: '¿Qué nota **roza** arriba de Cmaj7?',
      opciones: ['Fa', 'Re', 'La', 'Sol'],
      correcta: 0,
      piano: { notas: ['C4', 'E4', 'G4', 'B4', 'F5'], raiz: 'C4' },
      explicacion: '**Fa** queda medio tono arriba de Mi, su tercera. Re y La son su 9 y su 13.',
    },
    {
      pregunta: 'Tocas **Em7** y el bajo toca **Do**. ¿Qué suena?',
      opciones: ['Cmaj9', 'C9', 'Em9', 'Am9'],
      correcta: 0,
      piano: { acorde: 'C4', tipo: 'maj9' },
      explicacion: 'Do · Mi · Sol · Si · Re: **Cmaj9**.',
    },
  ],
  '7.3': [
    {
      pregunta: '¿Qué acorde es?',
      sonidos: [{ notas: arpegioYAcorde(triada('D4', 'sus4')), intervalo: 0.4, duracion: 1.2 }],
      opciones: ['sus4', 'mayor', 'menor', 'add9'],
      correcta: 0,
      piano: { acorde: 'D4', tipo: 'sus4' },
      explicacion: '**Dsus4**: la 4.ª ocupa el lugar de la tercera.',
    },
    {
      pregunta: '¿Qué notas trae **Gadd9**?',
      opciones: ['Sol · Si · Re · La', 'Sol · La · Re', 'Sol · Si · Re · Fa · La', 'Sol · Do · Re'],
      correcta: 0,
      piano: { acorde: 'G4', tipo: 'add9' },
      explicacion: 'La tríada completa y su 9.ª, **sin séptima**.',
    },
    {
      pregunta: 'En **Do mayor**, ¿a cuál le queda fuera de la escala su sus4?',
      opciones: ['F', 'C', 'G', 'Am'],
      correcta: 0,
      piano: { acorde: 'F4', tipo: 'sus4' },
      explicacion: 'La 4.ª de F es **Si♭**. El IV espera mejor desde la 2.ª.',
    },
  ],
  '7.4': [
    {
      pregunta: 'De **Fmaj7** a **Dm7**, ¿cuántas notas se mueven, si mueves lo justo?',
      opciones: ['Una', 'Dos', 'Tres'],
      ordenFijo: true,
      correcta: 0,
      explicacion: 'Están a una tercera: solo **Mi** baja a Re.',
    },
    {
      pregunta: 'Solo cambia una nota. ¿Cuál?',
      sonidos: [{ notas: [['E4', 'G4', 'B4', 'C5'], ['E4', 'G4', 'A4', 'C5']], intervalo: 1.2, duracion: 1.3 }],
      opciones: ['La de arriba', 'Una de en medio', 'La de abajo'],
      ordenFijo: true,
      correcta: 1,
      explicacion: 'En medio, **Si** bajó a **La**. Arriba, Do se quedó quieto.',
    },
    {
      pregunta: 'En **Do mayor**, ¿qué notas de **Am7** siguen en **G7**?',
      opciones: ['Solo Sol', 'Sol y Mi', 'La y Do', 'Ninguna'],
      correcta: 0,
      explicacion: 'Son vecinos: comparten **una sola**.',
    },
  ],
  '7.5': [
    {
      pregunta: 'La melodía canta **Mi**. ¿En qué acorde es la **7.ª**?',
      opciones: ['Fmaj7', 'Cmaj7', 'Am7', 'Dm7'],
      correcta: 0,
      explicacion: 'Fa · La · Do · **Mi**. En Am7 es la 5.ª; en Dm7, la 9.ª.',
    },
    {
      pregunta: 'En **Do mayor**, ¿cuál puede tomar el lugar de **Fmaj7** sin cambiar de función?',
      opciones: ['Dm7', 'Em7', 'G7', 'Am7'],
      correcta: 0,
      explicacion: 'Los dos son **S** y comparten tres notas: Fa, La y Do.',
    },
    {
      pregunta: 'Atrasas el acorde a propósito. ¿Qué **no** se mueve?',
      opciones: ['La batería', 'La nota de arriba', 'El piano eléctrico'],
      correcta: 0,
      explicacion: 'Se oye tarde **porque la batería sigue a tiempo**. Si se atrasa todo, no cambia nada.',
    },
  ],
}
