# Traducciones del sitio (español | inglés)

Archivo generado con `npm run i18n:doc` desde `messages/es.json` y `messages/en.json`.
No se edita a mano: para cambiar un texto, se cambia en `messages/` y se vuelve a generar.

- Son los **textos fijos** de la web: menú, botones, títulos, etiquetas, horarios, la
  página 404 y las descripciones de las fotos. El español es el oficial y no cambia.
- Al final, los **textos institucionales y las formaciones** (historia, esencia,
  momentos, hero…): vienen de la base pero no se editan desde el panel.
- **No están acá** los textos que se cargan desde el panel (carta, categorías,
  productos, plato del día, novedades, horarios y excepciones): se muestran siempre en
  español, también en la versión en inglés.
- `{nombre}` es un dato que se completa solo (por ejemplo, el nombre de una sección).

## Títulos y descripciones para Google y redes

| Español | Inglés | Clave |
|---|---|---|
| En Compañía · Café · Tapeo · Cocktails | En Compañía · Coffee · Tapas · Cocktails | `meta.defaultTitle` |
| Café · Tapeo · Cocktails en La Cumbre, Córdoba. Donde los encuentros saben mejor. | Coffee · Tapas · Cocktails in La Cumbre, Córdoba. Where gatherings taste better. | `meta.defaultDescription` |
| Nuestra historia | Our story | `meta.about.title` |
| Una familia que llegó desde Suiza y encontró en La Cumbre un lugar para echar raíces. | A family that came from Switzerland and found in La Cumbre a place to put down roots. | `meta.about.description` |
| Formación y experiencia | Training and experience | `meta.training.title` |
| Detrás de cada experiencia, hay conocimiento: la formación de nuestro equipo en café y coctelería, y las personas detrás de cada encuentro. | Behind every experience, there is knowledge: our team's training in coffee and cocktails, and the people behind every gathering. | `meta.training.description` |
| Recorré el espacio | Explore the space | `meta.tour.title` |
| El salón, la barra, nuestros rincones y los detalles de En Compañía, en fotos reales. | The dining room, the bar, our corners and the details of En Compañía, in real photos. | `meta.tour.description` |
| Galería | Gallery | `meta.gallery.title` |
| Fotos y videos de En Compañía: el café, el tapeo, los cocktails, el equipo y los momentos. | Photos and videos of En Compañía: coffee, tapas, cocktails, the team and the moments. | `meta.gallery.description` |
| Ubicación y contacto | Location and contact | `meta.location.title` |
| Cómo llegar a En Compañía, en La Cumbre, Córdoba: dirección, horarios y redes. | How to get to En Compañía in La Cumbre, Córdoba: address, opening hours and social media. | `meta.location.description` |
| Novedades | News | `meta.news.title` |
| Eventos, promociones y propuestas especiales de En Compañía, en La Cumbre, Córdoba. | Events, promotions and special offers at En Compañía, in La Cumbre, Córdoba. | `meta.news.description` |
| Nuestra carta | Our menu | `meta.menu.title` |
| Carta de En Compañía: cafetería, desayunos y brunch, pastelería, sandwiches, tapeo, coctelería, bebidas y destilados. | En Compañía's menu: coffee, breakfast and brunch, pastries, sandwiches, tapas, cocktails, drinks and spirits. | `meta.menu.description` |
| {name} en la carta de {site}, La Cumbre, Córdoba. | {name} on the menu at {site}, La Cumbre, Córdoba. | `meta.menuSection.description` |

## Comunes a todo el sitio (menú, botones, pie, accesibilidad)

| Español | Inglés | Clave |
|---|---|---|
| Donde los encuentros saben mejor. | Where gatherings taste better. | `common.brand.claim` |
| Donde los encuentros · saben mejor. | Where gatherings · taste better. | `common.brand.claimLines` |
| Café · Tapeo · Cocktails | Coffee · Tapas · Cocktails | `common.brand.descriptor` |
| La Cumbre, Córdoba | La Cumbre, Córdoba | `common.brand.locality` |
| Entrá. Recorré. Descubrí. | Come in. Look around. Discover. | `common.brand.concept` |
| Inicio | Home | `common.nav.home` |
| Nuestra carta | Our menu | `common.nav.menu` |
| Nosotros | About us | `common.nav.about` |
| Formación | Training | `common.nav.training` |
| Galería | Gallery | `common.nav.gallery` |
| Ubicación | Location | `common.nav.location` |
| Novedades | News | `common.nav.news` |
| Ver carta | View menu | `common.viewMenu` |
| Mirá la galería | See the gallery | `common.exploreSpace` |
| Cómo llegar | Get directions | `common.getDirections` |
| Ubicación y contacto | Location and contact | `common.locationAndContact` |
| Ver más | See more | `common.seeMore` |
| Volver al inicio | Back to home | `common.backHome` |
| Volver | Back | `common.back` |
| Anterior | Previous | `common.previous` |
| Siguiente | Next | `common.next` |
| Foto pendiente | Photo coming soon | `common.photoPending` |
| Imagen ilustrativa | Illustrative image | `common.illustrative` |
| Muy pronto vas a encontrar acá la dirección y los horarios. | Our address and opening hours will be here very soon. | `common.soon.address` |
| Seguinos | Follow us | `common.footer.follow` |
| Secciones | Sections | `common.footer.sections` |
| Contacto | Contact | `common.footer.contact` |
| Página realizada por | Website by | `common.footer.madeBy` |
| En Compañía · Inicio | En Compañía · Home | `common.a11y.homeLink` |
| Principal | Main | `common.a11y.mainNav` |
| Cambiar idioma | Change language | `common.a11y.changeLanguage` |
| Abrir menú | Open menu | `common.a11y.openMenu` |
| Menú | Menu | `common.a11y.menu` |
| Cerrar menú | Close menu | `common.a11y.closeMenu` |
| {network} de {name} (se abre en otra pestaña) | {name} on {network} (opens in a new tab) | `common.a11y.socialLink` |
| Llamar al {phone} | Call {phone} | `common.a11y.call` |
| Volver arriba | Back to top | `common.a11y.backToTop` |
| Saltar al contenido | Skip to content | `common.a11y.skipToContent` |
| Bienvenida | Welcome | `common.a11y.welcome` |
| Redes sociales | Social media | `common.a11y.socialNetworks` |
| Ampliar: {alt} | Enlarge: {alt} | `common.a11y.enlarge` |
| Cerrar | Close | `common.a11y.close` |

## Inicio

| Español | Inglés | Clave |
|---|---|---|
| Bienvenida a En Compañía | Welcome to En Compañía | `home.welcomeLabel` |
| Nuestra propuesta | What we offer | `home.offer.title` |
| Ver en la carta | See on the menu | `home.offer.seeInMenu` |
| Hoy en En Compañía | Today at En Compañía | `home.today.title` |
| Plato del día · {moment} | Dish of the day · {moment} | `home.today.specialLabel` |
| Detrás de cada experiencia, hay conocimiento | Behind every experience, there is knowledge | `home.team.title` |
| Formación y experiencia | Training and experience | `home.team.cta` |

## Carta

| Español | Inglés | Clave |
|---|---|---|
| Mañana | Morning | `menu.moments.morning.label` |
| de la mañana | for the morning | `menu.moments.morning.of` |
| Mediodía | Midday | `menu.moments.midday.label` |
| del mediodía | for midday | `menu.moments.midday.of` |
| Tarde / Noche | Afternoon / Evening | `menu.moments.evening.label` |
| de la tarde / noche | for the afternoon / evening | `menu.moments.evening.of` |
| Ver la carta {moment} | View the menu {moment} | `menu.moments.viewMenuOf` |
| Platos del día | Dishes of the day | `menu.specialsTitle` |
| Carta {moment} | Menu {moment} | `menu.menuOf` |
| Carta · {moment} | Menu · {moment} | `menu.menuMoment` |
| Ver carta completa | View full menu | `menu.fullMenu` |
| La carta | The menu | `menu.label` |
| Muy pronto vas a poder ver la carta completa. | Our full menu will be here very soon. | `menu.soon` |
| Todavía no hay secciones cargadas para este momento. | There are no sections for this time of day yet. | `menu.emptyMoment` |
| Secciones de la carta | Menu sections | `menu.sectionsLabel` |
| Quitar el filtro {moment}: ver la sección completa | Remove the {moment} filter: see the full section | `menu.removeFilter` |
| {name} no forma parte de la carta {moment}. | {name} is not on the menu {moment}. | `menu.notInMoment` |
| Otras secciones de la carta | Other menu sections | `menu.otherSections` |
| Filtrar la carta por momento del día | Filter the menu by time of day | `menu.filterLabel` |
| Todo | All | `menu.all` |
| Sin stock hoy | Out of stock today | `menu.outOfStock` |
| De la casa | House special | `menu.houseSpecial` |
| Ingredientes | Ingredients | `menu.ingredients` |
| Precio a confirmar | Price to be confirmed | `menu.priceTbc` |

## Plato del día

| Español | Inglés | Clave |
|---|---|---|
| Mañana | Morning | `specials.moments.morning` |
| Mediodía | Midday | `specials.moments.midday` |
| Tarde / Noche | Afternoon / Evening | `specials.moments.evening` |
| de la mañana | Morning | `specials.momentsOf.morning` |
| del mediodía | Midday | `specials.momentsOf.midday` |
| de la tarde / noche | Afternoon / evening | `specials.momentsOf.evening` |
| Plato del día · {moment} | Dish of the day · {moment} | `specials.labelWithMoment` |
| Plato {moment} | {moment} dish | `specials.dishOf` |
| Ingredientes | Ingredients | `specials.ingredients` |
| a | – | `specials.to` |

## Horarios

| Español | Inglés | Clave |
|---|---|---|
| Cerrado | Closed | `hours.closed` |
| a | – | `hours.to` |
| y | and | `hours.and` |
| Hoy | Today | `hours.today` |
| Hoy: | Today: | `hours.todayColon` |
| Ver horarios | See opening hours | `hours.seeHours` |
| Días especiales | Special days | `hours.specialDays` |

## Página no encontrada (404)

| Español | Inglés | Clave |
|---|---|---|
| Página no encontrada | Page not found | `notFound.metaTitle` |
| Esta página no está en la carta | This page is not on the menu | `notFound.title` |
| El enlace puede estar roto o la página ya no existe. | The link may be broken, or the page no longer exists. | `notFound.text` |

## Error al cargar una sección

| Español | Inglés | Clave |
|---|---|---|
| No pudimos cargar esta sección | We couldn't load this section | `error.title` |
| Probá de nuevo en unos segundos. | Please try again in a few seconds. | `error.text` |
| Reintentar | Try again | `error.retry` |
| Volver al inicio | Back to home | `error.backHome` |

## Nosotros

| Español | Inglés | Clave |
|---|---|---|
| Nosotros | About us | `about.bannerTitle` |
| Todo empieza con una idea. Y algunas ideas nacen para compartirse. | Everything starts with an idea. And some ideas are born to be shared. | `about.historyLead` |
| Misión y visión | Mission and vision | `about.missionVisionLabel` |
| Nuestra esencia | Our essence | `about.essenceLabel` |
| La experiencia | The experience | `about.experienceLabel` |
| El servicio en el salón | Service in the dining room | `about.serviceLabel` |

## Formación

| Español | Inglés | Clave |
|---|---|---|
| Detrás de cada experiencia, hay conocimiento | Behind every experience, there is knowledge | `training.bannerTitle` |
| Invertimos especialmente en la formación y capacitación de nuestro equipo. Creemos que el conocimiento se refleja en el resultado y que las personas son una parte esencial de la experiencia. Queremos que cada integrante conozca su oficio, perfeccione sus técnicas y pueda brindar una atención cálida, profesional y cercana. | We invest especially in training and developing our team. We believe knowledge shows in the result, and that people are an essential part of the experience. We want every team member to know their craft, refine their techniques and offer warm, professional and friendly service. | `training.introFallback` |
| Fotos de {title} | Photos of {title} | `training.photosOf` |
| Institución | Institution | `training.details.organization` |
| Instructor/a | Instructor | `training.details.instructor` |
| Certificación | Certification | `training.details.certificate` |
| Certificado de {title} | {title} certificate | `training.certificateOf` |
| Certificado: {name} | Certificate: {name} | `training.certificateAlt` |
| Certificado — foto pendiente | Certificate — photo coming soon | `training.certificatePending` |
| Del grano a la taza | From bean to cup | `training.learn.cafe.title` |
| Espresso · Molinos y calibración · Leche · Recetas · Organización de la barra | Espresso · Grinders and calibration · Milk · Recipes · Organizing the bar | `training.learn.cafe.items` |
| Más que un café o un bar, un lugar para encontrarnos. | More than a café or a bar, a place to come together. | `training.team.title` |
| Cuidar los detalles. Ayudarnos. Comunicar. Hacer que cada persona sienta que pertenece. | Caring for the details. Helping each other. Communicating. Making everyone feel they belong. | `training.team.commitment` |
| COCINA \| OFICIO, SABOR Y DEDICACIÓN | KITCHEN \| CRAFT, FLAVOR AND DEDICATION | `training.kitchen.title` |
| Detrás de cada plato hay un equipo que trabaja en conjunto, con orden, tiempos cuidados y atención en cada paso. | Behind every dish there is a team working together, with order, careful timing and attention at every step. | `training.kitchen.intro` |
| Antes de llegar a la mesa | Before it reaches the table | `training.kitchen.beforeTitle` |
| Una gran experiencia comienza mucho antes de llegar a la mesa. | A great experience begins long before you reach the table. | `training.kitchen.before` |
| Organización, limpieza y preparación previa: cada servicio empieza mucho antes de abrir, para que en el momento justo todo salga a tiempo y como tiene que salir. | Organization, cleanliness and preparation: every service starts long before we open, so that at the right moment everything comes out on time and just as it should. | `training.kitchen.beforeText` |
| Ingredientes y oficio | Ingredients and craft | `training.kitchen.startsTitle` |
| Empieza con la elección de cada ingrediente, la calidad de la materia prima, el conocimiento de quienes preparan cada producto y la dedicación puesta en cada detalle. | It starts with the choice of every ingredient, the quality of the raw materials, the knowledge of those who prepare each product and the dedication put into every detail. | `training.kitchen.starts` |
| Probamos, ajustamos y cuidamos cada preparación, porque lo que llega a la mesa es el resultado del trabajo de todo un equipo. | We taste, adjust and look after every preparation, because what reaches the table is the result of the work of a whole team. | `training.kitchen.startsText` |

## Recorré el espacio

| Español | Inglés | Clave |
|---|---|---|
| Ambientes | Spaces | `tour.areasLabel` |
| Fotos de {title} | Photos of {title} | `tour.photosOf` |
| El salón | The dining room | `tour.areas.salon.title` |
| Mesas, espacios y ambientación. | Tables, spaces and atmosphere. | `tour.areas.salon.description` |
| La barra | The bar | `tour.areas.barra.title` |
| Cafetería, preparación y detalles. | Coffee, preparation and details. | `tour.areas.barra.description` |
| Nuestros rincones | Our corners | `tour.areas.rincones.title` |
| Sectores especiales del establecimiento. | Special spots around the place. | `tour.areas.rincones.description` |
| Los detalles | The details | `tour.areas.detalles.title` |
| Decoración, iluminación y elementos que construyen la identidad. | Decor, lighting and the elements that shape our identity. | `tour.areas.detalles.description` |

## Galería

| Español | Inglés | Clave |
|---|---|---|
| Fotos y videos | Photos and videos | `gallery.label` |
| Café y tapeo | Coffee and tapas | `gallery.filters.cafe-y-tapeo` |
| Cocktails | Cocktails | `gallery.filters.cocktails` |
| Equipo | Team | `gallery.filters.equipo` |
| Momentos | Moments | `gallery.filters.momentos` |
| Todo | All | `gallery.all` |
| Filtrar la galería | Filter the gallery | `gallery.filterLabel` |
| Fotos de la galería | Gallery photos | `gallery.photosLabel` |
| Ver más ({count}) | See more ({count}) | `gallery.seeMore` |

## Ubicación

| Español | Inglés | Clave |
|---|---|---|
| Dirección, horarios y contacto | Address, opening hours and contact | `location.label` |
| Dirección | Address | `location.address` |
| Muy pronto vas a encontrar acá la dirección. | Our address will be here very soon. | `location.soonAddress` |
| Horarios | Opening hours | `location.hours` |
| Contacto | Contact | `location.contact` |
| Escribinos por WhatsApp | Message us on WhatsApp | `location.whatsapp` |
| Redes | Social media | `location.social` |
| Mapa de ubicación de {name} | Map showing where {name} is | `location.mapTitle` |
| Mapa muy pronto | Map coming soon | `location.mapSoon` |
| Cuando esté cargada la ubicación, vas a ver el mapa acá. | Once our location is added, you'll see the map here. | `location.mapSoonText` |

## Novedades

| Español | Inglés | Clave |
|---|---|---|
| Lo que pasa en En Compañía | What's happening at En Compañía | `news.bannerTitle` |
| Eventos, promociones y propuestas especiales. | Events, promotions and special offers. | `news.bannerIntro` |
| Novedades publicadas | Published news | `news.listLabel` |
| Todavía no hay novedades | No news yet | `news.emptyTitle` |
| Muy pronto vas a encontrar acá nuestros eventos y propuestas especiales. | Our events and special offers will be here very soon. | `news.emptyText` |
| Ver la carta | View the menu | `news.viewMenu` |
| Video: {title} | Video: {title} | `news.videoLabel` |
| Tu navegador no puede reproducir este video. | Your browser can't play this video. | `news.videoUnsupported` |
| Título de la novedad | News title | `news.previewTitle` |
| La descripción aparece acá. | The description will appear here. | `news.previewDescription` |
| Novedades | News | `news.badge` |

## Descripciones de las fotos (para lectores de pantalla y Google)

| Español | Inglés | Clave |
|---|---|---|
| La fachada de En Compañía desde la calle | En Compañía's façade from the street | `photos.fachada-calle` |
| La fachada completa de En Compañía, vista de frente | En Compañía's full façade, seen from the front | `photos.fachada-frente` |
| El cartel iluminado de En Compañía sobre los toldos | En Compañía's illuminated sign above the awnings | `photos.cartel-toldos` |
| El cartel iluminado entre la hiedra, de noche | The illuminated sign among the ivy, at night | `photos.cartel-noche` |
| Botellas y vasos sobre la barra de piedra del patio | Bottles and glasses on the stone bar in the patio | `photos.patio-botellas` |
| La barra del patio bajo la hiedra y el cartel iluminado | The patio bar under the ivy and the illuminated sign | `photos.patio-barra-hiedra` |
| Gente conversando en la barra junto a la ventana | People chatting at the bar by the window | `photos.barra-ventana` |
| El botellero iluminado de la barra | The bar's illuminated bottle shelf | `photos.botellero` |
| Copas y una lámpara encendida sobre la barra del patio, de noche | Glasses and a lit lamp on the patio bar, at night | `photos.copas-lampara` |
| La barra con el botellero iluminado y gente conversando | The bar with its illuminated bottle shelf and people chatting | `photos.barra-noche` |
| Café filtrado sirviéndose entre cafeteras y prensas | Filter coffee being poured among coffee makers and presses | `photos.cafe-filtrado` |
| Café con latte art y dos medialunas sobre la mesa de madera | A coffee with latte art and two croissants on a wooden table | `photos.cafe-medialunas` |
| Manos tomando bocados de una bandeja | Hands taking bites from a tray | `photos.bocados-bandeja` |
| Un invitado toma un bocado de la bandeja que ofrece la moza | A guest takes a bite from the tray the waitress is offering | `photos.moza-mesa` |
| Mozo de espaldas, con la camisa de En Compañía, llevando una bandeja | A waiter seen from behind, in an En Compañía shirt, carrying a tray | `photos.mozo-bandeja` |
| Bandeja de macarons de colores | A tray of colorful macarons | `photos.macarons` |
| Una invitada elige un macaron de la bandeja | A guest picks a macaron from the tray | `photos.macarons-invitada` |
| Bandeja de rodajas de limón sobre la barra | A tray of lemon slices on the bar | `photos.limones` |
| Fila de vasos servidos sobre la barra de madera | A row of served glasses on the wooden bar | `photos.vasos-fila` |
| Espumante sirviéndose en una fila de copas | Sparkling wine being poured into a row of glasses | `photos.espumante-copas` |
| Copas de espumante sobre una bandeja en la barra | Glasses of sparkling wine on a tray at the bar | `photos.copas-bandeja` |
| Mozo llevando una bandeja con cuatro aperitivos | A waiter carrying a tray with four aperitifs | `photos.bandeja-aperitivos` |
| Dos copas servidas sobre la barra de madera | Two drinks served on the wooden bar | `photos.dos-copas` |
| Un aperitivo naranja apoyado sobre la barra | An orange aperitif resting on the bar | `photos.aperitivo-barra` |
| Una mano recibe el aperitivo en la barra | A hand receives the aperitif at the bar | `photos.aperitivo-entrega` |
| Manos exprimiendo un cítrico sobre un cóctel | Hands squeezing citrus over a cocktail | `photos.coctel-citrico` |
| Mano sosteniendo un cóctel sobre la barra | A hand holding a cocktail over the bar | `photos.coctel-mano` |
| Una pinza coloca un twist de limón en un cóctel | Tongs placing a lemon twist in a cocktail | `photos.coctel-twist` |
| Cóctel rojo con hielo sobre la barra | A red cocktail with ice on the bar | `photos.coctel-rojo` |
| Un spritz naranja con hielo en copa, sobre la barra | An orange spritz with ice in a stemmed glass, on the bar | `photos.spritz-barra` |
| Integrante del equipo sirviendo un aperitivo en la barra | A team member serving an aperitif at the bar | `photos.sirviendo-aperitivo` |
| Integrante del equipo preparando copas detrás de la barra | A team member preparing glasses behind the bar | `photos.preparando-copas` |
| El equipo sirviendo en la barra | The team serving at the bar | `photos.barra-en-accion` |
| Bartender revolviendo un gin en el patio | A bartender stirring a gin in the patio | `photos.revolviendo-gin` |
| Bartender sirviendo tónica en una copa, con hiedra de fondo | A bartender pouring tonic into a glass, with ivy behind | `photos.bartender-tonica` |
| Un invitado con su copa conversa con la bartender en el patio | A guest with his drink chats with the bartender in the patio | `photos.charla-patio` |
| Bartender sonriendo mientras sirve hielo en la barra del patio | A bartender smiling while adding ice at the patio bar | `photos.bartender-patio` |
| Bartender midiendo gin en un jigger | A bartender measuring gin with a jigger | `photos.midiendo-gin` |
| Bartender revolviendo el trago con una cuchara larga | A bartender stirring the drink with a long spoon | `photos.cuchara-bartender` |
| Dos integrantes del equipo sonriendo detrás de la barra | Two team members smiling behind the bar | `photos.dos-en-la-barra` |
| Una moza de perfil en el salón | A waitress in profile in the dining room | `photos.moza-perfil` |
| Mozo sirviendo entre los invitados, junto a las ventanas | A waiter serving among the guests, by the windows | `photos.mozo-ventanas` |
| El equipo ofreciendo bocados en el salón | The team offering bites in the dining room | `photos.ofreciendo-bocados` |
| Mozo de espaldas, con el logo en la camisa, entre las mesas | A waiter seen from behind, with the logo on his shirt, among the tables | `photos.camisa-salon` |
| Moza ofreciendo bocados a una mesa | A waitress offering bites to a table | `photos.moza-ofreciendo` |
| Bartender de perfil preparando tragos de noche | A bartender in profile preparing drinks at night | `photos.bartender-noche` |
| Integrante del equipo sonriendo detrás de la barra | A team member smiling behind the bar | `photos.sonrisa-barra` |
| Integrante del equipo con chaqueta de cocina | A team member in a chef's jacket | `photos.cocina-retrato` |
| Café con latte art en una taza de cerámica artesanal | A coffee with latte art in a handmade ceramic cup | `photos.latte-taza` |
| El latte art de un café, de cerca | A close-up of a coffee's latte art | `photos.latte-cerca` |
| El salón con la banqueta verde, las mesas de madera y la ventana, de día | The dining room with the green bench, wooden tables and the window, by day | `photos.salon-dia` |
| El cartel iluminado de En Compañía entre la hiedra del patio | En Compañía's illuminated sign among the ivy in the patio | `photos.cartel-hiedra` |
| French toast con crema, frutas de estación y flores | French toast with cream, seasonal fruit and flowers | `photos.french-toast-frutas` |
| Croissants recién horneados sobre platos de cerámica, al sol | Freshly baked croissants on ceramic plates, in the sun | `photos.croissant` |
| Plato del mediodía con puré, cebolla encurtida y hojas verdes, visto desde arriba | A midday dish with mash, pickled onion and greens, seen from above | `photos.plato-mediodia` |
| Alitas glaseadas con sésamo y verdeo, para compartir | Glazed chicken wings with sesame and spring onion, for sharing | `photos.alitas` |
| Tres croquetas con flores comestibles sobre una tabla | Three croquettes with edible flowers on a board | `photos.croquetas` |
| Los dueños de En Compañía, sonriendo con un ramo de flores el día de la inauguración | The owners of En Compañía, smiling with a bouquet of flowers on opening day | `photos.flores` |
| Los dueños de En Compañía y su hijo brindando bajo el cartel iluminado del patio | The owners of En Compañía and their son raising a toast under the illuminated sign in the patio | `photos.familia-brindis` |
| Una mano levanta un aperitivo mientras otra persona le saca una foto | A hand raises an aperitif while another person takes a photo | `photos.brindis-foto` |
| Gente reunida en el patio bajo el cartel iluminado | People gathered in the patio under the illuminated sign | `photos.patio-gente` |
| Un grupo conversando y riendo delante de la barra | A group chatting and laughing in front of the bar | `photos.grupo-barra` |
| El salón lleno, con el cuadro de montañas y la banqueta verde | The full dining room, with the mountain painting and the green bench | `photos.salon-lleno` |
| El equipo de En Compañía, con sus camisas de la marca, reunido en el sillón del salón | The En Compañía team, in their branded shirts, gathered on the dining room sofa | `photos.formation.completo` |
| Integrantes del equipo riendo en el sillón del salón | Team members laughing on the dining room sofa | `photos.formation.banner` |
| El equipo en ronda, con cuadernos, durante una charla de formación | The team in a circle, with notebooks, during a training talk | `photos.formation.conocimiento` |
| El equipo sentado en el salón, tomando notas durante una capacitación | The team seated in the dining room, taking notes during a training session | `photos.formation.cafe` |
| Salón con banqueta verde, mesas de madera y ventanas al jardín | Dining room with a green bench, wooden tables and windows onto the garden | `photos.sesion.salon-banqueta-ventana` |
| Mesas de madera en fila junto a la banqueta del salón | Wooden tables in a row along the dining room bench | `photos.sesion.salon-mesas` |
| Rincón del salón junto a la ventana | A corner of the dining room by the window | `photos.sesion.salon-rincon-ventana` |
| Barra de café con la máquina de espresso y los molinos | The coffee bar with the espresso machine and grinders | `photos.sesion.barra-cafe` |
| Mesas de madera junto a la banqueta verde del salón, con la ventana al fondo | Wooden tables beside the green bench in the dining room, with the window behind | `photos.sesion.salon-banner` |
| El equipo reunido en el patio; uno, de espaldas, con el logo en la camisa | The team gathered in the patio; one of them, back to the camera, with the logo on the shirt | `photos.sesion.equipo-patio` |
| El equipo de cocina trabajando | The kitchen team at work | `photos.sesion.cocina-equipo` |
| Cocineras preparando en la mesada de la cocina | Cooks preparing food at the kitchen counter | `photos.sesion.cocina-mesada` |
| Batiendo una salsa en la cocina | Whisking a sauce in the kitchen | `photos.sesion.cocina-salsa` |
| Integrantes de la cocina preparando bocados en bandejas | Kitchen team members preparing bites on trays | `photos.sesion.cocina-bandejas` |
| Cappuccino con latte art y croissants | A cappuccino with latte art and croissants | `photos.sesion.cafeCappuccinoCroissants` |
| Huevos benedictinos sobre pan tostado, con flores y brotes | Eggs Benedict on toast, with flowers and sprouts | `photos.local.platoHuevosBenedictinos` |

## Textos institucionales y formaciones

Vienen de la base pero no se editan desde el panel: su inglés está en
`src/content/translations-en.ts`. Los párrafos se separan con «¶».

| Español | Inglés | Clave |
|---|---|---|
| La diferencia está en los detalles | The difference is in the details | `differentiation.title` |
| En En Compañía no buscamos solamente servir algo rico. Queremos que cada detalle haga que la experiencia valga la pena. ¶ Nuestra propuesta se construye a partir de la calidad de la materia prima, el cuidado en cada elaboración, la técnica y la formación constante de nuestro equipo. Apostamos a una oferta diferente en La Cumbre, con cafés preparados con conocimiento, cocktails clásicos y de autor elaborados con precisión, y una presentación cuidada de principio a fin. ¶ Creemos que la calidad también se expresa en la manera de recibir, acompañar y atender. Por eso, cada preparación y cada encuentro son una oportunidad para compartir lo que nos apasiona y ofrecer una experiencia especial, cercana y memorable. | At En Compañía, we don't just want to serve something tasty. We want every detail to make the experience worthwhile. ¶ Our offering is built on the quality of our ingredients, the care in every preparation, technique and the ongoing training of our team. We are betting on something different in La Cumbre, with coffees prepared with knowledge, classic and signature cocktails made with precision, and careful presentation from start to finish. ¶ We believe quality also shows in the way we welcome, accompany and look after our guests. That's why every preparation and every gathering is a chance to share what we love and to offer a special, warm and memorable experience. | `differentiation.content` |
| No buscamos solamente servir algo rico. Queremos que cada detalle haga que la experiencia valga la pena | We don't just want to serve something tasty. We want every detail to make the experience worthwhile | `differentiation.quote` |
| Calidad en cada detalle | Quality in every detail | `essence.title` |
| En En Compañía creemos que una gran experiencia comienza mucho antes de llegar a la mesa. Empieza con la elección de cada ingrediente, la calidad de la materia prima, el conocimiento de quienes preparan cada producto y la dedicación puesta en cada detalle. ¶ Nuestra apuesta es ofrecer en La Cumbre una propuesta gastronómica diferente, donde la técnica, la creatividad y la excelencia se encuentren en cada preparación. Desde un café cuidadosamente elaborado hasta un cocktail clásico o una creación de autor, buscamos que cada producto tenga identidad, calidad y una presentación a la altura de lo que queremos transmitir. ¶ Por eso, invertimos especialmente en la formación y capacitación de nuestro equipo. Creemos que el conocimiento se refleja en el resultado y que las personas son una parte esencial de la experiencia. Queremos que cada integrante conozca su oficio, perfeccione sus técnicas y pueda brindar una atención cálida, profesional y cercana. | At En Compañía, we believe a great experience begins long before you reach the table. It starts with the choice of every ingredient, the quality of the raw materials, the knowledge of those who prepare each product and the dedication put into every detail. ¶ Our aim is to offer La Cumbre a different food experience, where technique, creativity and excellence meet in every preparation. From a carefully made coffee to a classic cocktail or a signature creation, we want every product to have identity, quality and a presentation that lives up to what we want to convey. ¶ That's why we invest especially in training and developing our team. We believe knowledge shows in the result, and that people are an essential part of the experience. We want every team member to know their craft, refine their techniques and offer warm, professional and friendly service. | `essence.content` |
| La experiencia | The experience | `experience.title` |
| Nuestro servicio define cómo se vive En Compañía, desde la primera bienvenida hasta la despedida. | Our service defines how En Compañía is experienced, from the first welcome to the goodbye. | `experience.content` |
| Bienvenido | Welcome | `experience.items.0.title` |
| Un saludo genuino, atención presente y una sensación de pertenencia. | A genuine greeting, attentive service and a sense of belonging. | `experience.items.0.description` |
| A gusto | At ease | `experience.items.1.title` |
| Un ambiente relajado, cómodo para venir solo, con amigos, en pareja o en familia. | A relaxed atmosphere, comfortable whether you come alone, with friends, as a couple or with family. | `experience.items.1.description` |
| Con ganas de volver | Wanting to come back | `experience.items.2.title` |
| Consistencia, pequeños detalles y recomendaciones que demuestren que importa cada visita. | Consistency, small details and recommendations that show every visit matters. | `experience.items.2.description` |
| Una historia que nació alrededor de una mesa | A story born around a table | `history.title` |
| Hay historias que comienzan con un viaje, otras con un sueño. La de En Compañía nació de una pasión compartida: descubrir nuevos sabores, disfrutar de un buen café y encontrar en cada salida ese lugar especial al que siempre dan ganas de volver. ¶ Somos una familia que llegó desde Suiza y encontró en La Cumbre un lugar para echar raíces. Con el tiempo, fuimos construyendo nuestra vida alrededor de pequeños grandes placeres: salir a comer, conocer propuestas gastronómicas, degustar cafés de distintos rincones del mundo y, sobre todo, compartir momentos con familia y amigos. ¶ De esos encuentros, de tantos sabores descubiertos y de las ganas de tener un lugar propio, nació En Compañía. Un emprendimiento familiar que reúne aquello que tanto disfrutamos, sumando nuestra historia y nuestras raíces suizas a una propuesta gastronómica con identidad propia. ¶ Así imaginamos este espacio: un lugar donde convivan distintas culturas, sabores y aromas; donde cada café invite a hacer una pausa, cada plato despierte curiosidad y cada encuentro se convierta en un lindo recuerdo. ¶ Porque En Compañía no nació solamente para abrir las puertas de un café y bar. Nació para compartir aquello que nos apasiona y crear un lugar donde todos puedan sentirse parte. | Some stories begin with a journey, others with a dream. En Compañía's was born from a shared passion: discovering new flavors, enjoying a good coffee and finding, on every outing, that special place you always want to come back to. ¶ We are a family that came from Switzerland and found in La Cumbre a place to put down roots. Over time, we built our life around small big pleasures: eating out, discovering new places to eat, tasting coffees from different corners of the world and, above all, sharing moments with family and friends. ¶ From those gatherings, from so many flavors discovered and from the wish to have a place of our own, En Compañía was born. A family business that brings together everything we love, adding our story and our Swiss roots to a food offering with an identity of its own. ¶ That is how we imagined this space: a place where different cultures, flavors and aromas come together; where every coffee invites you to pause, every dish sparks curiosity and every gathering becomes a lovely memory. ¶ Because En Compañía was not born just to open the doors of a café and bar. It was born to share what we love and to create a place where everyone can feel they belong. | `history.content` |
| De nuestras raíces, nuestros viajes y el placer de compartir, nació un lugar para encontrarnos | From our roots, our travels and the joy of sharing, a place to come together was born | `history.quote` |
| Donde los encuentros saben mejor. | Where gatherings taste better. | `home_hero.title` |
| Café · Tapeo · Cocktails | Coffee · Tapas · Cocktails | `home_hero.subtitle` |
| Hay lugares a los que siempre dan ganas de volver. Un café, algo rico para compartir y ese momento que se disfruta un poquito más. Bienvenidos a En Compañía. | There are places you always want to come back to. A coffee, something tasty to share and that moment you enjoy just a little bit more. Welcome to En Compañía. | `home_hero.content` |
| Nuestra misión | Our mission | `mission.title` |
| Crear momentos que merezcan ser recordados, ofreciendo productos de calidad, una propuesta gastronómica cuidada y un servicio cálido y profesional. Queremos que cada visita sea una experiencia para disfrutar y compartir. | To create moments worth remembering, offering quality products, a carefully crafted food offering and warm, professional service. We want every visit to be an experience to enjoy and share. | `mission.content` |
| Un mismo lugar, diferentes momentos | One place, different moments | `moments.title` |
| La propuesta cambia durante el día, pero el nivel de atención y la identidad son siempre los mismos. | What we offer changes throughout the day, but the level of care and our identity always stay the same. | `moments.content` |
| Mañana · Café y pastelería | Morning · Coffee and pastries | `moments.items.0.title` |
| Buen café, brunch, opciones dulces y sándwiches. Servicio ágil, cálido y cuidadoso. | Good coffee, brunch, sweet options and sandwiches. Quick, warm and attentive service. | `moments.items.0.description` |
| Mediodía · Algo rico y simple | Midday · Something tasty and simple | `moments.items.1.title` |
| Carta acotada, sándwiches y un menú del día rotativo. | A short menu, sandwiches and a rotating daily menu. | `moments.items.1.description` |
| Tarde / noche · Bar y tapeo | Afternoon / evening · Bar and tapas | `moments.items.2.title` |
| Cócteles clásicos y de autor, vinos y un tapeo creativo para acompañar. | Classic and signature cocktails, wines and creative tapas to go with them. | `moments.items.2.description` |
| ¿Qué significa En Compañía? | What does En Compañía mean? | `name_meaning.title` |
| El nombre expresa el centro del proyecto: las personas y los momentos que compartimos. | The name expresses the heart of the project: people and the moments we share. | `name_meaning.content` |
| Encuentro | Gathering | `name_meaning.items.0.title` |
| Un punto de reunión donde siempre haya espacio para conversar, disfrutar o simplemente estar. | A meeting point where there is always room to talk, enjoy or simply be. | `name_meaning.items.0.description` |
| Cercanía | Closeness | `name_meaning.items.1.title` |
| Que cada cliente se sienta recibido, reconocido y cómodo, sea local o visitante. Con un portafolio para que todos encuentren algo que les guste. | We want every guest to feel welcomed, recognized and comfortable, whether local or visiting. With a range of options so everyone finds something they like. | `name_meaning.items.1.description` |
| Calidad sin distancia | Quality without distance | `name_meaning.items.2.title` |
| Café, gastronomía, vinos y coctelería cuidados, en un ambiente accesible y sin pretensiones. | Carefully made coffee, food, wines and cocktails, in an accessible, unpretentious setting. | `name_meaning.items.2.description` |
| Cocktails | Cocktails | `offer_cocktails.title` |
| El momento de brindar también tiene su lugar | The moment to raise a glass has its place too | `offer_cocktails.subtitle` |
| Clásicos, aperitivos y creaciones de autor. | Classics, aperitifs and signature creations. | `offer_cocktails.content` |
| Café | Coffee | `offer_coffee.title` |
| El arte de preparar una buena taza | The art of making a good cup | `offer_coffee.subtitle` |
| Cafés clásicos, especiales, fríos y filtrados. | Classic, specialty, iced and filter coffees. | `offer_coffee.content` |
| Tapeo | Tapas | `offer_tapas.title` |
| Pequeños grandes placeres para compartir | Small, big pleasures to share | `offer_tapas.subtitle` |
| Opciones para compartir. | Options for sharing. | `offer_tapas.content` |
| Nuestros valores | Our values | `values.title` |
| CALIDAD | QUALITY | `values.items.0.title` |
| Elegimos cuidadosamente cada producto y cada materia prima. La calidad es nuestro punto de partida. | We carefully choose every product and every ingredient. Quality is our starting point. | `values.items.0.description` |
| CONOCIMIENTO Y FORMACIÓN | KNOWLEDGE AND TRAINING | `values.items.1.title` |
| Aprender, perfeccionar técnicas y crecer para ofrecer siempre lo mejor. | Learning, refining techniques and growing to always offer the best. | `values.items.1.description` |
| EXCELENCIA EN CADA DETALLE | EXCELLENCE IN EVERY DETAIL | `values.items.2.title` |
| Cuidamos la preparación, la presentación y el servicio, porque todo forma parte de la experiencia. | We care for the preparation, the presentation and the service, because it is all part of the experience. | `values.items.2.description` |
| CREATIVIDAD E IDENTIDAD | CREATIVITY AND IDENTITY | `values.items.3.title` |
| Una propuesta que combina sabores, técnicas y tradiciones para ofrecer algo propio y diferente. | An offering that combines flavors, techniques and traditions to create something of our own and different. | `values.items.3.description` |
| HOSPITALIDAD | HOSPITALITY | `values.items.4.title` |
| Recibir bien, atender con calidez y hacer que cada persona se sienta cómoda y bienvenida. | Welcoming people well, serving with warmth and making everyone feel comfortable and welcome. | `values.items.4.description` |
| Nuestra visión | Our vision | `vision.title` |
| Convertirnos en un espacio de referencia en La Cumbre por la calidad de nuestra propuesta, la excelencia de nuestro servicio y una manera diferente de disfrutar la gastronomía. | To become a place of reference in La Cumbre for the quality of our offering, the excellence of our service and a different way to enjoy food. | `vision.content` |
| El café también es conocimiento | Coffee is also knowledge | `trainings.cafe.title` |
| Detrás de cada taza hay mucho más que una preparación: hay técnica, práctica, dedicación y pasión por hacer las cosas bien. Por eso, nuestro equipo se capacitó junto a Doppio Project y logró la certificación CSP Barista Skills – Foundation, de la Specialty Coffee Association (SCA). ¶ Una experiencia de aprendizaje que nos permitió incorporar conocimientos, perfeccionar habilidades y seguir creciendo en el mundo del café. Porque creemos que cada detalle importa y que ofrecer una buena experiencia empieza mucho antes de que la taza llegue a tu mesa. | Behind every cup there is much more than a preparation: there is technique, practice, dedication and a passion for doing things well. That's why our team trained with Doppio Project and earned the CSP Barista Skills – Foundation certification from the Specialty Coffee Association (SCA). ¶ A learning experience that allowed us to gain knowledge, refine our skills and keep growing in the world of coffee. Because we believe every detail matters, and that a good experience begins long before the cup reaches your table. | `trainings.cafe.description` |
| COCTELERÍA \| TÉCNICA, CREATIVIDAD Y PERSONALIDAD | COCKTAILS \| TECHNIQUE, CREATIVITY AND PERSONALITY | `trainings.cocteleria.title` |
| Una propuesta que combina técnica, creatividad y pasión por los sabores. | An offering that combines technique, creativity and a passion for flavors. | `trainings.cocteleria.subtitle` |
| La coctelería es un universo de posibilidades donde cada ingrediente, cada combinación y cada técnica aportan personalidad a una preparación. ¶ Por eso, nuestro equipo recibió capacitación en coctelería clásica y creaciones de autor, elaboración de jarabes, tinturas y espumas, además de técnicas de preparación, presentación y servicio. ¶ Un recorrido de aprendizaje que nos permitió explorar nuevas combinaciones, incorporar herramientas y dominar cada etapa, desde la elaboración hasta el momento de llevar cada bebida a la mesa. ¶ Porque creemos que la creatividad necesita técnica, que la calidad está en los detalles y que cada encuentro merece una propuesta especial. ¶ En Compañía. Donde los encuentros saben mejor. | Cocktail-making is a world of possibilities, where every ingredient, every combination and every technique gives a drink its own personality. ¶ That's why our team trained in classic cocktails and signature creations, making syrups, tinctures and foams, as well as preparation, presentation and service techniques. ¶ A learning journey that allowed us to explore new combinations, add new tools and master every stage, from preparation to the moment each drink reaches the table. ¶ Because we believe creativity needs technique, that quality lies in the details and that every gathering deserves something special. ¶ En Compañía. Where gatherings taste better. | `trainings.cocteleria.description` |
