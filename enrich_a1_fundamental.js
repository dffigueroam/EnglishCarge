const fs = require('fs');
const path = require('path');

// Palabras fundamentales A1 con estructura rich
const fundamentalWords = [
  // Pronouns (12)
  {
    word: "I",
    pos: "Pronoun",
    origin: "Old English 'ic', one of the oldest pronouns in English, used for the first person singular.",
    meanings: [
      {
        context: "subject_reference",
        definition_en: "The person who is speaking or writing; used as the subject of a verb. Example: 'I am a student'",
        definition_es: "La persona que está hablando o escribiendo; se usa como sujeto de un verbo. Ejemplo: 'Soy estudiante'"
      }
    ]
  },
  {
    word: "you",
    pos: "Pronoun",
    origin: "Old English 'eow', referring to one or more people being addressed.",
    meanings: [
      {
        context: "direct_address",
        definition_en: "The person or people being spoken to. Example: 'You are welcome here'",
        definition_es: "La persona o personas a las que se habla. Ejemplo: 'Eres bienvenido aquí'"
      }
    ]
  },
  {
    word: "he",
    pos: "Pronoun",
    origin: "Old English 'hē', the masculine pronoun for a male person or animal.",
    meanings: [
      {
        context: "masculine_reference",
        definition_en: "A word used to refer to a man or boy. Example: 'He is my brother'",
        definition_es: "Una palabra para referirse a un hombre o niño. Ejemplo: 'Es mi hermano'"
      }
    ]
  },
  {
    word: "she",
    pos: "Pronoun",
    origin: "Old English 'sēo', the feminine pronoun for a female person or animal.",
    meanings: [
      {
        context: "feminine_reference",
        definition_en: "A word used to refer to a woman or girl. Example: 'She is my sister'",
        definition_es: "Una palabra para referirse a una mujer o niña. Ejemplo: 'Es mi hermana'"
      }
    ]
  },
  {
    word: "it",
    pos: "Pronoun",
    origin: "Old English 'hit', used to refer to things, animals, or situations.",
    meanings: [
      {
        context: "object_reference",
        definition_en: "A word used to refer to a thing or animal (not a person). Example: 'The book is here. It is new'",
        definition_es: "Una palabra para referirse a una cosa o animal (no una persona). Ejemplo: 'El libro está aquí. Es nuevo'"
      }
    ]
  },
  {
    word: "we",
    pos: "Pronoun",
    origin: "Old English 'wē', the plural form of 'I' when including others.",
    meanings: [
      {
        context: "group_reference",
        definition_en: "A word used when speaking about yourself and one or more other people. Example: 'We are friends'",
        definition_es: "Una palabra para hablar sobre ti y una o más personas. Ejemplo: 'Somos amigos'"
      }
    ]
  },
  {
    word: "they",
    pos: "Pronoun",
    origin: "Old Norse 'þeir', referring to multiple people or things.",
    meanings: [
      {
        context: "plural_reference",
        definition_en: "A word used to refer to two or more people or things. Example: 'They are students'",
        definition_es: "Una palabra para referirse a dos o más personas o cosas. Ejemplo: 'Son estudiantes'"
      }
    ]
  },
  {
    word: "me",
    pos: "Pronoun",
    origin: "Old English 'mē', the object form of 'I'.",
    meanings: [
      {
        context: "object_reference",
        definition_en: "A word used as the object of a verb or preposition, referring to yourself. Example: 'Give it to me'",
        definition_es: "Una palabra como objeto de un verbo o preposición. Ejemplo: 'Dámelo'"
      }
    ]
  },
  {
    word: "him",
    pos: "Pronoun",
    origin: "Old English 'him', the object form of 'he'.",
    meanings: [
      {
        context: "masculine_object",
        definition_en: "A word used as the object of a verb or preposition for a man or boy. Example: 'I see him'",
        definition_es: "Palabra objeto para un hombre o niño. Ejemplo: 'Lo veo'"
      }
    ]
  },
  {
    word: "her",
    pos: "Pronoun",
    origin: "Old English 'hire', the object form of 'she' and also showing possession.",
    meanings: [
      {
        context: "feminine_object_and_possession",
        definition_en: "A word for the object form of a woman or girl, or showing something belongs to her. Example: 'I see her' or 'her book'",
        definition_es: "Palabra objeto para una mujer o niña, o mostrando posesión. Ejemplo: 'La veo' o 'su libro'"
      }
    ]
  },
  {
    word: "us",
    pos: "Pronoun",
    origin: "Old English 'ūs', the object form of 'we'.",
    meanings: [
      {
        context: "group_object",
        definition_en: "A word used as the object of a verb or preposition for a group including yourself. Example: 'Come with us'",
        definition_es: "Palabra objeto para un grupo que te incluye. Ejemplo: 'Ven con nosotros'"
      }
    ]
  },
  {
    word: "them",
    pos: "Pronoun",
    origin: "Old Norse origin, the object form of 'they'.",
    meanings: [
      {
        context: "plural_object",
        definition_en: "A word used as the object of a verb or preposition for multiple people or things. Example: 'I know them'",
        definition_es: "Palabra objeto para múltiples personas o cosas. Ejemplo: 'Los conozco'"
      }
    ]
  },

  // Articles & Demonstratives (7)
  {
    word: "a",
    pos: "Article",
    origin: "Reduced form of 'an' and 'one', used with consonant sounds.",
    meanings: [
      {
        context: "indefinite_singular",
        definition_en: "Used before a singular noun that starts with a consonant sound. Example: 'a book', 'a car'",
        definition_es: "Se usa antes de un sustantivo singular que comienza con sonido consonántico. Ejemplo: 'un libro', 'un coche'"
      }
    ]
  },
  {
    word: "an",
    pos: "Article",
    origin: "From Old English 'ān' meaning 'one', used with vowel sounds.",
    meanings: [
      {
        context: "indefinite_singular_vowel",
        definition_en: "Used before a singular noun that starts with a vowel sound. Example: 'an apple', 'an hour'",
        definition_es: "Se usa antes de un sustantivo singular que comienza con sonido vocálico. Ejemplo: 'una manzana', 'una hora'"
      }
    ]
  },
  {
    word: "the",
    pos: "Article",
    origin: "Old English 'þē', the definite article used for specific nouns.",
    meanings: [
      {
        context: "definite_article",
        definition_en: "Used before a noun when the person listening knows which one you mean. Example: 'the book I mentioned', 'the sun'",
        definition_es: "Se usa cuando el oyente sabe de cuál se habla. Ejemplo: 'el libro que mencioné', 'el sol'"
      }
    ]
  },
  {
    word: "this",
    pos: "Demonstrative",
    origin: "Old English 'þis', pointing to something near the speaker.",
    meanings: [
      {
        context: "near_reference",
        definition_en: "Used to point to something close to you. Example: 'This is my pen' (pen in my hand)",
        definition_es: "Para señalar algo cerca de ti. Ejemplo: 'Este es mi bolígrafo' (en mi mano)"
      }
    ]
  },
  {
    word: "that",
    pos: "Demonstrative",
    origin: "Old English 'þæt', originally a definite article, pointing to something far away.",
    meanings: [
      {
        context: "distant_reference",
        definition_en: "Used to point to something far from you. Example: 'That is a beautiful house' (house far away)",
        definition_es: "Para señalar algo lejos de ti. Ejemplo: 'Esa es una casa hermosa' (lejos)"
      }
    ]
  },
  {
    word: "these",
    pos: "Demonstrative",
    origin: "Old English plural of 'this'.",
    meanings: [
      {
        context: "near_plural",
        definition_en: "Used to point to multiple things close to you. Example: 'These are my books' (books near me)",
        definition_es: "Para señalar múltiples cosas cerca de ti. Ejemplo: 'Estos son mis libros'"
      }
    ]
  },
  {
    word: "those",
    pos: "Demonstrative",
    origin: "Old English plural of 'that'.",
    meanings: [
      {
        context: "distant_plural",
        definition_en: "Used to point to multiple things far from you. Example: 'Those are beautiful flowers' (flowers far away)",
        definition_es: "Para señalar múltiples cosas lejos de ti. Ejemplo: 'Esas son flores hermosas'"
      }
    ]
  },

  // Common Verbs (8 more missing ones - key ones)
  {
    word: "put",
    pos: "Verb",
    origin: "Old Norse 'putta' meaning to thrust or push forward.",
    meanings: [
      {
        context: "place_object",
        definition_en: "To move something or someone to a particular place. Example: 'Put the book on the table'",
        definition_es: "Mover algo a un lugar particular. Ejemplo: 'Pon el libro en la mesa'"
      },
      {
        context: "wear",
        definition_en: "To place clothing on your body. Example: 'Put on your coat'",
        definition_es: "Ponerse ropa. Ejemplo: 'Ponte el abrigo'"
      }
    ]
  },
  {
    word: "mean",
    pos: "Verb",
    origin: "Old English 'mænan' meaning to have in mind or intend.",
    meanings: [
      {
        context: "definition",
        definition_en: "To have a particular significance or definition. Example: 'What does 'happy' mean?'",
        definition_es: "Tener un significado particular. Ejemplo: '¿Qué significa 'feliz'?'"
      },
      {
        context: "intend",
        definition_en: "To intend or plan to do something. Example: 'I mean to study harder'",
        definition_es: "Intentar o planear hacer algo. Ejemplo: 'Tengo la intención de estudiar más'"
      }
    ]
  },

  // Common Adjectives (10)
  {
    word: "good",
    pos: "Adjective",
    origin: "Old English 'gōd', one of the most basic adjectives in the language.",
    meanings: [
      {
        context: "positive_quality",
        definition_en: "Of high quality; satisfactory or positive. Example: 'That is a good book'",
        definition_es: "De buena calidad; satisfactorio o positivo. Ejemplo: 'Es un buen libro'"
      },
      {
        context: "well_behaved",
        definition_en: "Behaving well; obedient. Example: 'Be a good child'",
        definition_es: "Comportarse bien; obediente. Ejemplo: 'Sé un buen niño'"
      }
    ]
  },
  {
    word: "bad",
    pos: "Adjective",
    origin: "Middle English 'bad', possibly from Old English but origins debated among linguists.",
    meanings: [
      {
        context: "poor_quality",
        definition_en: "Of low quality; not good. Example: 'That is a bad idea'",
        definition_es: "De mala calidad. Ejemplo: 'Esa es una mala idea'"
      },
      {
        context: "harmful",
        definition_en: "Harmful or unpleasant. Example: 'Smoking is bad for your health'",
        definition_es: "Dañino o desagradable. Ejemplo: 'Fumar es malo para tu salud'"
      }
    ]
  },
  {
    word: "big",
    pos: "Adjective",
    origin: "Middle English, possibly from Old Norse 'buggr' meaning important.",
    meanings: [
      {
        context: "size_large",
        definition_en: "Having great size; large. Example: 'She has a big house'",
        definition_es: "De gran tamaño. Ejemplo: 'Ella tiene una casa grande'"
      },
      {
        context: "importance",
        definition_en: "Important or significant. Example: 'That's a big decision'",
        definition_es: "Importante. Ejemplo: 'Esa es una decisión importante'"
      }
    ]
  },
  {
    word: "small",
    pos: "Adjective",
    origin: "Old English 'smæl', originally meaning thin or narrow before extending to size.",
    meanings: [
      {
        context: "size_little",
        definition_en: "Having little size; not large. Example: 'This is a small room'",
        definition_es: "De poco tamaño. Ejemplo: 'Esta es una habitación pequeña'"
      },
      {
        context: "quantity",
        definition_en: "Not much in amount or number. Example: 'I have small chance of winning'",
        definition_es: "Poco en cantidad. Ejemplo: 'Tengo pocas oportunidades de ganar'"
      }
    ]
  },
  {
    word: "new",
    pos: "Adjective",
    origin: "Old English 'niwe', referring to something recently created or acquired.",
    meanings: [
      {
        context: "recently_made",
        definition_en: "Recently created or made; not old. Example: 'I have a new phone'",
        definition_es: "Recientemente creado; no antiguo. Ejemplo: 'Tengo un teléfono nuevo'"
      },
      {
        context: "unfamiliar",
        definition_en: "Not familiar or known before. Example: 'This is new information for me'",
        definition_es: "No familiar antes. Ejemplo: 'Es información nueva para mí'"
      }
    ]
  },
  {
    word: "old",
    pos: "Adjective",
    origin: "Old English 'eald', meaning aged or having existed for a long time.",
    meanings: [
      {
        context: "age_advanced",
        definition_en: "Having lived or existed for a long time. Example: 'My grandfather is old'",
        definition_es: "Ha existido por mucho tiempo. Ejemplo: 'Mi abuelo es viejo'"
      },
      {
        context: "worn",
        definition_en: "Worn or used; not new. Example: 'These are my old shoes'",
        definition_es: "Desgastado; no nuevo. Ejemplo: 'Estos son mis zapatos viejos'"
      }
    ]
  },
  {
    word: "fast",
    pos: "Adjective",
    origin: "Old Norse 'fastr' meaning firmly fixed, later meaning high speed.",
    meanings: [
      {
        context: "speed_quick",
        definition_en: "Moving or happening at high speed. Example: 'He is a fast runner'",
        definition_es: "Que se mueve rápido. Ejemplo: 'Es un corredor rápido'"
      },
      {
        context: "time_quick",
        definition_en: "Happening quickly in time. Example: 'Time went so fast!'",
        definition_es: "Que sucede rápido. Ejemplo: '¡El tiempo pasó muy rápido!'"
      }
    ]
  },
  {
    word: "slow",
    pos: "Adjective",
    origin: "Old English 'slaw', meaning not moving quickly.",
    meanings: [
      {
        context: "speed_unhurried",
        definition_en: "Moving or happening at a low speed. Example: 'The traffic is slow today'",
        definition_es: "Que se mueve lentamente. Ejemplo: 'El tráfico está lento hoy'"
      },
      {
        context: "understanding",
        definition_en: "Taking a long time to understand things. Example: 'He is slow to learn'",
        definition_es: "Que tarda en entender. Ejemplo: 'Tarda en aprender'"
      }
    ]
  },
  {
    word: "easy",
    pos: "Adjective",
    origin: "Old French 'aise' meaning comfort, not difficult.",
    meanings: [
      {
        context: "difficulty_simple",
        definition_en: "Not difficult; simple to do. Example: 'This homework is easy'",
        definition_es: "No difícil; simple. Ejemplo: 'Esta tarea es fácil'"
      },
      {
        context: "comfortable",
        definition_en: "Comfortable and relaxed. Example: 'Feel easy about the decision'",
        definition_es: "Cómodo y relajado. Ejemplo: 'Siéntete tranquilo sobre la decisión'"
      }
    ]
  },
  {
    word: "hard",
    pos: "Adjective",
    origin: "Old English 'heard', meaning not soft; difficult.",
    meanings: [
      {
        context: "texture_solid",
        definition_en: "Firm and solid to touch; not soft. Example: 'This bed is too hard'",
        definition_es: "Firme y sólido al tacto. Ejemplo: 'Esta cama es demasiado dura'"
      },
      {
        context: "difficulty_challenging",
        definition_en: "Difficult to do; requiring effort. Example: 'Math is hard for me'",
        definition_es: "Difícil de hacer. Ejemplo: 'Las matemáticas son difíciles para mí'"
      }
    ]
  },

  // Numbers (9)
  {
    word: "one",
    pos: "Number",
    origin: "Old English 'ān', the first cardinal number.",
    meanings: [
      {
        context: "quantity_single",
        definition_en: "The number 1. Example: 'I have one pen'",
        definition_es: "El número 1. Ejemplo: 'Tengo un bolígrafo'"
      }
    ]
  },
  {
    word: "two",
    pos: "Number",
    origin: "Old English 'twā', the second cardinal number.",
    meanings: [
      {
        context: "quantity_pair",
        definition_en: "The number 2. Example: 'There are two cats'",
        definition_es: "El número 2. Ejemplo: 'Hay dos gatos'"
      }
    ]
  },
  {
    word: "three",
    pos: "Number",
    origin: "Old English 'þrī', the third cardinal number.",
    meanings: [
      {
        context: "quantity",
        definition_en: "The number 3. Example: 'I have three books'",
        definition_es: "El número 3. Ejemplo: 'Tengo tres libros'"
      }
    ]
  },
  {
    word: "four",
    pos: "Number",
    origin: "Old English 'fēower', the fourth cardinal number.",
    meanings: [
      {
        context: "quantity",
        definition_en: "The number 4. Example: 'There are four legs on a table'",
        definition_es: "El número 4. Ejemplo: 'Hay cuatro patas en una mesa'"
      }
    ]
  },
  {
    word: "five",
    pos: "Number",
    origin: "Old English 'fīf', the fifth cardinal number.",
    meanings: [
      {
        context: "quantity",
        definition_en: "The number 5. Example: 'She has five fingers'",
        definition_es: "El número 5. Ejemplo: 'Ella tiene cinco dedos'"
      }
    ]
  },
  {
    word: "six",
    pos: "Number",
    origin: "Old English 'siex', the sixth cardinal number.",
    meanings: [
      {
        context: "quantity",
        definition_en: "The number 6. Example: 'A year has six months plus six more'",
        definition_es: "El número 6. Ejemplo: 'Un año tiene doce meses'"
      }
    ]
  },
  {
    word: "seven",
    pos: "Number",
    origin: "Old English 'seofon', the seventh cardinal number.",
    meanings: [
      {
        context: "quantity",
        definition_en: "The number 7. Example: 'There are seven days in a week'",
        definition_es: "El número 7. Ejemplo: 'Hay siete días en una semana'"
      }
    ]
  },
  {
    word: "eight",
    pos: "Number",
    origin: "Old English 'eahta', the eighth cardinal number.",
    meanings: [
      {
        context: "quantity",
        definition_en: "The number 8. Example: 'An octopus has eight arms'",
        definition_es: "El número 8. Ejemplo: 'Un pulpo tiene ocho brazos'"
      }
    ]
  },
  {
    word: "nine",
    pos: "Number",
    origin: "Old English 'nigon', the ninth cardinal number.",
    meanings: [
      {
        context: "quantity",
        definition_en: "The number 9. Example: 'Cats supposedly have nine lives'",
        definition_es: "El número 9. Ejemplo: 'Los gatos tienen nueve vidas supuestamente'"
      }
    ]
  },
  {
    word: "ten",
    pos: "Number",
    origin: "Old English 'tēon', the tenth cardinal number.",
    meanings: [
      {
        context: "quantity",
        definition_en: "The number 10. Example: 'There are ten fingers and ten toes'",
        definition_es: "El número 10. Ejemplo: 'Hay diez dedos de manos y pies'"
      }
    ]
  },

  // Prepositions (12)
  {
    word: "in",
    pos: "Preposition",
    origin: "Old English 'in', used to show location inside something.",
    meanings: [
      {
        context: "location_inside",
        definition_en: "Inside or within something. Example: 'The keys are in the bag'",
        definition_es: "Dentro o dentro de algo. Ejemplo: 'Las llaves están en la bolsa'"
      },
      {
        context: "time_period",
        definition_en: "During a specific time period. Example: 'I'll see you in one hour'",
        definition_es: "Durante un período de tiempo. Ejemplo: 'Te veré en una hora'"
      }
    ]
  },
  {
    word: "on",
    pos: "Preposition",
    origin: "Old English 'on', pre-positioned to show surface contact.",
    meanings: [
      {
        context: "location_surface",
        definition_en: "On top of or in contact with a surface. Example: 'The book is on the table'",
        definition_es: "Encima de o en contacto con una superficie. Ejemplo: 'El libro está en la mesa'"
      },
      {
        context: "time_day",
        definition_en: "During a specific day. Example: 'I was born on Monday'",
        definition_es: "Durante un día específico. Ejemplo: 'Nací el lunes'"
      }
    ]
  },
  {
    word: "at",
    pos: "Preposition",
    origin: "Old English 'æt', indicating position or location.",
    meanings: [
      {
        context: "location_point",
        definition_en: "At a location or place. Example: 'I waited at the station'",
        definition_es: "En una ubicación. Ejemplo: 'Esperé en la estación'"
      },
      {
        context: "time_exact",
        definition_en: "At a specific time. Example: 'The class starts at 9 o'clock'",
        definition_es: "En una hora específica. Ejemplo: 'La clase comienza a las 9'"
      }
    ]
  },
  {
    word: "to",
    pos: "Preposition",
    origin: "Old English 'tō', showing direction or destination.",
    meanings: [
      {
        context: "direction_destination",
        definition_en: "In the direction of; towards a destination. Example: 'I go to school'",
        definition_es: "Hacia una dirección. Ejemplo: 'Voy a la escuela'"
      },
      {
        context: "time_until",
        definition_en: "Until a specific time. Example: 'From 9 to 5 is my work time'",
        definition_es: "Hasta una hora específica. Ejemplo: 'De 9 a 5 es mi horario'"
      }
    ]
  },
  {
    word: "from",
    pos: "Preposition",
    origin: "Old English 'from', showing origin or source.",
    meanings: [
      {
        context: "origin_source",
        definition_en: "Starting point or source. Example: 'I come from Spain'",
        definition_es: "Punto de inicio u origen. Ejemplo: 'Vengo de España'"
      },
      {
        context: "removal",
        definition_en: "Moving away or separating. Example: 'Take a book from the shelf'",
        definition_es: "Removiendo o separando. Ejemplo: 'Toma un libro del estante'"
      }
    ]
  },
  {
    word: "of",
    pos: "Preposition",
    origin: "Old English 'of', showing possession or relationship.",
    meanings: [
      {
        context: "possession",
        definition_en: "Belonging to or associated with someone. Example: 'The car of my father' or 'My father's car'",
        definition_es: "Perteneciendo a. Ejemplo: 'El coche de mi padre'"
      },
      {
        context: "material",
        definition_en: "Made from a substance. Example: 'A house of wood'",
        definition_es: "Hecho de una sustancia. Ejemplo: 'Una casa de madera'"
      }
    ]
  },
  {
    word: "for",
    pos: "Preposition",
    origin: "Old English 'for', meaning favor, benefit, or duration.",
    meanings: [
      {
        context: "benefit_purpose",
        definition_en: "For the benefit of or with purpose. Example: 'This is a gift for you'",
        definition_es: "Para el beneficio de. Ejemplo: 'Este es un regalo para ti'"
      },
      {
        context: "duration",
        definition_en: "During a period of time. Example: 'I studied for two hours'",
        definition_es: "Durante un período de tiempo. Ejemplo: 'Estudié por dos horas'"
      }
    ]
  },
  {
    word: "with",
    pos: "Preposition",
    origin: "Old English 'wiþ', meaning against, alongside, or together.",
    meanings: [
      {
        context: "accompaniment",
        definition_en: "Together with someone or something. Example: 'I went with my friend'",
        definition_es: "Junto con alguien. Ejemplo: 'Fui con mi amigo'"
      },
      {
        context: "instrument",
        definition_en: "Using a tool or method. Example: 'I eat with a fork'",
        definition_es: "Usando una herramienta. Ejemplo: 'Como con un tenedor'"
      }
    ]
  },
  {
    word: "by",
    pos: "Preposition",
    origin: "Old English 'bi', meaning near, beside, or through.",
    meanings: [
      {
        context: "agent_passive",
        definition_en: "Indicating who did something in passive sentences. Example: 'The book was written by Mark'",
        definition_es: "Quién hizo algo en pasiva. Ejemplo: 'El libro fue escrito por Mark'"
      },
      {
        context: "proximity",
        definition_en: "Near or beside. Example: 'Sit by the window'",
        definition_es: "Cerca o al lado de. Ejemplo: 'Siéntate al lado de la ventana'"
      }
    ]
  },
  {
    word: "about",
    pos: "Preposition",
    origin: "Old English 'aboute' or 'on-butan', meaning around or concerning.",
    meanings: [
      {
        context: "topic_subject",
        definition_en: "Concerning or regarding a topic. Example: 'Tell me about your day'",
        definition_es: "Respecto a o acerca de. Ejemplo: 'Cuéntame sobre tu día'"
      },
      {
        context: "approximately",
        definition_en: "Approximately; near in number. Example: 'About twenty people came'",
        definition_es: "Aproximadamente. Ejemplo: 'Vinieron aproximadamente veinte personas'"
      }
    ]
  },
  {
    word: "up",
    pos: "Preposition",
    origin: "Old English 'upp', meaning toward a higher place.",
    meanings: [
      {
        context: "direction_higher",
        definition_en: "Toward a higher position. Example: 'Walk up the stairs'",
        definition_es: "Hacia arriba. Ejemplo: 'Sube las escaleras'"
      },
      {
        context: "completion",
        definition_en: "Indicating completion or filling. Example: 'Fill up the glass'",
        definition_es: "Indicando completitud. Ejemplo: 'Llena el vaso'"
      }
    ]
  },
  {
    word: "down",
    pos: "Preposition",
    origin: "Old English 'dan' or 'ofdun', meaning toward a lower place.",
    meanings: [
      {
        context: "direction_lower",
        definition_en: "Toward a lower position. Example: 'Walk down the stairs'",
        definition_es: "Hacia abajo. Ejemplo: 'Baja las escaleras'"
      },
      {
        context: "reduction",
        definition_en: "Indicating decrease or reduction. Example: 'Calm down'",
        definition_es: "Indicando reducción. Ejemplo: 'Cálmate'"
      }
    ]
  },

  // Colors (10)
  {
    word: "red",
    pos: "Adjective",
    origin: "Old English 'rēad', the color of blood or fire.",
    meanings: [
      {
        context: "color_crimson",
        definition_en: "The color of blood or a stop sign. Example: 'She wore a red dress'",
        definition_es: "El color de la sangre. Ejemplo: 'Ella llevaba un vestido rojo'"
      }
    ]
  },
  {
    word: "blue",
    pos: "Adjective",
    origin: "Old French 'bleu', the color of the sky.",
    meanings: [
      {
        context: "color_sky",
        definition_en: "The color of the sky or the sea. Example: 'The sky is blue'",
        definition_es: "El color del cielo. Ejemplo: 'El cielo es azul'"
      }
    ]
  },
  {
    word: "green",
    pos: "Adjective",
    origin: "Old English 'grēne', the color of grass and plants.",
    meanings: [
      {
        context: "color_vegetation",
        definition_en: "The color of grass and leaves. Example: 'Green plants look healthy'",
        definition_es: "El color del pasto. Ejemplo: 'Las plantas verdes se ven saludables'"
      }
    ]
  },
  {
    word: "yellow",
    pos: "Adjective",
    origin: "Old English 'geolu', the color of the sun.",
    meanings: [
      {
        context: "color_sun",
        definition_en: "The color of the sun or a ripe banana. Example: 'The sun is yellow'",
        definition_es: "El color del sol. Ejemplo: 'El sol es amarillo'"
      }
    ]
  },
  {
    word: "white",
    pos: "Adjective",
    origin: "Old English 'hwīt', the color of snow.",
    meanings: [
      {
        context: "color_snow",
        definition_en: "The color of snow or milk. Example: 'The walls are white'",
        definition_es: "El color de la nieve. Ejemplo: 'Las paredes son blancas'"
      }
    ]
  },
  {
    word: "black",
    pos: "Adjective",
    origin: "Old English 'blæc', the color of darkness.",
    meanings: [
      {
        context: "color_darkness",
        definition_en: "The darkest color; the absence of light. Example: 'He wore black shoes'",
        definition_es: "El color más oscuro. Ejemplo: 'Llevaba zapatos negros'"
      }
    ]
  },
  {
    word: "brown",
    pos: "Adjective",
    origin: "Old English 'brūn', the color of earth or wood.",
    meanings: [
      {
        context: "color_earth",
        definition_en: "The color of earth or wood. Example: 'Brown hair is common'",
        definition_es: "El color de la tierra. Ejemplo: 'El cabello marrón es común'"
      }
    ]
  },
  {
    word: "pink",
    pos: "Adjective",
    origin: "Dutch 'pinck', a light red color.",
    meanings: [
      {
        context: "color_light_red",
        definition_en: "A light red color; pale red. Example: 'She likes pink flowers'",
        definition_es: "Un color rojo claro. Ejemplo: 'A ella le gustan las flores rosas'"
      }
    ]
  },
  {
    word: "orange",
    pos: "Adjective",
    origin: "From the fruit name, the color between red and yellow.",
    meanings: [
      {
        context: "color_citrus",
        definition_en: "The color between red and yellow; the color of the fruit orange. Example: 'The sunset was orange'",
        definition_es: "El color entre rojo y amarillo. Ejemplo: 'La puesta de sol era naranja'"
      }
    ]
  },
  {
    word: "purple",
    pos: "Adjective",
    origin: "Old English 'purpure', from Latin 'purpura', a royal color.",
    meanings: [
      {
        context: "color_royal",
        definition_en: "The color made by mixing red and blue; a royal color. Example: 'She wore a purple hat'",
        definition_es: "El color entre rojo y azul. Ejemplo: 'Ella llevaba un sombrero púrpura'"
      }
    ]
  }
];

// Read existing A1 vocabulary
const filePath = path.join(__dirname, 'data/vocabulary-data-A1.json');
const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

// Get existing words to avoid duplicates
const existingWords = new Set(data.vocabulary.map(w => w.word.toLowerCase()));

// Filter out words that already exist
const newWords = fundamentalWords.filter(w => !existingWords.has(w.word.toLowerCase()));

console.log(`Found ${newWords.length} new fundamental words to add`);
console.log(`Existing words: ${data.vocabulary.length}`);

// Add new words
data.vocabulary = data.vocabulary.concat(newWords);

// Update metadata
data.metadata.total_words = data.vocabulary.length;

// Write back
fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');

console.log(`✅ Successfully added ${newWords.length} fundamental words`);
console.log(`📊 A1 vocabulary now has ${data.vocabulary.length} total words`);
