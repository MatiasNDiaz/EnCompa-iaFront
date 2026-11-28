// Generado desde los textos de la base (site_content y trainings) por Claude Code
// (Prompt 16). NO se editan desde el panel: por eso se traducen y viven acá.
//
// `source` es la huella del texto en ESPAÑOL del que sale cada traducción
// (fingerprint en src/features/institutional/localize.ts). Si alguien cambia ese texto
// en la base, la traducción deja de aplicarse sola: /en muestra el español (marcado
// lang="es-AR") y el test de idiomas avisa. Ahí hay que actualizar el inglés acá.
// Lectura y pedidos de cambio: docs/TRADUCCIONES.md.

import type { SiteSection, ValueItem } from "@/features/institutional/schemas";

/** es: el texto en español del que sale (para docs/TRADUCCIONES.md). */
export type BlockEn = {
  source: string;
  es: Omit<BlockEn, "source" | "es">;
  title: string | null;
  subtitle: string | null;
  content: string | null;
  quote: string | null;
  items: ValueItem[] | null;
};

export type TrainingEn = {
  source: string;
  es: Omit<TrainingEn, "source" | "es">;
  title: string;
  subtitle: string | null;
  description: string | null;
};

export const SITE_CONTENT_EN: Partial<Record<SiteSection, BlockEn>> = {
  differentiation: {
    source: "c71f152b",
    es: {
      title: "La diferencia está en los detalles",
      subtitle: null,
      content:
        "En En Compañía no buscamos solamente servir algo rico. Queremos que cada detalle haga que la experiencia valga la pena.\n\nNuestra propuesta se construye a partir de la calidad de la materia prima, el cuidado en cada elaboración, la técnica y la formación constante de nuestro equipo. Apostamos a una oferta diferente en La Cumbre, con cafés preparados con conocimiento, cocktails clásicos y de autor elaborados con precisión, y una presentación cuidada de principio a fin.\n\nCreemos que la calidad también se expresa en la manera de recibir, acompañar y atender. Por eso, cada preparación y cada encuentro son una oportunidad para compartir lo que nos apasiona y ofrecer una experiencia especial, cercana y memorable.",
      quote:
        "No buscamos solamente servir algo rico. Queremos que cada detalle haga que la experiencia valga la pena",
      items: null,
    },
    title: "The difference is in the details",
    subtitle: null,
    content:
      "At En Compañía, we don't just want to serve something tasty. We want every detail to make the experience worthwhile.\n\nOur offering is built on the quality of our ingredients, the care in every preparation, technique and the ongoing training of our team. We are betting on something different in La Cumbre, with coffees prepared with knowledge, classic and signature cocktails made with precision, and careful presentation from start to finish.\n\nWe believe quality also shows in the way we welcome, accompany and look after our guests. That's why every preparation and every gathering is a chance to share what we love and to offer a special, warm and memorable experience.",
    quote:
      "We don't just want to serve something tasty. We want every detail to make the experience worthwhile",
    items: null,
  },
  essence: {
    source: "5febd53a",
    es: {
      title: "Calidad en cada detalle",
      subtitle: null,
      content:
        "En En Compañía creemos que una gran experiencia comienza mucho antes de llegar a la mesa. Empieza con la elección de cada ingrediente, la calidad de la materia prima, el conocimiento de quienes preparan cada producto y la dedicación puesta en cada detalle.\n\nNuestra apuesta es ofrecer en La Cumbre una propuesta gastronómica diferente, donde la técnica, la creatividad y la excelencia se encuentren en cada preparación. Desde un café cuidadosamente elaborado hasta un cocktail clásico o una creación de autor, buscamos que cada producto tenga identidad, calidad y una presentación a la altura de lo que queremos transmitir.\n\nPor eso, invertimos especialmente en la formación y capacitación de nuestro equipo. Creemos que el conocimiento se refleja en el resultado y que las personas son una parte esencial de la experiencia. Queremos que cada integrante conozca su oficio, perfeccione sus técnicas y pueda brindar una atención cálida, profesional y cercana.",
      quote: null,
      items: null,
    },
    title: "Quality in every detail",
    subtitle: null,
    content:
      "At En Compañía, we believe a great experience begins long before you reach the table. It starts with the choice of every ingredient, the quality of the raw materials, the knowledge of those who prepare each product and the dedication put into every detail.\n\nOur aim is to offer La Cumbre a different food experience, where technique, creativity and excellence meet in every preparation. From a carefully made coffee to a classic cocktail or a signature creation, we want every product to have identity, quality and a presentation that lives up to what we want to convey.\n\nThat's why we invest especially in training and developing our team. We believe knowledge shows in the result, and that people are an essential part of the experience. We want every team member to know their craft, refine their techniques and offer warm, professional and friendly service.",
    quote: null,
    items: null,
  },
  experience: {
    source: "8c2f5b51",
    es: {
      title: "La experiencia",
      subtitle: null,
      content:
        "Nuestro servicio define cómo se vive En Compañía, desde la primera bienvenida hasta la despedida.",
      quote: null,
      items: [
        {
          title: "Bienvenido",
          description: "Un saludo genuino, atención presente y una sensación de pertenencia.",
        },
        {
          title: "A gusto",
          description:
            "Un ambiente relajado, cómodo para venir solo, con amigos, en pareja o en familia.",
        },
        {
          title: "Con ganas de volver",
          description:
            "Consistencia, pequeños detalles y recomendaciones que demuestren que importa cada visita.",
        },
      ],
    },
    title: "The experience",
    subtitle: null,
    content:
      "Our service defines how En Compañía is experienced, from the first welcome to the goodbye.",
    quote: null,
    items: [
      {
        title: "Welcome",
        description: "A genuine greeting, attentive service and a sense of belonging.",
      },
      {
        title: "At ease",
        description:
          "A relaxed atmosphere, comfortable whether you come alone, with friends, as a couple or with family.",
      },
      {
        title: "Wanting to come back",
        description:
          "Consistency, small details and recommendations that show every visit matters.",
      },
    ],
  },
  history: {
    source: "bc763e26",
    es: {
      title: "Una historia que nació alrededor de una mesa",
      subtitle: null,
      content:
        "Hay historias que comienzan con un viaje, otras con un sueño. La de En Compañía nació de una pasión compartida: descubrir nuevos sabores, disfrutar de un buen café y encontrar en cada salida ese lugar especial al que siempre dan ganas de volver.\n\nSomos una familia que llegó desde Suiza y encontró en La Cumbre un lugar para echar raíces. Con el tiempo, fuimos construyendo nuestra vida alrededor de pequeños grandes placeres: salir a comer, conocer propuestas gastronómicas, degustar cafés de distintos rincones del mundo y, sobre todo, compartir momentos con familia y amigos.\n\nDe esos encuentros, de tantos sabores descubiertos y de las ganas de tener un lugar propio, nació En Compañía. Un emprendimiento familiar que reúne aquello que tanto disfrutamos, sumando nuestra historia y nuestras raíces suizas a una propuesta gastronómica con identidad propia.\n\nAsí imaginamos este espacio: un lugar donde convivan distintas culturas, sabores y aromas; donde cada café invite a hacer una pausa, cada plato despierte curiosidad y cada encuentro se convierta en un lindo recuerdo.\n\nPorque En Compañía no nació solamente para abrir las puertas de un café y bar. Nació para compartir aquello que nos apasiona y crear un lugar donde todos puedan sentirse parte.",
      quote:
        "De nuestras raíces, nuestros viajes y el placer de compartir, nació un lugar para encontrarnos",
      items: null,
    },
    title: "A story born around a table",
    subtitle: null,
    content:
      "Some stories begin with a journey, others with a dream. En Compañía's was born from a shared passion: discovering new flavors, enjoying a good coffee and finding, on every outing, that special place you always want to come back to.\n\nWe are a family that came from Switzerland and found in La Cumbre a place to put down roots. Over time, we built our life around small big pleasures: eating out, discovering new places to eat, tasting coffees from different corners of the world and, above all, sharing moments with family and friends.\n\nFrom those gatherings, from so many flavors discovered and from the wish to have a place of our own, En Compañía was born. A family business that brings together everything we love, adding our story and our Swiss roots to a food offering with an identity of its own.\n\nThat is how we imagined this space: a place where different cultures, flavors and aromas come together; where every coffee invites you to pause, every dish sparks curiosity and every gathering becomes a lovely memory.\n\nBecause En Compañía was not born just to open the doors of a café and bar. It was born to share what we love and to create a place where everyone can feel they belong.",
    quote: "From our roots, our travels and the joy of sharing, a place to come together was born",
    items: null,
  },
  home_hero: {
    source: "ccf00988",
    es: {
      title: "Donde los encuentros saben mejor.",
      subtitle: "Café · Tapeo · Cocktails",
      content:
        "Hay lugares a los que siempre dan ganas de volver. Un café, algo rico para compartir y ese momento que se disfruta un poquito más. Bienvenidos a En Compañía.",
      quote: null,
      items: null,
    },
    title: "Where gatherings taste better.",
    subtitle: "Coffee · Tapas · Cocktails",
    content:
      "There are places you always want to come back to. A coffee, something tasty to share and that moment you enjoy just a little bit more. Welcome to En Compañía.",
    quote: null,
    items: null,
  },
  mission: {
    source: "c0e144a0",
    es: {
      title: "Nuestra misión",
      subtitle: null,
      content:
        "Crear momentos que merezcan ser recordados, ofreciendo productos de calidad, una propuesta gastronómica cuidada y un servicio cálido y profesional. Queremos que cada visita sea una experiencia para disfrutar y compartir.",
      quote: null,
      items: null,
    },
    title: "Our mission",
    subtitle: null,
    content:
      "To create moments worth remembering, offering quality products, a carefully crafted food offering and warm, professional service. We want every visit to be an experience to enjoy and share.",
    quote: null,
    items: null,
  },
  moments: {
    source: "ea84d74c",
    es: {
      title: "Un mismo lugar, diferentes momentos",
      subtitle: null,
      content:
        "La propuesta cambia durante el día, pero el nivel de atención y la identidad son siempre los mismos.",
      quote: null,
      items: [
        {
          title: "Mañana · Café y pastelería",
          description:
            "Buen café, brunch, opciones dulces y sándwiches. Servicio ágil, cálido y cuidadoso.",
        },
        {
          title: "Mediodía · Algo rico y simple",
          description: "Carta acotada, sándwiches y un menú del día rotativo.",
        },
        {
          title: "Tarde / noche · Bar y tapeo",
          description: "Cócteles clásicos y de autor, vinos y un tapeo creativo para acompañar.",
        },
      ],
    },
    title: "One place, different moments",
    subtitle: null,
    content:
      "What we offer changes throughout the day, but the level of care and our identity always stay the same.",
    quote: null,
    items: [
      {
        title: "Morning · Coffee and pastries",
        description:
          "Good coffee, brunch, sweet options and sandwiches. Quick, warm and attentive service.",
      },
      {
        title: "Midday · Something tasty and simple",
        description: "A short menu, sandwiches and a rotating daily menu.",
      },
      {
        title: "Afternoon / evening · Bar and tapas",
        description: "Classic and signature cocktails, wines and creative tapas to go with them.",
      },
    ],
  },
  name_meaning: {
    source: "ee7c2912",
    es: {
      title: "¿Qué significa En Compañía?",
      subtitle: null,
      content:
        "El nombre expresa el centro del proyecto: las personas y los momentos que compartimos.",
      quote: null,
      items: [
        {
          title: "Encuentro",
          description:
            "Un punto de reunión donde siempre haya espacio para conversar, disfrutar o simplemente estar.",
        },
        {
          title: "Cercanía",
          description:
            "Que cada cliente se sienta recibido, reconocido y cómodo, sea local o visitante. Con un portafolio para que todos encuentren algo que les guste.",
        },
        {
          title: "Calidad sin distancia",
          description:
            "Café, gastronomía, vinos y coctelería cuidados, en un ambiente accesible y sin pretensiones.",
        },
      ],
    },
    title: "What does En Compañía mean?",
    subtitle: null,
    content: "The name expresses the heart of the project: people and the moments we share.",
    quote: null,
    items: [
      {
        title: "Gathering",
        description: "A meeting point where there is always room to talk, enjoy or simply be.",
      },
      {
        title: "Closeness",
        description:
          "We want every guest to feel welcomed, recognized and comfortable, whether local or visiting. With a range of options so everyone finds something they like.",
      },
      {
        title: "Quality without distance",
        description:
          "Carefully made coffee, food, wines and cocktails, in an accessible, unpretentious setting.",
      },
    ],
  },
  offer_cocktails: {
    source: "10472bd6",
    es: {
      title: "Cocktails",
      subtitle: "El momento de brindar también tiene su lugar",
      content: "Clásicos, aperitivos y creaciones de autor.",
      quote: null,
      items: null,
    },
    title: "Cocktails",
    subtitle: "The moment to raise a glass has its place too",
    content: "Classics, aperitifs and signature creations.",
    quote: null,
    items: null,
  },
  offer_coffee: {
    source: "3057c9f0",
    es: {
      title: "Café",
      subtitle: "El arte de preparar una buena taza",
      content: "Cafés clásicos, especiales, fríos y filtrados.",
      quote: null,
      items: null,
    },
    title: "Coffee",
    subtitle: "The art of making a good cup",
    content: "Classic, specialty, iced and filter coffees.",
    quote: null,
    items: null,
  },
  offer_tapas: {
    source: "14f4b56f",
    es: {
      title: "Tapeo",
      subtitle: "Pequeños grandes placeres para compartir",
      content: "Opciones para compartir.",
      quote: null,
      items: null,
    },
    title: "Tapas",
    subtitle: "Small, big pleasures to share",
    content: "Options for sharing.",
    quote: null,
    items: null,
  },
  values: {
    source: "ceff34be",
    es: {
      title: "Nuestros valores",
      subtitle: null,
      content: null,
      quote: null,
      items: [
        {
          title: "CALIDAD",
          description:
            "Elegimos cuidadosamente cada producto y cada materia prima. La calidad es nuestro punto de partida.",
        },
        {
          title: "CONOCIMIENTO Y FORMACIÓN",
          description: "Aprender, perfeccionar técnicas y crecer para ofrecer siempre lo mejor.",
        },
        {
          title: "EXCELENCIA EN CADA DETALLE",
          description:
            "Cuidamos la preparación, la presentación y el servicio, porque todo forma parte de la experiencia.",
        },
        {
          title: "CREATIVIDAD E IDENTIDAD",
          description:
            "Una propuesta que combina sabores, técnicas y tradiciones para ofrecer algo propio y diferente.",
        },
        {
          title: "HOSPITALIDAD",
          description:
            "Recibir bien, atender con calidez y hacer que cada persona se sienta cómoda y bienvenida.",
        },
      ],
    },
    title: "Our values",
    subtitle: null,
    content: null,
    quote: null,
    items: [
      {
        title: "QUALITY",
        description:
          "We carefully choose every product and every ingredient. Quality is our starting point.",
      },
      {
        title: "KNOWLEDGE AND TRAINING",
        description: "Learning, refining techniques and growing to always offer the best.",
      },
      {
        title: "EXCELLENCE IN EVERY DETAIL",
        description:
          "We care for the preparation, the presentation and the service, because it is all part of the experience.",
      },
      {
        title: "CREATIVITY AND IDENTITY",
        description:
          "An offering that combines flavors, techniques and traditions to create something of our own and different.",
      },
      {
        title: "HOSPITALITY",
        description:
          "Welcoming people well, serving with warmth and making everyone feel comfortable and welcome.",
      },
    ],
  },
  vision: {
    source: "6c46200a",
    es: {
      title: "Nuestra visión",
      subtitle: null,
      content:
        "Convertirnos en un espacio de referencia en La Cumbre por la calidad de nuestra propuesta, la excelencia de nuestro servicio y una manera diferente de disfrutar la gastronomía.",
      quote: null,
      items: null,
    },
    title: "Our vision",
    subtitle: null,
    content:
      "To become a place of reference in La Cumbre for the quality of our offering, the excellence of our service and a different way to enjoy food.",
    quote: null,
    items: null,
  },
};

export const TRAININGS_EN: Record<string, TrainingEn> = {
  cafe: {
    source: "7f4cc74c",
    es: {
      title: "El café también es conocimiento",
      subtitle: null,
      description:
        "Detrás de cada taza hay mucho más que una preparación: hay técnica, práctica, dedicación y pasión por hacer las cosas bien. Por eso, nuestro equipo se capacitó junto a Doppio Project y logró la certificación CSP Barista Skills – Foundation, de la Specialty Coffee Association (SCA).\n\nUna experiencia de aprendizaje que nos permitió incorporar conocimientos, perfeccionar habilidades y seguir creciendo en el mundo del café. Porque creemos que cada detalle importa y que ofrecer una buena experiencia empieza mucho antes de que la taza llegue a tu mesa.",
    },
    title: "Coffee is also knowledge",
    subtitle: null,
    description:
      "Behind every cup there is much more than a preparation: there is technique, practice, dedication and a passion for doing things well. That's why our team trained with Doppio Project and earned the CSP Barista Skills – Foundation certification from the Specialty Coffee Association (SCA).\n\nA learning experience that allowed us to gain knowledge, refine our skills and keep growing in the world of coffee. Because we believe every detail matters, and that a good experience begins long before the cup reaches your table.",
  },
  cocteleria: {
    source: "398b51eb",
    es: {
      title: "COCTELERÍA | TÉCNICA, CREATIVIDAD Y PERSONALIDAD",
      subtitle: "Una propuesta que combina técnica, creatividad y pasión por los sabores.",
      description:
        "La coctelería es un universo de posibilidades donde cada ingrediente, cada combinación y cada técnica aportan personalidad a una preparación.\n\nPor eso, nuestro equipo recibió capacitación en coctelería clásica y creaciones de autor, elaboración de jarabes, tinturas y espumas, además de técnicas de preparación, presentación y servicio.\n\nUn recorrido de aprendizaje que nos permitió explorar nuevas combinaciones, incorporar herramientas y dominar cada etapa, desde la elaboración hasta el momento de llevar cada bebida a la mesa.\n\nPorque creemos que la creatividad necesita técnica, que la calidad está en los detalles y que cada encuentro merece una propuesta especial.\n\nEn Compañía. Donde los encuentros saben mejor.",
    },
    title: "COCKTAILS | TECHNIQUE, CREATIVITY AND PERSONALITY",
    subtitle: "An offering that combines technique, creativity and a passion for flavors.",
    description:
      "Cocktail-making is a world of possibilities, where every ingredient, every combination and every technique gives a drink its own personality.\n\nThat's why our team trained in classic cocktails and signature creations, making syrups, tinctures and foams, as well as preparation, presentation and service techniques.\n\nA learning journey that allowed us to explore new combinations, add new tools and master every stage, from preparation to the moment each drink reaches the table.\n\nBecause we believe creativity needs technique, that quality lies in the details and that every gathering deserves something special.\n\nEn Compañía. Where gatherings taste better.",
  },
};
