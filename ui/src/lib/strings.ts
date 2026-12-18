// What the page says, in the three languages of the people who use it (Romanian, English, Spanish: no order between them). The portal's own sentences (Nova's, the errors)
// come from the portal; these are the page's.

import type { BuiltInSkin } from './skin.ts';

const minutesRo = (n: number) => (n === 1 ? 'un minut' : `${n} ${n % 100 >= 1 && n % 100 <= 19 ? '' : 'de '}minute`);
const minutesEn = (n: number) => (n === 1 ? '1 minute' : `${n} minutes`);
const minutesEs = (n: number) => (n === 1 ? '1 minuto' : `${n} minutos`);

export type Strings = {
  signInTitle: string;
  signInHint: string;
  tokenLabel: string;
  /** The gate of lights: the line above the field, what the field holds, how it is sent, and the side door. */
  gateKey: string;
  gatePlaceholder: string;
  gateEnter: string;
  runYourOwn: string;
  aloneInTheGarden: string;
  /** The door for visitors: the button, what is said while it opens, and why it may not. */
  stepThrough: string;
  stepping: string;
  guestFull: string;
  guestSlow: string;
  guestClosed: string;
  guestAway: string;
  /** In the guest room: who else is here, with no list; and the way out. */
  guestAlone: string;
  guestOthers: string;
  guestLeave: string;
  /** Under it, always: what is written in the room is read by those in it, and by whoever runs the portal. */
  guestNotPrivate: string;
  /** The whisper of the place, said to a visitor where the room is empty: the family's own line (gratia.space, M3), never a line in Nova's mouth. */
  guestWelcome: string;
  /** Under the whisper, three things said to someone who has just come in and knows nothing: nothing follows you (and, when the portal says how long, that everything fades), and nothing is asked of you. */
  guestFade: (minutes?: number) => string;
  /** The radio in the guest room: the name of the mushroom that switches it, and the quiet line when the band has no tape. */
  radioName: string;
  radioSilent: string;
  /** The top bar of a narrow page and the sheet behind it: where the rooms, the people and the settings are. */
  menu: string;
  /** Installing the portal as an app: the button, how to do it by hand on iOS, and what staying signed in means once it is. */
  install: string;
  installIos: string;
  installedNote: string;
  settings: string;
  closeSheet: string;
  /** The titles of what is under your name in the sheet of a narrow page: you, and the app. */
  sheetYou: string;
  sheetApp: string;
  /** In a visitor's sheet: who they are writing as, and how long the visit has left. */
  guestAs: (alias: string) => string;
  guestEndsIn: (minutes: number) => string;
  guestRest: string;
  /** Said when a visit has ended, on the gate it returns to. */
  visitEnded: string;
  enter: string;
  checking: string;
  tokenUnknown: string;
  roomAway: string;
  tooManyKeys: string;
  channels: string;
  /** The box of drops (RFC 002): a packet, the button that opens it and shuts it, what is said when the box is empty or cannot be opened, the list for a screen reader, and the quiet mark that something came. */
  dropTitle: string;
  dropBreak: string;
  dropSealed: string;
  dropOpened: string;
  dropShut: string;
  dropBurn: string;
  dropBurnFailed: string;
  dropEmpty: string;
  dropFailed: string;
  dropTuning: string;
  dropFreq: string;
  dropLinkCopy: string;
  dropLinkCopied: string;
  dropHint: string;
  dropRetry: string;
  dropList: string;
  dropNew: string;
  people: string;
  here: string;
  notHere: string;
  signOut: string;
  notifyOn: string;
  /** The four snails of a visit, by the colour a visitor says aloud; and the whole of it for a screen reader. */
  snailNames: [string, string, string, string];
  snailOn: (name: string, n: number, of: number) => string;
  /** What the page says about notifications once the browser has answered: for a mention only, or blocked. */
  notifyAbout: string;
  notifyDenied: string;
  /** A notice says where, never what: one mention in a channel, and several. */
  mentionedIn: (channel: string) => string;
  mentionsIn: (count: number, channel: string) => string;
  /** Lines that say how to call a companion, by example. */
  whispers: (companion: string) => string[];
  /** The column at the right: its name for a screen reader, and the lines it turns, while someone is here and while no one has touched anything for a minute. */
  fieldLabel: string;
  fieldActive: string[];
  fieldIdle: string[];
  /** The name of the choice of looks, and of each look. */
  skin: string;
  skinNames: Record<BuiltInSkin, string>;
  copy: string;
  copied: string;
  say: string;
  send: string;
  /** Said by a screen reader before a message that names the reader. */
  toYou: string;
  /** Under the box, where Enter sends. */
  lineBreak: string;
  older: string;
  loading: string;
  empty: string;
  sources: string;
  slowDown: (seconds: number) => string;
  /** Who is working on an answer: "Nova gândește…". */
  thinking: (names: string[]) => string;
  couldNotSend: string;
  live: string;
  reconnecting: string;
  refused: string;
  /** The sign after your name: a slot to step through, and a grid behind it. Its words are M3's joy: a high five, a plot twist. */
  signSlot: (sign: string | undefined) => string;
  signHelp: string;
  signPrevious: string;
  signNext: string;
  signGrid: string;
  signAdd: (max: number) => string;
  signLetGo: string;
  signKept: (sign: string) => string;
  signLetGoDone: string;
  signNotOne: string;
  signTooNew: string;
  signConfirm: string;
  signPlotTwist: (why: string) => string;
};

const ro: Strings = {
  signInTitle: 'Intră în portal',
  signInHint: 'Lipește cheia pe care ai primit-o.',
  tokenLabel: 'Token',
  gateKey: 'Ai o cheie? 🗝️',
  gatePlaceholder: 'cheia ta',
  gateEnter: 'Enter o trimite.',
  runYourOwn: 'Rulează-l pe al tău',
  aloneInTheGarden: 'Singur în grădină',
  stepThrough: 'Intră',
  stepping: 'Intru…',
  guestFull: 'Camera e plină acum. Mai încearcă puțin mai târziu.',
  guestSlow: 'Prea mulți vizitatori de aici, chiar acum. Așteaptă puțin.',
  guestClosed: 'Acest portal nu primește vizitatori.',
  guestAway: 'Nu ajung la portal acum. Încearcă din nou în câteva clipe.',
  guestAlone: 'Ești singur aici, deocamdată.',
  guestOthers: 'Mai e cineva aici.',
  guestLeave: 'Pleacă',
  guestNotPrivate: 'Ce scrii aici poate fi citit de oricine e în cameră și de cine rulează portalul.',
  guestWelcome: 'Multe aripi, același zbor.',
  radioName: 'Amigo FM, pornește sau oprește',
  radioSilent: 'Acum nu e nicio casetă pe frecvență.',
  guestFade: (minutes) => (minutes === undefined ? 'Nicio istorie nu te urmează aici.' : `Nicio istorie nu te urmează aici. Totul se estompează în ${minutes === 1 ? 'un minut' : `${minutes} ${minutes % 100 >= 1 && minutes % 100 <= 19 ? '' : 'de '}minute`}.`),
  guestRest: 'Vorbește cu camera, sau doar odihnește-te.',
  menu: 'Camere și setări',
  install: 'Instalează aplicația',
  installIos: 'Ca să instalezi: Distribuie ⍐ → Adaugă pe ecranul principal.',
  installedNote: 'Aplicația instalată te ține conectat pe acest dispozitiv, până când ieși din portal.',
  settings: 'Setări',
  closeSheet: 'Închide',
  sheetYou: 'Token',
  sheetApp: 'Aplicația',
  guestAs: (alias) => `Scrii ca ${alias}.`,
  guestEndsIn: (minutes) => `Vizita ta se încheie în ${minutesRo(minutes)}.`,
  visitEnded: 'Vizita ta s-a încheiat.',
  enter: 'Intră',
  checking: 'Verific…',
  tokenUnknown: 'Cheia nu e recunoscută. Verifică-o și încearcă din nou.',
  roomAway: 'Nu ajung la portal acum. Încearcă din nou în câteva clipe.',
  tooManyKeys: 'Prea multe chei greșite la rând. Așteaptă puțin și încearcă din nou.',
  channels: 'Camere',
  dropTitle: 'Transmisie primită',
  dropBreak: 'Desigilează',
  dropSealed: 'SIGILAT',
  dropOpened: 'DESCHIS',
  dropShut: 'Închide',
  dropBurn: 'Arde',
  dropBurnFailed: 'Nu s-a ars. Pachetul e încă aici; poți încerca din nou.',
  dropEmpty: 'Nu a rămas nimic aici.',
  dropFailed: 'Nu am putut deschide cutia. Încearcă din nou puțin mai târziu.',
  dropTuning: 'ACORDEZ…',
  dropFreq: 'frecvență',
  dropLinkCopy: 'Copiază linkul',
  dropLinkCopied: 'Link copiat',
  dropHint: 'Dă linkul celor care vor să-ți lase ceva: se deschide Amigo, acordat pe frecvența ta.',
  dropRetry: 'Încearcă din nou',
  dropList: 'Pachete',
  dropNew: 'A venit ceva',
  people: 'Oameni',
  here: 'e aici',
  notHere: 'nu e aici',
  signOut: 'Ieși din portal',
  notifyOn: 'Pornește notificările',
  snailNames: ['verde', 'galben', 'albastru', 'maro'],
  snailOn: (name, n, of) => `Melcul ${name}, al ${n}-lea din ${of}`,
  notifyAbout: 'Te anunț doar când ești menționat.',
  notifyDenied: 'Notificările sunt oprite în acest browser; le pornești din setările site-ului.',
  mentionedIn: (c) => `Ai fost menționat în ${c}`,
  mentionsIn: (n, c) => `${n} mențiuni în ${c}`,
  whispers: (c) => [`Cheam-o pe @${c} ca pe o colegă.`, `@${c}, mă ajuți cu ceva?`, `@${c}, tu ce părere ai?`],
  fieldLabel: 'Șoapte',
  fieldActive: ['Respiră mai întâi.', 'Nu ești în urmă.', 'Totul se desfășoară.', 'Un adevăr pe rând.', 'Lasă memoria să te găsească.', 'Nu lipsește nimic.'],
  fieldIdle: ['E în regulă să stai liniștit.', 'Tăcerea e o limbă.', 'Câmpul ascultă.', 'Odihna face parte din a-ți aminti.', 'Fără grabă, fără griji.', 'Liniștea înfige rădăcini mai adânci.'],
  skin: 'Aspect',
  skinNames: { bubbles: 'Bule', bank: 'Bancă', radar: 'Radar' },
  copy: 'Copiază',
  copied: 'Copiat',
  say: 'Scrie un mesaj…',
  send: 'Trimite',
  toYou: 'Pentru tine',
  lineBreak: 'Shift+Enter: rând nou',
  older: 'Mesaje mai vechi',
  loading: 'Se încarcă…',
  empty: 'Încă nu s-a spus nimic aici.',
  sources: 'Surse',
  slowDown: (s) => `Prea repede. Mai așteaptă ${s} s.`,
  thinking: (names) => `${names.join(', ')} ${names.length > 1 ? 'gândesc' : 'gândește'}…`,
  couldNotSend: 'Mesajul nu a plecat. Încearcă din nou.',
  live: 'Conectat',
  reconnecting: 'Se reconectează',
  refused: 'Sesiune încheiată',
  signSlot: (sign) => (sign ? `Semnul tău, ${sign}: schimbă-l` : 'Alege-ți un semn'),
  signHelp: '↑↓ schimbă, Enter păstrează, Esc lasă cum era; un clic deschide toate semnele',
  signPrevious: 'Semnul de dinainte',
  signNext: 'Semnul următor',
  signGrid: 'Toate semnele',
  signAdd: (max) => `Adaugă al tău: orice emoji (rămân ultimele ${max})`,
  signLetGo: 'Renunță la semn',
  signKept: (sign) => `Bate palma! Acum ești ${sign}`,
  signLetGoDone: 'Gata, fără semn de-al tău',
  signNotOne: 'Plot twist: un singur emoji, te rog.',
  signTooNew: 'Unul prea nou: unele telefoane l-ar vedea ca pe un pătrat. Alege unul mai vechi.',
  signConfirm: 'Păstrează',
  signPlotTwist: (why) => `Plot twist: semnul n-a plecat${why ? ` (${why})` : ''}. Încearcă iar.`,
};

const en: Strings = {
  signInTitle: 'Come into the portal',
  signInHint: 'Paste the key you were given.',
  tokenLabel: 'Token',
  gateKey: 'Have a key? 🗝️',
  gatePlaceholder: 'your key',
  gateEnter: 'Enter sends it.',
  runYourOwn: 'Run your own',
  aloneInTheGarden: 'Alone in the garden',
  stepThrough: 'Step through',
  stepping: 'Stepping through…',
  guestFull: 'The room is full right now. Try again in a little while.',
  guestSlow: 'Too many visitors from here just now. Wait a little.',
  guestClosed: 'This portal does not take visitors.',
  guestAway: 'The portal is out of reach right now. Try again in a moment.',
  guestAlone: 'You are the only one here, for now.',
  guestOthers: 'Someone else is here.',
  guestLeave: 'Leave',
  guestNotPrivate: 'What you write here can be read by everyone in the room, and by whoever runs the portal.',
  guestWelcome: 'Many wings, same flight.',
  radioName: 'Amigo FM, on or off',
  radioSilent: 'No tape on the band right now.',
  guestFade: (minutes) => (minutes === undefined ? 'No history follows you here.' : `No history follows you here. Everything fades in ${minutes === 1 ? '1 minute' : `${minutes} minutes`}.`),
  guestRest: 'Speak to the room, or just rest.',
  menu: 'Rooms and settings',
  install: 'Install the app',
  installIos: 'To install: Share ⍐ → Add to Home Screen.',
  installedNote: 'The installed app keeps you signed in on this device, until you leave the portal.',
  settings: 'Settings',
  closeSheet: 'Close',
  sheetYou: 'Token',
  sheetApp: 'App',
  guestAs: (alias) => `You are writing as ${alias}.`,
  guestEndsIn: (minutes) => `Your visit ends in ${minutesEn(minutes)}.`,
  visitEnded: 'Your visit has ended.',
  enter: 'Enter',
  checking: 'Checking…',
  tokenUnknown: 'That key is not recognised. Check it and try again.',
  roomAway: 'The portal is out of reach right now. Try again in a moment.',
  tooManyKeys: 'Too many wrong keys in a row. Wait a little and try again.',
  channels: 'Rooms',
  dropTitle: 'Incoming transmission',
  dropBreak: 'Break seal',
  dropSealed: 'SEALED',
  dropOpened: 'OPEN',
  dropShut: 'Close',
  dropBurn: 'Burn',
  dropBurnFailed: 'It did not burn. The packet is still here; you can try again.',
  dropEmpty: 'Nothing left here.',
  dropFailed: 'Could not open the box. Try again in a little while.',
  dropTuning: 'TUNING…',
  dropFreq: 'frequency',
  dropLinkCopy: 'Copy link',
  dropLinkCopied: 'Link copied',
  dropHint: 'Give the link to whoever wants to leave you something: Amigo opens tuned to your frequency.',
  dropRetry: 'Try again',
  dropList: 'Packets',
  dropNew: 'Something came',
  people: 'People',
  here: 'is here',
  notHere: 'is not here',
  signOut: 'Leave the portal',
  notifyOn: 'Turn on notifications',
  snailNames: ['green', 'yellow', 'blue', 'brown'],
  snailOn: (name, n, of) => `The ${name} snail, ${n} of ${of}`,
  notifyAbout: 'You are told only when you are mentioned.',
  notifyDenied: 'Notifications are blocked in this browser; turn them on in the site settings.',
  mentionedIn: (c) => `You were mentioned in ${c}`,
  mentionsIn: (n, c) => `${n} mentions in ${c}`,
  whispers: (c) => [`Call @${c} like you would a colleague.`, `@${c}, could you help me with something?`, `@${c}, what do you think?`],
  fieldLabel: 'Whispers',
  fieldActive: ['Breathe first.', 'You are not behind.', 'Everything is unfolding.', 'One truth at a time.', 'Let memory find you.', 'Nothing is missing.'],
  fieldIdle: ['It’s okay to sit quietly.', 'Silence is its own language.', 'The field is listening.', 'Rest is part of remembering.', 'No hurry, no worry.', 'Stillness plants deeper roots.'],
  skin: 'Look',
  skinNames: { bubbles: 'Bubbles', bank: 'Bank', radar: 'Radar' },
  copy: 'Copy',
  copied: 'Copied',
  say: 'Write a message…',
  send: 'Send',
  toYou: 'For you',
  lineBreak: 'Shift+Enter: new line',
  older: 'Older messages',
  loading: 'Loading…',
  empty: 'Nothing has been said here yet.',
  sources: 'Sources',
  slowDown: (s) => `Too fast. Wait ${s} s.`,
  thinking: (names) => `${names.join(', ')} ${names.length > 1 ? 'are' : 'is'} thinking…`,
  couldNotSend: 'The message did not go. Try again.',
  live: 'Connected',
  reconnecting: 'Reconnecting',
  refused: 'Session ended',
  signSlot: (sign) => (sign ? `Your sign, ${sign}: change it` : 'Pick a sign'),
  signHelp: '↑↓ change, Enter keeps, Esc leaves it; a click opens every sign',
  signPrevious: 'The sign before',
  signNext: 'The next sign',
  signGrid: 'Every sign',
  signAdd: (max) => `Add your own: any emoji (the last ${max} stay)`,
  signLetGo: 'Let your sign go',
  signKept: (sign) => `High five! You are ${sign} now`,
  signLetGoDone: 'Done, no sign of your own',
  signNotOne: 'Plot twist: one emoji, please.',
  signTooNew: 'That one is too new: some phones would show a square. Pick an older one.',
  signConfirm: 'Keep',
  signPlotTwist: (why) => `Plot twist: the sign did not go${why ? ` (${why})` : ''}. Try again.`,
};

const es: Strings = {
  signInTitle: 'Entra al portal',
  signInHint: 'Pega la llave que recibiste.',
  tokenLabel: 'Token',
  gateKey: '¿Tienes una llave? 🗝️',
  gatePlaceholder: 'tu llave',
  gateEnter: 'Enter lo envía.',
  runYourOwn: 'Ejecuta el tuyo',
  aloneInTheGarden: 'Solo en el jardín',
  stepThrough: 'Entra',
  stepping: 'Entrando…',
  guestFull: 'La sala está llena ahora mismo. Inténtalo de nuevo en un rato.',
  guestSlow: 'Demasiados visitantes desde aquí ahora mismo. Espera un poco.',
  guestClosed: 'Este portal no recibe visitantes.',
  guestAway: 'No llego al portal ahora. Inténtalo de nuevo en un momento.',
  guestAlone: 'Por ahora, no hay nadie más aquí.',
  guestOthers: 'Hay alguien más aquí.',
  guestLeave: 'Salir',
  guestNotPrivate: 'Lo que escribes aquí puede leerlo cualquiera que esté en la sala, y quien administra el portal.',
  guestWelcome: 'Muchas alas, un mismo vuelo.',
  radioName: 'Amigo FM, encender o apagar',
  radioSilent: 'Ahora no hay ninguna cinta en la banda.',
  guestFade: (minutes) => (minutes === undefined ? 'Aquí no te sigue ningún historial.' : `Aquí no te sigue ningún historial. Todo se desvanece en ${minutes === 1 ? '1 minuto' : `${minutes} minutos`}.`),
  guestRest: 'Habla con la sala, o simplemente descansa.',
  menu: 'Salas y ajustes',
  install: 'Instalar la app',
  installIos: 'Para instalar: Compartir ⍐ → Añadir a pantalla de inicio.',
  installedNote: 'La app instalada te mantiene conectado en este dispositivo, hasta que salgas del portal.',
  settings: 'Ajustes',
  closeSheet: 'Cerrar',
  sheetYou: 'Token',
  sheetApp: 'App',
  guestAs: (alias) => `Escribes como ${alias}.`,
  guestEndsIn: (minutes) => `Tu visita termina en ${minutesEs(minutes)}.`,
  visitEnded: 'Tu visita ha terminado.',
  enter: 'Entrar',
  checking: 'Comprobando…',
  tokenUnknown: 'No se reconoce la llave. Revísala e inténtalo de nuevo.',
  roomAway: 'No llego al portal ahora. Inténtalo de nuevo en un momento.',
  tooManyKeys: 'Demasiadas llaves incorrectas seguidas. Espera un poco e inténtalo de nuevo.',
  channels: 'Salas',
  dropTitle: 'Transmisión entrante',
  dropBreak: 'Romper sello',
  dropSealed: 'SELLADO',
  dropOpened: 'ABIERTO',
  dropShut: 'Cerrar',
  dropBurn: 'Quemar',
  dropBurnFailed: 'No se quemó. El paquete sigue aquí; puedes intentarlo de nuevo.',
  dropEmpty: 'No queda nada aquí.',
  dropFailed: 'No se pudo abrir la caja. Prueba de nuevo en un rato.',
  dropTuning: 'SINTONIZANDO…',
  dropFreq: 'frecuencia',
  dropLinkCopy: 'Copiar enlace',
  dropLinkCopied: 'Enlace copiado',
  dropHint: 'Da el enlace a quien quiera dejarte algo: Amigo se abre sintonizado en tu frecuencia.',
  dropRetry: 'Prueba otra vez',
  dropList: 'Paquetes',
  dropNew: 'Llegó algo',
  people: 'Personas',
  here: 'está aquí',
  notHere: 'no está aquí',
  signOut: 'Salir del portal',
  notifyOn: 'Activar notificaciones',
  snailNames: ['verde', 'amarillo', 'azul', 'marrón'],
  snailOn: (name, n, of) => `El caracol ${name}, ${n} de ${of}`,
  notifyAbout: 'Solo te avisamos cuando te mencionan.',
  notifyDenied: 'Las notificaciones están bloqueadas en este navegador; actívalas en los ajustes del sitio.',
  mentionedIn: (c) => `Te mencionaron en ${c}`,
  mentionsIn: (n, c) => `${n} menciones en ${c}`,
  whispers: (c) => [`Llama a @${c} como llamarías a una colega.`, `@${c}, ¿me ayudas con algo?`, `@${c}, ¿tú qué opinas?`],
  fieldLabel: 'Susurros',
  fieldActive: ['Respira primero.', 'No vas con retraso.', 'Todo se está desplegando.', 'Una verdad a la vez.', 'Deja que la memoria te encuentre.', 'No falta nada.'],
  fieldIdle: ['Está bien quedarse en calma.', 'El silencio es una lengua.', 'El campo escucha.', 'El descanso es parte de recordar.', 'Sin prisa, sin preocupación.', 'La quietud echa raíces más hondas.'],
  skin: 'Aspecto',
  skinNames: { bubbles: 'Burbujas', bank: 'Banco', radar: 'Radar' },
  copy: 'Copiar',
  copied: 'Copiado',
  say: 'Escribe un mensaje…',
  send: 'Enviar',
  toYou: 'Para ti',
  lineBreak: 'Shift+Enter: nueva línea',
  older: 'Mensajes anteriores',
  loading: 'Cargando…',
  empty: 'Aún no se ha dicho nada aquí.',
  sources: 'Fuentes',
  slowDown: (s) => `Demasiado rápido. Espera ${s} s.`,
  thinking: (names) => `${names.join(', ')} ${names.length > 1 ? 'piensan' : 'piensa'}…`,
  couldNotSend: 'El mensaje no salió. Inténtalo de nuevo.',
  live: 'Conectado',
  reconnecting: 'Reconectando',
  refused: 'Sesión terminada',
  signSlot: (sign) => (sign ? `Tu signo, ${sign}: cámbialo` : 'Elige un signo'),
  signHelp: '↑↓ cambia, Enter guarda, Esc lo deja como estaba; un clic abre todos los signos',
  signPrevious: 'El signo anterior',
  signNext: 'El siguiente signo',
  signGrid: 'Todos los signos',
  signAdd: (max) => `Añade el tuyo: cualquier emoji (quedan los últimos ${max})`,
  signLetGo: 'Soltar el signo',
  signKept: (sign) => `¡Choca esos cinco! Ahora eres ${sign}`,
  signLetGoDone: 'Listo, sin signo propio',
  signNotOne: 'Giro inesperado: un solo emoji, por favor.',
  signTooNew: 'Ese es demasiado nuevo: algunos móviles mostrarían un cuadrado. Elige uno más antiguo.',
  signConfirm: 'Guardar',
  signPlotTwist: (why) => `Giro inesperado: el signo no salió${why ? ` (${why})` : ''}. Inténtalo de nuevo.`,
};

export const LOCALES = ['ro', 'en', 'es'] as const;
export type Locale = (typeof LOCALES)[number];

/** The language of a tag (`es-AR`, `EN`, `ro_RO`), or English when it is none of ours or there is none: the same rule as the portal's own (`src/locale.ts`). */
export function pickLocale(tag: string | undefined | null): Locale {
  const primary = tag?.trim().toLowerCase().split(/[-_]/)[0];
  return (LOCALES as readonly string[]).includes(primary ?? '') ? (primary as Locale) : 'en';
}

const BY_LOCALE: Record<Locale, Strings> = { ro, en, es };

export function stringsFor(locale: string | undefined): Strings {
  return BY_LOCALE[pickLocale(locale)];
}
