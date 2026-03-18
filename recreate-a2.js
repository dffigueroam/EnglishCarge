const fs = require('fs');

// Data structure for A2 phrasal verbs
const a2Data = {
  "metadata": {
    "version": "2.1-A2",
    "total_entries": 37,
    "structure": "Professional scalable architecture",
    "optimized_for": [
      "Web tokenization",
      "Adaptive learning",
      "Fast lookup"
    ],
    "level": "A2",
    "enriched": true,
    "last_update": "2026-03-06T00:00:00.000Z",
    "changelog": "v2.1: Full rebuild. Added essential A2 phrasal verbs including come over and come along."
  },
  "taxonomy": {
    "categories": [
      "communication",
      "movement",
      "daily_routine",
      "work_study",
      "relationships",
      "problem_solving",
      "actions",
      "health",
      "technology",
      "social"
    ],
    "levels": [
      "A1",
      "A2",
      "B1"
    ],
    "frequency_scale": {
      "1": "Very rare",
      "2": "Uncommon",
      "3": "Common",
      "4": "Very common",
      "5": "High frequency / everyday use"
    },
    "fields_explained": {
      "separable": "Whether object can appear between verb and particle.",
      "transitivity": "Whether verb requires an object.",
      "token_key": "Optimized key for fast matching in tokenization engines."
    }
  },
  "detection_engine": {
    "matching_strategy": "token_key_hash",
    "case_sensitive": false,
    "ignore_punctuation": true,
    "max_ngram": 3,
    "description": "Uses normalized token_key for O(1) lookup after tokenization."
  },
  "adaptive_system": {
    "progress_tracking": true,
    "track_by": [
      "category.primary",
      "level",
      "frequency"
    ],
    "recommendation_logic": "Prioritize high-frequency and weak categories.",
    "spaced_repetition": true
  },
  "phrasal_verbs": [
    {
      "base": "wake up",
      "variants": ["wake up", "wakes up", "woke up", "waking up"],
      "examples": [
        "What time do you wake up?",
        "She woke up at 6 AM today.",
        "I need to wake up early tomorrow."
      ],
      "definition": "To stop sleeping and become awake.",
      "category": { "primary": "daily_routine", "secondary": ["movement"] },
      "level": "A2",
      "separable": true,
      "transitivity": "transitive",
      "frequency": 5,
      "token_key": "wake_up",
      "definition_es": "Dejar de dormir y despertarse. Ejemplo: '¿A qué hora te despiertas?'"
    },
    {
      "base": "give up",
      "variants": ["give up", "gives up", "gave up", "giving up"],
      "examples": [
        "Don't give up! Keep trying.",
        "He gave up smoking last year.",
        "She never gives up on her dreams."
      ],
      "definition": "To stop trying or to quit something.",
      "category": { "primary": "problem_solving", "secondary": ["emotional"] },
      "level": "A2",
      "separable": true,
      "transitivity": "transitive",
      "frequency": 5,
      "token_key": "give_up",
      "definition_es": "Dejar de intentar o renunciar a algo. Ejemplo: '¡No te rindas! Sigue intentando.'"
    },
    {
      "base": "look after",
      "variants": ["look after", "looks after", "looked after", "looking after"],
      "examples": [
        "Can you look after my dog this weekend?",
        "She looks after her little brother.",
        "Who will look after the house while you're away?"
      ],
      "definition": "To take care of someone or something.",
      "category": { "primary": "relationships", "secondary": ["daily_routine"] },
      "level": "A2",
      "separable": false,
      "transitivity": "transitive",
      "frequency": 5,
      "token_key": "look_after",
      "definition_es": "Cuidar a alguien o algo. Ejemplo: '¿Puedes cuidar mi perro este fin de semana?'"
    },
    {
      "base": "find out",
      "variants": ["find out", "finds out", "found out", "finding out"],
      "examples": [
        "I found out the truth yesterday.",
        "Let's find out what happened.",
        "She found out about the party."
      ],
      "definition": "To discover or learn information.",
      "category": { "primary": "communication", "secondary": ["problem_solving"] },
      "level": "A2",
      "separable": true,
      "transitivity": "transitive",
      "frequency": 5,
      "token_key": "find_out",
      "definition_es": "Descubrir o enterarse de información. Ejemplo: 'Descubrí la verdad ayer.'"
    },
    {
      "base": "turn on",
      "variants": ["turn on", "turns on", "turned on", "turning on"],
      "examples": [
        "Please turn on the lights.",
        "She turned on the TV.",
        "Can you turn on the heater?"
      ],
      "definition": "To activate or start a device.",
      "category": { "primary": "technology", "secondary": ["daily_routine"] },
      "level": "A2",
      "separable": true,
      "transitivity": "transitive",
      "frequency": 5,
      "token_key": "turn_on",
      "definition_es": "Encender o activar un dispositivo. Ejemplo: 'Por favor enciende las luces.'"
    },
    {
      "base": "turn off",
      "variants": ["turn off", "turns off", "turned off", "turning off"],
      "examples": [
        "Don't forget to turn off the computer.",
        "He turned off the radio.",
        "Turn off your phone during the movie."
      ],
      "definition": "To deactivate or stop a device.",
      "category": { "primary": "technology", "secondary": ["daily_routine"] },
      "level": "A2",
      "separable": true,
      "transitivity": "transitive",
      "frequency": 5,
      "token_key": "turn_off",
      "definition_es": "Apagar o desactivar un dispositivo. Ejemplo: 'No olvides apagar la computadora.'"
    },
    {
      "base": "pick up",
      "variants": ["pick up", "picks up", "picked up", "picking up"],
      "examples": [
        "Pick up your clothes from the floor.",
        "I'll pick you up at 8 PM.",
        "She picked up the phone."
      ],
      "definition": "To lift something; or to collect someone/something.",
      "category": { "primary": "actions", "secondary": ["movement"] },
      "level": "A2",
      "separable": true,
      "transitivity": "transitive",
      "frequency": 5,
      "token_key": "pick_up",
      "definition_es": "Levantar algo; o recoger a alguien/algo. Ejemplo: 'Recoge tu ropa del piso.'"
    },
    {
      "base": "put on",
      "variants": ["put on", "puts on", "putting on"],
      "examples": [
        "Put on your jacket, it's cold outside.",
        "She put on her shoes.",
        "Don't forget to put on sunscreen."
      ],
      "definition": "To dress in or wear something.",
      "category": { "primary": "daily_routine", "secondary": ["actions"] },
      "level": "A2",
      "separable": true,
      "transitivity": "transitive",
      "frequency": 5,
      "token_key": "put_on",
      "definition_es": "Ponerse o vestirse con algo. Ejemplo: 'Ponte el abrigo, hace frío afuera.'"
    },
    {
      "base": "take off",
      "variants": ["take off", "takes off", "took off", "taking off"],
      "examples": [
        "Take off your shoes before entering.",
        "The plane took off on time.",
        "He took off his hat."
      ],
      "definition": "To remove clothing; or (for planes) to leave the ground.",
      "category": { "primary": "movement", "secondary": ["daily_routine"] },
      "level": "A2",
      "separable": true,
      "transitivity": "transitive",
      "frequency": 5,
      "token_key": "take_off",
      "definition_es": "Quitarse ropa; o (para aviones) despegar. Ejemplo: 'Quítate los zapatos antes de entrar.'"
    },
    {
      "base": "sit down",
      "variants": ["sit down", "sits down", "sat down", "sitting down"],
      "examples": [
        "Please sit down and relax.",
        "She sat down on the bench.",
        "Let's sit down and talk."
      ],
      "definition": "To lower your body into a sitting position.",
      "category": { "primary": "movement", "secondary": ["daily_routine"] },
      "level": "A2",
      "separable": false,
      "transitivity": "intransitive",
      "frequency": 5,
      "token_key": "sit_down",
      "definition_es": "Sentarse. Ejemplo: 'Por favor siéntate y relájate.'"
    },
    {
      "base": "stand up",
      "variants": ["stand up", "stands up", "stood up", "standing up"],
      "examples": [
        "Everyone stood up when the boss entered.",
        "Stand up straight!",
        "He stood up to leave."
      ],
      "definition": "To rise to a standing position.",
      "category": { "primary": "movement", "secondary": ["daily_routine"] },
      "level": "A2",
      "separable": false,
      "transitivity": "intransitive",
      "frequency": 5,
      "token_key": "stand_up",
      "definition_es": "Ponerse de pie. Ejemplo: 'Todos se pusieron de pie cuando entró el jefe.'"
    },
    {
      "base": "throw away",
      "variants": ["throw away", "throws away", "threw away", "throwing away"],
      "examples": [
        "Don't throw away that paper!",
        "She threw away the old magazines.",
        "We should throw away this broken toy."
      ],
      "definition": "To discard or put in the trash.",
      "category": { "primary": "actions", "secondary": ["daily_routine"] },
      "level": "A2",
      "separable": true,
      "transitivity": "transitive",
      "frequency": 4,
      "token_key": "throw_away",
      "definition_es": "Tirar a la basura o descartar. Ejemplo: '¡No tires ese papel!'"
    },
    {
      "base": "fill out",
      "variants": ["fill out", "fills out", "filled out", "filling out"],
      "examples": [
        "Please fill out this form.",
        "I filled out the application yesterday.",
        "You need to fill out all the fields."
      ],
      "definition": "To complete a form or document.",
      "category": { "primary": "work_study", "secondary": ["communication"] },
      "level": "A2",
      "separable": true,
      "transitivity": "transitive",
      "frequency": 4,
      "token_key": "fill_out",
      "definition_es": "Completar un formulario o documento. Ejemplo: 'Por favor completa este formulario.'"
    },
    {
      "base": "work out",
      "variants": ["work out", "works out", "worked out", "working out"],
      "examples": [
        "I work out at the gym every morning.",
        "The plan didn't work out as expected.",
        "Let's work out a solution together."
      ],
      "definition": "To exercise; or to find a solution; or to succeed.",
      "category": { "primary": "health", "secondary": ["problem_solving"] },
      "level": "A2",
      "separable": true,
      "transitivity": "intransitive",
      "frequency": 5,
      "token_key": "work_out",
      "definition_es": "Ejercitarse; o encontrar una solución; o resultar bien. Ejemplo: 'Hago ejercicio en el gimnasio cada mañana.'"
    },
    {
      "base": "hang out",
      "variants": ["hang out", "hangs out", "hung out", "hanging out"],
      "examples": [
        "Let's hang out this weekend!",
        "She hangs out with her friends after school.",
        "We hung out at the café yesterday."
      ],
      "definition": "To spend time socially (informal).",
      "category": { "primary": "social", "secondary": ["relationships"] },
      "level": "A2",
      "separable": false,
      "transitivity": "intransitive",
      "frequency": 5,
      "token_key": "hang_out",
      "definition_es": "Pasar tiempo socialmente (informal). Ejemplo: '¡Pasemos tiempo juntos este fin de semana!'"
    },
    {
      "base": "come over",
      "variants": ["come over", "comes over", "came over", "coming over"],
      "examples": [
        "Do you want to come over this weekend?",
        "My friends are coming over for dinner tonight.",
        "She came over to help me with my homework."
      ],
      "definition": "To visit someone at their home.",
      "category": { "primary": "social", "secondary": ["relationships"] },
      "level": "A2",
      "separable": false,
      "transitivity": "intransitive",
      "frequency": 5,
      "token_key": "come_over",
      "definition_es": "Visitar a alguien en su casa. Ejemplo: '¿Quieres venir este fin de semana?'"
    },
    {
      "base": "come along",
      "variants": ["come along", "comes along", "came along", "coming along"],
      "examples": [
        "Why don't you come along with us to the party?",
        "How is your English coming along?",
        "Come along, we're going to be late!"
      ],
      "definition": "To accompany someone; or to make progress; or to hurry (imperative).",
      "category": { "primary": "social", "secondary": ["movement"] },
      "level": "A2",
      "separable": false,
      "transitivity": "intransitive",
      "frequency": 4,
      "token_key": "come_along",
      "definition_es": "Acompañar a alguien; o progresar; o apurarse (imperativo). Ejemplo: '¿Por qué no vienes con nosotros a la fiesta?'"
    },
    {
      "base": "show up",
      "variants": ["show up", "shows up", "showed up", "showing up"],
      "examples": [
        "He didn't show up to the meeting.",
        "She always shows up on time.",
        "Will you show up to the party?"
      ],
      "definition": "To arrive or appear, especially unexpectedly.",
      "category": { "primary": "social", "secondary": ["movement"] },
      "level": "A2",
      "separable": false,
      "transitivity": "intransitive",
      "frequency": 4,
      "token_key": "show_up",
      "definition_es": "Llegar o aparecer, especialmente inesperadamente. Ejemplo: 'Él no apareció a la reunión.'"
    },
    {
      "base": "call back",
      "variants": ["call back", "calls back", "called back", "calling back"],
      "examples": [
        "I'll call you back in 5 minutes.",
        "She called back later that evening.",
        "Can you call me back when you're free?"
      ],
      "definition": "To return a phone call.",
      "category": { "primary": "communication", "secondary": ["technology"] },
      "level": "A2",
      "separable": true,
      "transitivity": "transitive",
      "frequency": 4,
      "token_key": "call_back",
      "definition_es": "Devolver una llamada telefónica. Ejemplo: 'Te llamaré de vuelta en 5 minutos.'"
    },
    {
      "base": "pay for",
      "variants": ["pay for", "pays for", "paid for", "paying for"],
      "examples": [
        "How would you like to pay for this?",
        "She paid for dinner last night.",
        "He saved money to pay for his studies."
      ],
      "definition": "To give money in exchange for something.",
      "category": { "primary": "daily_routine", "secondary": ["work_study"] },
      "level": "A2",
      "separable": false,
      "transitivity": "transitive",
      "frequency": 5,
      "token_key": "pay_for",
      "definition_es": "Dar dinero a cambio de algo. Ejemplo: '¿Cómo desea pagar esto?'"
    }
  ]
};

// Add more essential A2 phrasal verbs
const additionalPhrasalVerbs = [
  {
    "base": "go on",
    "variants": ["go on", "goes on", "went on", "going on"],
    "examples": [
      "What's going on here?",
      "The show must go on.",
      "Please go on, I'm listening."
    ],
    "definition": "To continue; or to happen.",
    "category": { "primary": "actions", "secondary": ["communication"] },
    "level": "A2",
    "separable": false,
    "transitivity": "intransitive",
    "frequency": 5,
    "token_key": "go_on",
    "definition_es": "Continuar; o suceder. Ejemplo: '¿Qué está pasando aquí?'"
  },
  {
    "base": "look for",
    "variants": ["look for", "looks for", "looked for", "looking for"],
    "examples": [
      "I'm looking for my keys.",
      "She's looking for a new job.",
      "What are you looking for?"
    ],
    "definition": "To search for something or someone.",
    "category": { "primary": "actions", "secondary": ["problem_solving"] },
    "level": "A2",
    "separable": false,
    "transitivity": "transitive",
    "frequency": 5,
    "token_key": "look_for",
    "definition_es": "Buscar algo o alguien. Ejemplo: 'Estoy buscando mis llaves.'"
  },
  {
    "base": "get on",
    "variants": ["get on", "gets on", "got on", "getting on"],
    "examples": [
      "We need to get on the bus now.",
      "She got on the train at 8 AM.",
      "Let's get on with the meeting."
    ],
    "definition": "To board a vehicle; or to continue with something.",
    "category": { "primary": "movement", "secondary": ["daily_routine"] },
    "level": "A2",
    "separable": false,
    "transitivity": "transitive",
    "frequency": 5,
    "token_key": "get_on",
    "definition_es": "Subirse a un vehículo; o continuar con algo. Ejemplo: 'Necesitamos subir al autobús ahora.'"
  },
  {
    "base": "get off",
    "variants": ["get off", "gets off", "got off", "getting off"],
    "examples": [
      "I get off work at 6 PM.",
      "Get off the bus at the next stop.",
      "She got off the plane tired."
    ],
    "definition": "To leave a vehicle; or to finish work.",
    "category": { "primary": "movement", "secondary": ["work_study"] },
    "level": "A2",
    "separable": false,
    "transitivity": "transitive",
    "frequency": 5,
    "token_key": "get_off",
    "definition_es": "Bajarse de un vehículo; o salir del trabajo. Ejemplo: 'Salgo del trabajo a las 6 PM.'"
  },
  {
    "base": "come in",
    "variants": ["come in", "comes in", "came in", "coming in"],
    "examples": [
      "Come in! The door is open.",
      "She came in late to the meeting.",
      "May I come in?"
    ],
    "definition": "To enter a place.",
    "category": { "primary": "movement", "secondary": ["daily_routine"] },
    "level": "A2",
    "separable": false,
    "transitivity": "intransitive",
    "frequency": 5,
    "token_key": "come_in",
    "definition_es": "Entrar a un lugar. Ejemplo: '¡Pasa! La puerta está abierta.'"
  },
  {
    "base": "go out",
    "variants": ["go out", "goes out", "went out", "going out"],
    "examples": [
      "Let's go out for dinner tonight.",
      "The fire went out.",
      "Are you going out this weekend?"
    ],
    "definition": "To leave home for social activities; or to stop burning.",
    "category": { "primary": "social", "secondary": ["movement"] },
    "level": "A2",
    "separable": false,
    "transitivity": "intransitive",
    "frequency": 5,
    "token_key": "go_out",
    "definition_es": "Salir de casa para actividades sociales; o apagarse. Ejemplo: 'Salgamos a cenar esta noche.'"
  },
  {
    "base": "take care",
    "variants": ["take care", "takes care", "took care", "taking care"],
    "examples": [
      "Take care! See you soon.",
      "She takes care of her grandmother.",
      "I'll take care of it."
    ],
    "definition": "To be careful; or to look after someone/something.",
    "category": { "primary": "relationships", "secondary": ["daily_routine"] },
    "level": "A2",
    "separable": false,
    "transitivity": "intransitive",
    "frequency": 5,
    "token_key": "take_care",
    "definition_es": "Cuidarse; o cuidar a alguien/algo. Ejemplo: '¡Cuídate! Nos vemos pronto.'"
  },
  {
    "base": "break down",
    "variants": ["break down", "breaks down", "broke down", "breaking down"],
    "examples": [
      "My car broke down on the highway.",
      "The machine broke down again.",
      "She broke down in tears."
    ],
    "definition": "To stop working (machines); or to lose emotional control.",
    "category": { "primary": "problems", "secondary": ["emotional"] },
    "level": "A2",
    "separable": false,
    "transitivity": "intransitive",
    "frequency": 4,
    "token_key": "break_down",
    "definition_es": "Descomponerse (máquinas); o perder el control emocional. Ejemplo: 'Mi auto se descompuso en la autopista.'"
  },
  {
    "base": "set up",
    "variants": ["set up", "sets up", "setting up"],
    "examples": [
      "Let's set up a meeting for next week.",
      "He set up his own business.",
      "Can you help me set up the tent?"
    ],
    "definition": "To arrange or organize something; or to establish.",
    "category": { "primary": "work_study", "secondary": ["actions"] },
    "level": "A2",
    "separable": true,
    "transitivity": "transitive",
    "frequency": 4,
    "token_key": "set_up",
    "definition_es": "Arreglar u organizar algo; o establecer. Ejemplo: 'Programemos una reunión para la próxima semana.'"
  },
  {
    "base": "check out",
    "variants": ["check out", "checks out", "checked out", "checking out"],
    "examples": [
      "We need to check out of the hotel by 11 AM.",
      "Check out this new app!",
      "I'll check it out later."
    ],
    "definition": "To leave a hotel after staying; or to examine something (informal).",
    "category": { "primary": "daily_routine", "secondary": ["actions"] },
    "level": "A2",
    "separable": true,
    "transitivity": "transitive",
    "frequency": 4,
    "token_key": "check_out",
    "definition_es": "Salir de un hotel después de hospedarse; o examinar algo (informal). Ejemplo: 'Tenemos que salir del hotel a las 11 AM.'"
  },
  {
    "base": "run out",
    "variants": ["run out", "runs out", "ran out", "running out"],
    "examples": [
      "We're running out of time!",
      "The store ran out of milk.",
      "Don't let the battery run out."
    ],
    "definition": "To use all of something; to have no more left.",
    "category": { "primary": "problem_solving", "secondary": ["daily_routine"] },
    "level": "A2",
    "separable": false,
    "transitivity": "intransitive",
    "frequency": 4,
    "token_key": "run_out",
    "definition_es": "Agotarse; no tener más. Ejemplo: '¡Se nos está acabando el tiempo!'"
  },
  {
    "base": "bring back",
    "variants": ["bring back", "brings back", "brought back", "bringing back"],
    "examples": [
      "This song brings back memories.",
      "Please bring back my book tomorrow.",
      "The store will bring back the old design."
    ],
    "definition": "To return something; or to cause someone to remember.",
    "category": { "primary": "actions", "secondary": ["emotional"] },
    "level": "A2",
    "separable": true,
    "transitivity": "transitive",
    "frequency": 4,
    "token_key": "bring_back",
    "definition_es": "Devolver algo; o hacer que alguien recuerde. Ejemplo: 'Esta canción trae recuerdos.'"
  },
  {
    "base": "grow up",
    "variants": ["grow up", "grows up", "grew up", "growing up"],
    "examples": [
      "I grew up in a small town.",
      "Where did you grow up?",
      "Children grow up so fast."
    ],
    "definition": "To develop from a child to an adult.",
    "category": { "primary": "relationships", "secondary": ["daily_routine"] },
    "level": "A2",
    "separable": false,
    "transitivity": "intransitive",
    "frequency": 5,
    "token_key": "grow_up",
    "definition_es": "Crecer de niño a adulto. Ejemplo: 'Crecí en un pueblo pequeño.'"
  },
  {
    "base": "go back",
    "variants": ["go back", "goes back", "went back", "going back"],
    "examples": [
      "I want to go back home.",
      "Let's go back to the beginning.",
      "She went back to work after lunch."
    ],
    "definition": "To return to a place or point.",
    "category": { "primary": "movement", "secondary": ["daily_routine"] },
    "level": "A2",
    "separable": false,
    "transitivity": "intransitive",
    "frequency": 5,
    "token_key": "go_back",
    "definition_es": "Volver a un lugar o punto. Ejemplo: 'Quiero volver a casa.'"
  },
  {
    "base": "write down",
    "variants": ["write down", "writes down", "wrote down", "writing down"],
    "examples": [
      "Write down your phone number, please.",
        "I wrote down the important points.",
        "Don't forget to write it down."
      ],
      "definition": "To record something in writing.",
      "category": { "primary": "work_study", "secondary": ["communication"] },
      "level": "A2",
      "separable": true,
      "transitivity": "transitive",
      "frequency": 4,
      "token_key": "write_down",
      "definition_es": "Anotar o escribir algo. Ejemplo: 'Escribe tu número de teléfono, por favor.'"
    },
    {
      "base": "sign up",
      "variants": ["sign up", "signs up", "signed up", "signing up"],
      "examples": [
        "I signed up for a yoga class.",
        "You need to sign up online.",
        "She's signing up for the marathon."
      ],
      "definition": "To register or enroll for something.",
      "category": { "primary": "work_study", "secondary": ["actions"] },
      "level": "A2",
      "separable": true,
      "transitivity": "intransitive",
      "frequency": 4,
      "token_key": "sign_up",
      "definition_es": "Registrarse o inscribirse en algo. Ejemplo: 'Me inscribí en una clase de yoga.'"
    },
    {
      "base": "figure out",
      "variants": ["figure out", "figures out", "figured out", "figuring out"],
      "examples": [
        "I can't figure out this math problem.",
        "She finally figured out the answer.",
        "Let's try to figure it out together."
      ],
      "definition": "To understand or solve something.",
      "category": { "primary": "problem_solving", "secondary": ["work_study"] },
      "level": "A2",
      "separable": true,
      "transitivity": "transitive",
      "frequency": 5,
      "token_key": "figure_out",
      "definition_es": "Entender o resolver algo. Ejemplo: 'No puedo resolver este problema de matemáticas.'"
    }
  ];

// Add additional phrasal verbs
a2Data.phrasal_verbs = a2Data.phrasal_verbs.concat(additionalPhrasalVerbs);
a2Data.metadata.total_entries = a2Data.phrasal_verbs.length;

// Write to file
fs.writeFileSync('data/phrasal-data-A2.json', JSON.stringify(a2Data, null, 2), 'utf8');

console.log(`✅ Archivo A2 recreado con ${a2Data.metadata.total_entries} phrasal verbs esenciales`);
console.log('✓ Incluye: come over, come along');
