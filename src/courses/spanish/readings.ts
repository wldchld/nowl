import { q, reading as R } from '../author'
import type { Lesson } from '../../types'

/** Reading lessons, added to the end of the unit with the given id. Keep each text to what that unit has taught. */
export const readingsByUnit: Record<string, Lesson[]> = {
  u9: [
    R(
      'lectura-reserva',
      'Reading: A hotel booking',
      `Hola, quiero reservar una habitación para dos personas, del lunes al viernes. ¿Tiene aire acondicionado? ¿El desayuno está incluido? Llegamos el lunes por la tarde, a las cinco. Gracias.

Buenas tardes. Sí, tenemos una habitación libre. Tiene aire acondicionado y una cama grande. El desayuno cuesta diez dólares más por persona. Puede pagar con tarjeta cuando llegue. ¡Hasta el lunes!`,
      `Hello, I would like to book a room for two people, from Monday to Friday. Does it have air conditioning? Is breakfast included? We arrive Monday afternoon, at five. Thank you.

Good afternoon. Yes, we have a free room. It has air conditioning and a big bed. Breakfast costs ten dollars more per person. You can pay by card when you arrive. See you Monday!`,
      [
        q('¿Para cuántas personas es la reserva?', 'Para dos personas', ['Para una persona', 'Para tres personas', 'Para cuatro personas']),
        q('¿Cuándo llegan los clientes?', 'El lunes por la tarde', ['El viernes por la tarde', 'El lunes por la mañana', 'El domingo por la noche']),
        q('¿Qué dice el hotel sobre el desayuno?', 'Cuesta extra', ['Es gratis', 'No hay desayuno', 'Solo es para niños']),
        q('¿Qué es verdad sobre la habitación?', ['Tiene aire acondicionado', 'Tiene una cama grande'], ['Tiene dos camas pequeñas', 'Está en el primer piso']),
      ],
    ),
  ],
  u10: [
    R(
      'lectura-casa',
      'Reading: My new house',
      `Me llamo Sofía y vivo en una casa pequeña cerca del centro. Tiene dos cuartos, una cocina y un jardín.

En el jardín hay un árbol y mucho sol. En verano hace calor, pero en invierno llueve y hace frío. Mi cuarto favorito es la cocina, porque cocino todos los días. Mi gato duerme en el sofá.`,
      `My name is Sofía and I live in a small house near the center. It has two bedrooms, a kitchen and a garden.

In the garden there is a tree and a lot of sun. In summer it is hot, but in winter it rains and it is cold. My favorite room is the kitchen, because I cook every day. My cat sleeps on the sofa.`,
      [
        q('¿Dónde vive Sofía?', 'En una casa pequeña', ['En un apartamento grande', 'En una casa en la playa', 'En el campo']),
        q('¿Cuál es su cuarto favorito?', 'La cocina', ['El jardín', 'El cuarto de su gato', 'El baño']),
        q('¿Qué tiempo hace en invierno?', 'Llueve y hace frío', ['Hace calor', 'Hace sol todo el día', 'Nieva mucho']),
        q('¿Qué hay en la casa de Sofía?', ['Un jardín', 'Un gato'], ['Una piscina', 'Un perro']),
      ],
    ),
  ],
  u11: [
    R(
      'lectura-planes',
      'Reading: Laura\'s weekend',
      `Este fin de semana Laura quiere descansar, pero su amigo Pedro la invita a una fiesta. Laura está un poco cansada y no tiene ganas de salir.

Pedro dice: «Vamos solo una hora». Laura piensa que es buena idea, aunque prefiere quedarse en casa. Al final dice que sí. Va a llevar un pastel, porque le gusta cocinar. La fiesta empieza a las ocho y Laura va a llegar con Pedro.`,
      `This weekend Laura wants to rest, but her friend Pedro invites her to a party. Laura is a little tired and does not feel like going out.

Pedro says: "Let's go for just an hour." Laura thinks it is a good idea, although she prefers to stay home. In the end she says yes. She is going to bring a cake, because she likes to cook. The party starts at eight and Laura is going to arrive with Pedro.`,
      [
        q('¿Qué quiere hacer Laura el fin de semana?', 'Descansar', ['Ir a una fiesta', 'Viajar', 'Trabajar']),
        q('¿Qué dice Laura al final?', 'Que sí va a la fiesta', ['Que no va a la fiesta', 'Que va a llamar a Pedro mañana', 'Que Pedro debe ir solo']),
        q('¿Por qué lleva un pastel?', 'Porque le gusta cocinar', ['Porque es su cumpleaños', 'Porque Pedro lo pidió', 'Porque no tiene dinero']),
        q('¿Qué es verdad?', ['Laura está cansada', 'La fiesta empieza a las ocho'], ['Pedro está enfermo', 'Laura va a llegar sola']),
      ],
    ),
  ],
  u12: [
    R(
      'lectura-llamada',
      'Reading: A phone call',
      `Ana llama a su madre.

—Hola, mamá. ¿Cómo estás?
—Bien, hija. ¿Me puedes ayudar? No sé usar mi celular nuevo.
—Claro. ¿Lo tienes ahí?
—Sí, lo tengo en la mano, pero no veo el botón.
—Es el botón de la derecha. Lo aprietas y ya.
—¡Ay, lo encontré! Gracias. Te quiero mucho.
—Yo también te quiero, mamá. Te llamo mañana.`,
      `Ana calls her mother.

"Hi, Mom. How are you?"
"Fine, dear. Can you help me? I do not know how to use my new phone."
"Of course. Do you have it there?"
"Yes, I have it in my hand, but I cannot see the button."
"It is the button on the right. You press it and that is it."
"Oh, I found it! Thank you. I love you very much."
"I love you too, Mom. I will call you tomorrow."`,
      [
        q('¿Qué necesita la madre de Ana?', 'Ayuda con su celular', ['Dinero', 'Una receta', 'Un taxi']),
        q('¿Dónde está el botón?', 'A la derecha', ['A la izquierda', 'Arriba', 'No hay botón']),
        q('¿Qué hace Ana al final de la llamada?', 'Dice que llamará mañana', ['Visita a su madre', 'Compra un celular nuevo', 'Cuelga sin hablar']),
      ],
    ),
  ],
  u13: [
    R(
      'lectura-infancia',
      'Reading: My childhood',
      `Cuando era niño, vivía en un pueblo pequeño cerca del mar. Mi familia no tenía mucho dinero, pero éramos felices.

Mi padre trabajaba en el puerto y mi madre cocinaba para todos. Todos los días íbamos a la playa después de la escuela. Jugábamos al fútbol y nadábamos hasta la noche. Ahora vivo en una ciudad grande, pero a veces pienso en ese pueblo.`,
      `When I was a boy, I lived in a small town near the sea. My family did not have much money, but we were happy.

My father worked at the port and my mother cooked for everyone. Every day we went to the beach after school. We played soccer and swam until night. Now I live in a big city, but sometimes I think about that town.`,
      [
        q('¿Dónde vivía el narrador de niño?', 'En un pueblo cerca del mar', ['En una ciudad grande', 'En el campo', 'En otro país']),
        q('¿Dónde trabajaba su padre?', 'En el puerto', ['En una escuela', 'En un restaurante', 'En una oficina']),
        q('¿Cuándo iban a la playa?', 'Después de la escuela', ['Solo en verano', 'Solo los domingos', 'Por la mañana']),
        q('¿Qué es verdad?', ['La familia no tenía mucho dinero', 'Ahora vive en una ciudad grande', 'Jugaban al fútbol'], ['Su madre trabajaba en el puerto', 'Todavía vive en el pueblo']),
      ],
    ),
    R(
      'lectura-tormenta',
      'Reading: The night of the storm',
      `Era una noche de invierno y llovía mucho. Yo estaba en casa y leía un libro cuando, de repente, se fue la luz. No veía nada.

Busqué una vela en la cocina, pero no encontré ninguna. Entonces llamé a mi vecino. Él llegó con una linterna y nos sentamos a hablar. Después de una hora volvió la luz. Los dos estábamos muy contentos y tomamos un café.`,
      `It was a winter night and it was raining a lot. I was at home reading a book when, suddenly, the power went out. I could not see anything.

I looked for a candle in the kitchen, but I did not find any. Then I called my neighbor. He came with a flashlight and we sat down to talk. After an hour the power came back. We were both very happy and had a coffee.`,
      [
        q('¿Qué hacía el narrador cuando se fue la luz?', 'Leía un libro', ['Dormía', 'Cocinaba', 'Veía televisión']),
        q('¿Qué buscó en la cocina?', 'Una vela', ['Una linterna', 'Un libro', 'Un café']),
        q('¿Quién llegó con una linterna?', 'El vecino', ['Un amigo del trabajo', 'La madre del narrador', 'Un policía']),
        q('¿Cuánto tiempo estuvo sin luz?', 'Una hora', ['Todo el día', 'Diez minutos', 'Toda la noche']),
      ],
    ),
  ],
  u14: [
    R(
      'lectura-rutina',
      'Reading: A day with Marta',
      `Marta se levanta a las seis y media. Se ducha, se viste y desayuna rápido: siempre toma café con pan.

A las siete y media sale de casa y camina al trabajo. Trabaja en una oficina del centro y casi nunca almuerza fuera. Por la tarde, a veces va al gimnasio. Cena con su familia a las nueve y se acuesta temprano, porque mañana empieza otra vez el mismo día.`,
      `Marta gets up at half past six. She showers, gets dressed and has a quick breakfast: she always has coffee with bread.

At half past seven she leaves home and walks to work. She works in an office downtown and hardly ever has lunch out. In the afternoon, she sometimes goes to the gym. She has dinner with her family at nine and goes to bed early, because tomorrow the same day starts again.`,
      [
        q('¿Cómo va Marta al trabajo?', 'Caminando', ['En autobús', 'En metro', 'En bicicleta']),
        q('¿Qué desayuna Marta?', 'Café con pan', ['Té con fruta', 'Solo un jugo', 'Huevos con jamón']),
        q('¿Con qué frecuencia almuerza fuera?', 'Casi nunca', ['Siempre', 'A veces', 'Todos los días']),
        q('¿Qué es verdad?', ['Cena con su familia', 'A veces va al gimnasio'], ['Trabaja desde casa', 'Se levanta a las siete y media']),
      ],
    ),
  ],
  u15: [
    R(
      'lectura-hermanos',
      'Reading: Two brothers',
      `Pablo y Diego son hermanos, pero son muy diferentes. Pablo es mayor que Diego y es más alto. Diego es más delgado y tiene el pelo más largo.

Pablo es serio y trabaja mucho; Diego es más simpático y le gusta salir con amigos. Los dos corren, pero Diego corre más rápido que Pablo. Pablo cocina mejor que su hermano, y por eso Diego siempre come en su casa los domingos.`,
      `Pablo and Diego are brothers, but they are very different. Pablo is older than Diego and taller. Diego is thinner and has longer hair.

Pablo is serious and works a lot; Diego is friendlier and likes going out with friends. Both run, but Diego runs faster than Pablo. Pablo cooks better than his brother, and that is why Diego always eats at his house on Sundays.`,
      [
        q('¿Quién es mayor?', 'Pablo', ['Diego', 'Tienen la misma edad', 'No se sabe']),
        q('¿Quién cocina mejor?', 'Pablo', ['Diego', 'Los dos igual', 'Ninguno cocina']),
        q('¿Por qué Diego come en casa de Pablo los domingos?', 'Porque Pablo cocina mejor', ['Porque vive allí', 'Porque es más barato', 'Porque Pablo se lo pide']),
        q('¿Qué es verdad sobre Diego?', ['Es más delgado que Pablo', 'Corre más rápido', 'Le gusta salir con amigos'], ['Es más serio que Pablo', 'Es más alto que Pablo']),
      ],
    ),
  ],
  u16: [
    R(
      'lectura-tramites',
      'Reading: A day of errands',
      `Hoy tengo muchas cosas que hacer. Primero voy al banco para sacar dinero, pero hay mucha fila y espero media hora.

Después paso por la farmacia, porque necesito medicina para la tos. Luego voy a la oficina de correos a mandar una carta a mi tío, pero está cerrada. Vuelvo mañana. Al final compro pan y fruta, y regreso a casa a las dos. ¡Qué día tan largo!`,
      `Today I have a lot of things to do. First I go to the bank to withdraw money, but there is a long line and I wait half an hour.

Then I stop by the pharmacy, because I need medicine for my cough. Next I go to the post office to send a letter to my uncle, but it is closed. I will go back tomorrow. At the end I buy bread and fruit, and get home at two. What a long day!`,
      [
        q('¿Por qué espera media hora en el banco?', 'Hay mucha fila', ['El banco está cerrado', 'No tiene su tarjeta', 'Llegó muy temprano']),
        q('¿Para qué va a la farmacia?', 'Para comprar medicina para la tos', ['Para pagar una cuenta', 'Para ver al médico', 'Para comprar pan']),
        q('¿Qué pasa en la oficina de correos?', 'Está cerrada', ['Hay mucha fila', 'Manda la carta', 'No recuerda la dirección']),
        q('¿Qué hace al final?', 'Compra pan y fruta', ['Va al cine', 'Llama a su tío', 'Vuelve a la oficina de correos']),
      ],
    ),
    R(
      'lectura-sorpresa',
      'Reading: The surprise party',
      `El sábado será el cumpleaños de Carmen y sus amigos preparan una fiesta sorpresa. Luis comprará el pastel y Elena traerá la música.

Yo llamaré a Carmen y le diré que cenamos en un restaurante. Ella llegará a las ocho y todos estaremos escondidos. «¿Qué dirá?», pregunta Elena. «Estará muy contenta», respondo yo. Habrá globos, comida y mucha gente.`,
      `Saturday will be Carmen's birthday and her friends are preparing a surprise party. Luis will buy the cake and Elena will bring the music.

I will call Carmen and tell her we are having dinner at a restaurant. She will arrive at eight and we will all be hidden. "What will she say?", asks Elena. "She will be very happy," I answer. There will be balloons, food and lots of people.`,
      [
        q('¿Qué van a celebrar?', 'El cumpleaños de Carmen', ['Una boda', 'Un viaje', 'La Navidad']),
        q('¿Quién comprará el pastel?', 'Luis', ['Elena', 'Carmen', 'El narrador']),
        q('¿Qué le dirá el narrador a Carmen?', 'Que cenarán en un restaurante', ['Que hay una fiesta', 'Que el cumpleaños es el domingo', 'Nada']),
        q('¿Qué habrá en la fiesta?', ['Globos', 'Comida', 'Mucha gente'], ['Una orquesta', 'Un payaso']),
      ],
    ),
  ],
  u18: [
    R(
      'lectura-mensajes',
      'Reading: Making plans',
      `Carlos: ¡Hola, Rita! ¿Qué haces el sábado?

Rita: Nada especial. ¿Por qué?

Carlos: Hay un concierto en el parque a las siete. ¿Quieres ir?

Rita: Me encantaría, pero tengo que trabajar hasta las seis.

Carlos: No hay problema. Quedamos a las seis y media en la parada del metro y vamos juntos.

Rita: Perfecto. Llevo una chaqueta, porque va a hacer frío.

Carlos: Buena idea. ¡Hasta el sábado!`,
      `Carlos: Hi, Rita! What are you doing on Saturday?

Rita: Nothing special. Why?

Carlos: There is a concert in the park at seven. Do you want to go?

Rita: I would love to, but I have to work until six.

Carlos: No problem. We meet at half past six at the metro stop and go together.

Rita: Perfect. I will bring a jacket, because it is going to be cold.

Carlos: Good idea. See you Saturday!`,
      [
        q('¿Qué invitación hace Carlos?', 'Ir a un concierto', ['Ir a cenar', 'Ir al cine', 'Ir a una fiesta']),
        q('¿Por qué Rita duda al principio?', 'Tiene que trabajar', ['Está enferma', 'No le gusta la música', 'Vive muy lejos']),
        q('¿Dónde quedan?', 'En la parada del metro', ['En el parque', 'En el trabajo de Rita', 'En casa de Carlos']),
        q('¿Por qué llevará Rita una chaqueta?', 'Va a hacer frío', ['Va a llover', 'Es su favorita', 'Carlos se lo pidió']),
      ],
    ),
    R(
      'lectura-peru',
      'Reading: A trip to Peru',
      `El año pasado viajé a Perú con dos amigos. Pasamos cinco días en Cusco y visitamos Machu Picchu.

Por la mañana hacía mucho frío, pero al mediodía salió el sol. Caminamos casi cuatro horas y estábamos muy cansados, pero el paisaje era increíble. La gente era amable y la comida era deliciosa; mi plato favorito fue el ceviche. Compré un regalo para mi madre y sacamos cientos de fotos. Fue el mejor viaje de mi vida.`,
      `Last year I traveled to Peru with two friends. We spent five days in Cusco and visited Machu Picchu.

In the morning it was very cold, but at noon the sun came out. We walked almost four hours and we were very tired, but the scenery was incredible. The people were kind and the food was delicious; my favorite dish was ceviche. I bought a gift for my mother and we took hundreds of photos. It was the best trip of my life.`,
      [
        q('¿Con quién viajó el narrador?', 'Con dos amigos', ['Con su familia', 'Solo', 'Con su pareja']),
        q('¿Cuánto tiempo pasaron en Cusco?', 'Cinco días', ['Dos días', 'Una semana', 'Un mes']),
        q('¿Cuál fue su plato favorito?', 'El ceviche', ['La sopa', 'El pollo', 'Las tortillas']),
        q('¿Qué es verdad?', ['Por la mañana hacía frío', 'Caminaron casi cuatro horas', 'Compró un regalo para su madre'], ['Hacía calor todo el día', 'No sacaron fotos']),
      ],
    ),
  ],
}
