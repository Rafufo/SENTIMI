// i18n leggero e senza dipendenze per il FLUSSO VISITATORE.
// La lingua viene dalla sessione (soloStore); l'admin resta in italiano.
import { useSoloStore } from '@/store/sessionStore'
import type { Language } from '@/types'

type Dict = Record<string, Partial<Record<Language, string>>>

const D: Dict = {
  // ── Onboarding ──
  'ob.lang':      { it: 'Scegli la lingua', en: 'Choose your language', fr: 'Choisis la langue', de: 'Sprache wählen', es: 'Elige el idioma' },
  'ob.time':      { it: 'Quanto tempo hai?', en: 'How much time do you have?', fr: 'Combien de temps as-tu ?', de: 'Wie viel Zeit hast du?', es: '¿Cuánto tiempo tienes?' },
  'ob.start':     { it: 'Inizia la visita', en: 'Start the visit', fr: 'Commencer la visite', de: 'Besuch beginnen', es: 'Comenzar la visita' },
  'ob.preparing': { it: 'Preparando la tua esperienza...', en: 'Preparing your experience...', fr: 'Préparation de ton expérience...', de: 'Dein Erlebnis wird vorbereitet...', es: 'Preparando tu experiencia...' },
  'ob.error':     { it: 'Non è possibile avviare la sessione. Riprova.', en: 'Unable to start the session. Please try again.', fr: 'Impossible de démarrer la session. Réessaie.', de: 'Sitzung kann nicht gestartet werden. Bitte erneut versuchen.', es: 'No se puede iniciar la sesión. Inténtalo de nuevo.' },

  // ── Sensoriale ──
  'sn.moment':   { it: 'Momento sensoriale', en: 'Sensory moment', fr: 'Moment sensoriel', de: 'Sinnesmoment', es: 'Momento sensorial' },
  'sn.title':    { it: 'Prima di iniziare, scegli la tua tisana', en: 'Before you begin, choose your herbal tea', fr: 'Avant de commencer, choisis ta tisane', de: 'Bevor du beginnst, wähle deinen Kräutertee', es: 'Antes de empezar, elige tu infusión' },
  'sn.subtitle': { it: "La tisana dà il tono d'inizio alla tua visita. Puoi anche saltarla.", en: "The herbal tea sets the opening tone of your visit. You can also skip it.", fr: "La tisane donne le ton du début de ta visite. Tu peux aussi la passer.", de: "Der Kräutertee gibt deinem Besuch den Anfangston. Du kannst ihn auch auslassen.", es: "La infusión da el tono inicial a tu visita. También puedes saltarla." },
  'sn.selected': { it: 'Selezionata', en: 'Selected', fr: 'Sélectionnée', de: 'Ausgewählt', es: 'Seleccionada' },
  'sn.continue': { it: 'Continua con', en: 'Continue with', fr: 'Continuer avec', de: 'Weiter mit', es: 'Continuar con' },
  'sn.theTea':   { it: 'la tisana', en: 'the tea', fr: 'la tisane', de: 'dem Tee', es: 'la infusión' },
  'sn.skip': { it: "Inizia senza tisana →", en: "Start without tea →", fr: "Commencer sans tisane →", de: "Ohne Tee beginnen →", es: "Empezar sin infusión →" },
  'tea.camomilla.n':  { it: 'Camomilla', en: 'Chamomile', fr: 'Camomille', de: 'Kamille', es: 'Manzanilla' },
  'tea.camomilla.s':  { it: 'Ricomposizione e quiete', en: 'Composure and calm', fr: 'Apaisement et quiétude', de: 'Sammlung und Ruhe', es: 'Serenidad y calma' },
  'tea.camomilla.t':  { it: 'Un momento di pausa prima della scoperta', en: 'A pause before discovery', fr: 'Une pause avant la découverte', de: 'Eine Pause vor der Entdeckung', es: 'Una pausa antes del descubrimiento' },
  'tea.menta.n':      { it: 'Menta', en: 'Mint', fr: 'Menthe', de: 'Minze', es: 'Menta' },
  'tea.menta.s':      { it: 'Energia e apertura', en: 'Energy and openness', fr: 'Énergie et ouverture', de: 'Energie und Offenheit', es: 'Energía y apertura' },
  'tea.menta.t':      { it: 'Risveglia i sensi, prepara la mente', en: 'Awakens the senses, prepares the mind', fr: 'Éveille les sens, prépare l’esprit', de: 'Weckt die Sinne, bereitet den Geist', es: 'Despierta los sentidos, prepara la mente' },
  'tea.ibisco.n':     { it: 'Ibisco', en: 'Hibiscus', fr: 'Hibiscus', de: 'Hibiskus', es: 'Hibisco' },
  'tea.ibisco.s':     { it: 'Passione e curiosità', en: 'Passion and curiosity', fr: 'Passion et curiosité', de: 'Leidenschaft und Neugier', es: 'Pasión y curiosidad' },
  'tea.ibisco.t': { it: "Intensità e colore per guardare", en: "Intensity and colour for looking", fr: "Intensité et couleur pour regarder", de: "Intensität und Farbe zum Schauen", es: "Intensidad y color para mirar" },
  'tea.lavanda.n':    { it: 'Lavanda', en: 'Lavender', fr: 'Lavande', de: 'Lavendel', es: 'Lavanda' },
  'tea.lavanda.s':    { it: 'Riflessione e profondità', en: 'Reflection and depth', fr: 'Réflexion et profondeur', de: 'Nachdenken und Tiefe', es: 'Reflexión y profundidad' },
  'tea.lavanda.t':    { it: 'Per chi vuole contemplare in silenzio', en: 'For those who wish to contemplate in silence', fr: 'Pour ceux qui veulent contempler en silence', de: 'Für alle, die in Stille betrachten möchten', es: 'Para quien quiere contemplar en silencio' },

  // ── Questionario ──
  'qn.of':      { it: 'Domanda {n} di {t}', en: 'Question {n} of {t}', fr: 'Question {n} sur {t}', de: 'Frage {n} von {t}', es: 'Pregunta {n} de {t}' },
  'qn.processing': { it: "Stiamo preparando la tua visita…", en: "Preparing your visit…", fr: "Nous préparons ta visite…", de: "Wir bereiten deinen Besuch vor…", es: "Estamos preparando tu visita…" },
  'qn.discover': { it: "Scopri la tua visita", en: "Discover your visit", fr: "Découvre ta visite", de: "Entdecke deinen Besuch", es: "Descubre tu visita" },
  'qn.next':       { it: 'Avanti', en: 'Next', fr: 'Suivant', de: 'Weiter', es: 'Siguiente' },
  'qn.error': { it: "Qualcosa non ha funzionato. Riprova tra un istante.", en: "Something went wrong. Try again in a moment.", fr: "Quelque chose n’a pas fonctionné. Réessaie dans un instant.", de: "Etwas hat nicht funktioniert. Versuche es gleich noch einmal.", es: "Algo no ha funcionado. Inténtalo de nuevo en un momento." },
  'qn.q1':      { it: 'Come ti senti in questo momento?', en: 'How do you feel right now?', fr: 'Comment te sens-tu en ce moment ?', de: 'Wie fühlst du dich gerade?', es: '¿Cómo te sientes en este momento?' },
  'qn.q2': { it: "Come vuoi vivere questo luogo oggi?", en: "How do you want to experience this place today?", fr: "Comment veux-tu vivre ce lieu aujourd’hui ?", de: "Wie möchtest du diesen Ort heute erleben?", es: "¿Cómo quieres vivir este lugar hoy?" },
  'qn.q3': { it: "Con quale energia arrivi oggi?", en: "With what energy are you arriving today?", fr: "Avec quelle énergie arrives-tu aujourd’hui ?", de: "Mit welcher Energie kommst du heute?", es: "¿Con qué energía llegas hoy?" },
  'em.quiete':     { it: 'Quiete', en: 'Calm', fr: 'Quiétude', de: 'Ruhe', es: 'Calma' },
  'em.tensione':   { it: 'Tensione', en: 'Tension', fr: 'Tension', de: 'Anspannung', es: 'Tensión' },
  'em.meraviglia': { it: 'Meraviglia', en: 'Wonder', fr: 'Émerveillement', de: 'Staunen', es: 'Asombro' },
  'em.malinconia': { it: 'Malinconia', en: 'Melancholy', fr: 'Mélancolie', de: 'Melancholie', es: 'Melancolía' },
  'em.apertura':   { it: 'Apertura', en: 'Openness', fr: 'Ouverture', de: 'Offenheit', es: 'Apertura' },
  'em.curiosita':  { it: 'Curiosità', en: 'Curiosity', fr: 'Curiosité', de: 'Neugier', es: 'Curiosidad' },
  'q2.quiete':     { it: 'Silenzio e raccoglimento', en: 'Silence and reflection', fr: 'Silence et recueillement', de: 'Stille und Sammlung', es: 'Silencio y recogimiento' },
  'q2.meraviglia': { it: 'Sorpresa e scoperta', en: 'Surprise and discovery', fr: 'Surprise et découverte', de: 'Überraschung und Entdeckung', es: 'Sorpresa y descubrimiento' },
  'q2.apertura':   { it: 'Connessione e dialogo', en: 'Connection and dialogue', fr: 'Connexion et dialogue', de: 'Verbindung und Dialog', es: 'Conexión y diálogo' },
  'q2.curiosita':  { it: 'Conoscenza e dettagli', en: 'Knowledge and detail', fr: 'Connaissance et détails', de: 'Wissen und Details', es: 'Conocimiento y detalles' },
  'q3.tensione':   { it: 'Frenetica', en: 'Frantic', fr: 'Frénétique', de: 'Hektisch', es: 'Frenética' },
  'q3.malinconia': { it: 'Riflessiva', en: 'Reflective', fr: 'Réfléchie', de: 'Nachdenklich', es: 'Reflexiva' },
  'q3.apertura':   { it: 'Leggera', en: 'Light', fr: 'Légère', de: 'Leicht', es: 'Ligera' },
  'q3.quiete':     { it: 'Raccolta', en: 'Composed', fr: 'Recueillie', de: 'Gesammelt', es: 'Serena' },

  // ── Proposta percorso ──
  'pp.disposition': { it: "Ti proponiamo una visita libera, al tuo passo.", en: "We suggest a free visit, at your own pace.", fr: "Nous te proposons une visite libre, à ton rythme.", de: "Wir schlagen dir einen freien Besuch in deinem Tempo vor.", es: "Te proponemos una visita libre, a tu ritmo." },
  // safe_copy per emozione (la frase "Emerge un bisogno..." nella card proposta)
  'sc.quiete': { it: "Ti proponiamo una visita lenta, con soste lunghe e poche parole.", en: "We suggest a slow visit, with long pauses and few words.", fr: "Nous te proposons une visite lente, avec de longues pauses et peu de mots.", de: "Wir schlagen dir einen langsamen Besuch vor, mit langen Pausen und wenigen Worten.", es: "Te proponemos una visita lenta, con pausas largas y pocas palabras." },
  'sc.meraviglia': { it: "Ti proponiamo una visita che si lascia sorprendere: sguardi larghi, poi i dettagli.", en: "We suggest a visit that lets itself be surprised: wide views first, then the details.", fr: "Nous te proposons une visite qui se laisse surprendre : d’abord le regard large, puis les détails.", de: "Wir schlagen dir einen Besuch vor, der sich überraschen lässt: erst der weite Blick, dann die Details.", es: "Te proponemos una visita que se deja sorprender: primero miradas amplias, luego los detalles." },
  'sc.tensione': { it: "Ti proponiamo una visita con un ritmo chiaro: tappe brevi, una cosa alla volta.", en: "We suggest a visit with a clear rhythm: short stops, one thing at a time.", fr: "Nous te proposons une visite au rythme clair : des étapes courtes, une chose à la fois.", de: "Wir schlagen dir einen Besuch mit klarem Rhythmus vor: kurze Stationen, eins nach dem anderen.", es: "Te proponemos una visita con un ritmo claro: paradas breves, una cosa cada vez." },
  'sc.apertura': { it: "Ti proponiamo una visita aperta, con domande da portare con te.", en: "We suggest an open visit, with questions to take with you.", fr: "Nous te proposons une visite ouverte, avec des questions à emporter.", de: "Wir schlagen dir einen offenen Besuch vor, mit Fragen zum Mitnehmen.", es: "Te proponemos una visita abierta, con preguntas para llevar contigo." },
  'sc.malinconia': { it: "Ti proponiamo una visita raccolta, con il tempo di restare davanti alle opere.", en: "We suggest a quiet, inward visit, with time to stay in front of the works.", fr: "Nous te proposons une visite recueillie, avec le temps de rester devant les œuvres.", de: "Wir schlagen dir einen gesammelten Besuch vor, mit Zeit, vor den Werken zu verweilen.", es: "Te proponemos una visita recogida, con tiempo para quedarte frente a las obras." },
  'sc.curiosita': { it: "Ti proponiamo una visita da esplorare, ricca di dettagli da scoprire.", en: "We suggest a visit to explore, full of details to discover.", fr: "Nous te proposons une visite à explorer, riche en détails à découvrir.", de: "Wir schlagen dir einen Besuch zum Erkunden vor, voller Details zum Entdecken.", es: "Te proponemos una visita para explorar, llena de detalles por descubrir." },
  'pp.start': { it: "Inizia la visita", en: "Start the visit", fr: "Commencer la visite", de: "Besuch beginnen", es: "Comenzar la visita" },

  'pp.summary': { it: "{n} opere · circa {m} minuti ·", en: "{n} works · about {m} minutes ·", fr: "{n} œuvres · environ {m} minutes ·", de: "{n} Werke · etwa {m} Minuten ·", es: "{n} obras · unos {m} minutos ·" },
  'from.quiete': { it: "Dalla quiete", en: "From calm", fr: "De la quiétude", de: "Von der Ruhe", es: "De la calma" },
  'to.quiete': { it: "alla quiete", en: "to calm", fr: "à la quiétude", de: "zur Ruhe", es: "a la calma" },
  'from.tensione': { it: "Dalla tensione", en: "From tension", fr: "De la tension", de: "Von der Anspannung", es: "De la tensión" },
  'to.tensione': { it: "alla tensione", en: "to tension", fr: "à la tension", de: "zur Anspannung", es: "a la tensión" },
  'from.meraviglia': { it: "Dalla meraviglia", en: "From wonder", fr: "De l’émerveillement", de: "Vom Staunen", es: "Del asombro" },
  'to.meraviglia': { it: "alla meraviglia", en: "to wonder", fr: "à l’émerveillement", de: "zum Staunen", es: "al asombro" },
  'from.malinconia': { it: "Dalla malinconia", en: "From melancholy", fr: "De la mélancolie", de: "Von der Melancholie", es: "De la melancolía" },
  'to.malinconia': { it: "alla malinconia", en: "to melancholy", fr: "à la mélancolie", de: "zur Melancholie", es: "a la melancolía" },
  'from.apertura': { it: "Dall'apertura", en: "From openness", fr: "De l’ouverture", de: "Von der Offenheit", es: "De la apertura" },
  'to.apertura': { it: "all'apertura", en: "to openness", fr: "à l’ouverture", de: "zur Offenheit", es: "a la apertura" },
  'from.curiosita': { it: "Dalla curiosità", en: "From curiosity", fr: "De la curiosité", de: "Von der Neugier", es: "De la curiosidad" },
  'to.curiosita': { it: "alla curiosità", en: "to curiosity", fr: "à la curiosité", de: "zur Neugier", es: "a la curiosidad" },

  // ── WorkPage ──
  'wp.step':        { it: 'Tappa {n} / {t}', en: 'Stop {n} / {t}', fr: 'Étape {n} / {t}', de: 'Station {n} / {t}', es: 'Parada {n} / {t}' },
  'wp.findIn': { it: "Cerca «{title}» nella sala.", en: "Look for “{title}” in the room.", fr: "Cherche « {title} » dans la salle.", de: "Suche „{title}“ im Raum.", es: "Busca «{title}» en la sala." },
  'wp.howToFind': { it: "Dove la trovi", en: "Where to find it", fr: "Où la trouver", de: "Wo du es findest", es: "Dónde encontrarla" },
  'wp.prepWalking': { it: "Il racconto ti aspetta davanti all'opera", en: "The story is waiting for you at the artwork", fr: "Le récit t’attend devant l’œuvre", de: "Die Erzählung wartet vor dem Werk auf dich", es: "El relato te espera frente a la obra" },
  'wp.before': { it: "Prima di guardare", en: "Before you look", fr: "Avant de regarder", de: "Bevor du schaust", es: "Antes de mirar" },
  'wp.found': { it: "Sono davanti all'opera", en: "I'm in front of the artwork", fr: "Je suis devant l’œuvre", de: "Ich stehe vor dem Werk", es: "Estoy frente a la obra" },
  'wp.saveError':   { it: 'Impossibile salvare la tappa. Riprova.', en: 'Could not save this stop. Try again.', fr: 'Impossible d’enregistrer cette étape. Réessaie.', de: 'Der Halt konnte nicht gespeichert werden. Versuche es erneut.', es: 'No se pudo guardar la parada. Inténtalo otra vez.' },
  'wp.prepWalk2': { it: "Un momento…", en: "One moment…", fr: "Un instant…", de: "Einen Moment…", es: "Un momento…" },
  'wp.prepNarr': { it: "Un momento…", en: "One moment…", fr: "Un instant…", de: "Einen Moment…", es: "Un momento…" },
  'wp.listen':      { it: 'Ascolta', en: 'Listen', fr: 'Écouter', de: 'Anhören', es: 'Escuchar' },
  'wp.end':         { it: 'Concludi la visita', en: 'Finish the visit', fr: 'Terminer la visite', de: 'Besuch beenden', es: 'Finalizar la visita' },
  'wp.nextStop': { it: "Continua", en: "Continue", fr: "Continuer", de: "Weiter", es: "Continuar" },

  // ── Feedback ──
  'fb.end':     { it: 'Fine visita', en: 'End of visit', fr: 'Fin de la visite', de: 'Ende des Besuchs', es: 'Fin de la visita' },
  'fb.how':     { it: "Com'è andata?", en: 'How was it?', fr: 'Comment c’était ?', de: 'Wie war es?', es: '¿Qué tal ha ido?' },
  'fb.two':     { it: "Due domande veloci per migliorare l'esperienza", en: 'Two quick questions to improve the experience', fr: 'Deux questions rapides pour améliorer l’expérience', de: 'Zwei kurze Fragen zur Verbesserung des Erlebnisses', es: 'Dos preguntas rápidas para mejorar la experiencia' },
  'fb.q1':      { it: "Quanto è stata significativa l'esperienza emotiva?", en: 'How meaningful was the emotional experience?', fr: 'À quel point l’expérience émotionnelle a-t-elle été marquante ?', de: 'Wie bedeutsam war das emotionale Erlebnis?', es: '¿Qué tan significativa fue la experiencia emocional?' },
  'fb.q2': { it: "Il racconto ti ha aiutato a guardare le opere in modo diverso?", en: "Did the story help you look at the works differently?", fr: "Le récit t’a-t-il aidé à regarder les œuvres autrement ?", de: "Hat dir die Erzählung geholfen, die Werke anders zu sehen?", es: "¿El relato te ayudó a mirar las obras de otra manera?" },
  'fb.addQ':    { it: 'Vuoi aggiungere qualcosa?', en: 'Would you like to add something?', fr: 'Veux-tu ajouter quelque chose ?', de: 'Möchtest du etwas hinzufügen?', es: '¿Quieres añadir algo?' },
  'fb.optional':{ it: '(facoltativo)', en: '(optional)', fr: '(facultatif)', de: '(optional)', es: '(opcional)' },
  'fb.placeholder': { it: "Un pensiero, un'impressione, un suggerimento…", en: 'A thought, an impression, a suggestion…', fr: 'Une pensée, une impression, une suggestion…', de: 'Ein Gedanke, ein Eindruck, ein Vorschlag…', es: 'Un pensamiento, una impresión, una sugerencia…' },
  'fb.continue':{ it: 'Continua', en: 'Continue', fr: 'Continuer', de: 'Weiter', es: 'Continuar' },
  'fb.skip':    { it: 'Salta', en: 'Skip', fr: 'Passer', de: 'Überspringen', es: 'Saltar' },
  'fb.yes':     { it: 'Sì, molto', en: 'Yes, a lot', fr: 'Oui, beaucoup', de: 'Ja, sehr', es: 'Sí, mucho' },
  'fb.partly':  { it: 'In parte', en: 'Partly', fr: 'En partie', de: 'Teilweise', es: 'En parte' },
  'fb.notMuch': { it: 'Non molto', en: 'Not much', fr: 'Pas vraiment', de: 'Nicht wirklich', es: 'No mucho' },
  'star.1':     { it: 'Deludente', en: 'Disappointing', fr: 'Décevant', de: 'Enttäuschend', es: 'Decepcionante' },
  'star.2':     { it: 'Così così', en: 'So-so', fr: 'Moyen', de: 'Geht so', es: 'Regular' },
  'star.3':     { it: 'Buona', en: 'Good', fr: 'Bien', de: 'Gut', es: 'Buena' },
  'star.4':     { it: 'Bella', en: 'Great', fr: 'Très bien', de: 'Sehr gut', es: 'Muy buena' },
  'star.5':     { it: 'Indimenticabile', en: 'Unforgettable', fr: 'Inoubliable', de: 'Unvergesslich', es: 'Inolvidable' },

  // ── Finale ──
  'fn.title':    { it: 'Una parola per chiudere', en: 'One word to close', fr: 'Un mot pour conclure', de: 'Ein Wort zum Abschluss', es: 'Una palabra para cerrar' },
  'fn.sub': { it: "Quale parola ti porti via da questa visita? Scegli tra i suggerimenti oppure scrivila tu.", en: "Which word are you taking away from this visit? Pick a suggestion or write it yourself.", fr: "Quel mot emportes-tu de cette visite ? Choisis une suggestion ou écris-le toi-même.", de: "Welches Wort nimmst du von diesem Besuch mit? Wähle einen Vorschlag oder schreibe es selbst.", es: "¿Qué palabra te llevas de esta visita? Elige una sugerencia o escríbela tú." },
  'fn.placeholder': { it: "oppure scrivila tu…", en: "or write it yourself…", fr: "ou écris-le toi-même…", de: "oder schreibe es selbst…", es: "o escríbela tú…" },
  'fn.creating': { it: "La tua cartolina sta arrivando…", en: "Your postcard is on its way…", fr: "Ta carte arrive…", de: "Deine Postkarte kommt gleich…", es: "Tu postal está llegando…" },
  'fn.receive':  { it: 'Ricevi la tua cartolina', en: 'Get your postcard', fr: 'Reçois ta carte', de: 'Deine Postkarte erhalten', es: 'Recibe tu postal' },
  'fn.visited':  { it: 'Hai visitato {place} con SENTIMI.', en: 'You visited {place} with SENTIMI.', fr: 'Tu as visité {place} avec SENTIMI.', de: 'Du hast {place} mit SENTIMI besucht.', es: 'Has visitado {place} con SENTIMI.' },
  'fn.anon':     { it: 'La tua esperienza è rimasta anonima.', en: 'Your experience remained anonymous.', fr: 'Ton expérience est restée anonyme.', de: 'Dein Erlebnis blieb anonym.', es: 'Tu experiencia se mantuvo anónima.' },
  'fn.new':      { it: 'Nuova visita', en: 'New visit', fr: 'Nouvelle visite', de: 'Neuer Besuch', es: 'Nueva visita' },
  'fn.themuseum':{ it: 'il museo', en: 'the museum', fr: 'le musée', de: 'das Museum', es: 'el museo' },

  // ── Landing ──
  'ld.solo':      { it: 'Visita Solo', en: 'Solo Visit', fr: 'Visite Solo', de: 'Einzelbesuch', es: 'Visita en solitario' },
  'ld.scan':      { it: "Scansiona QR dell'opera o del luogo", en: 'Scan the QR of the artwork or place', fr: 'Scanne le QR de l’œuvre ou du lieu', de: 'QR des Werks oder Orts scannen', es: 'Escanea el QR de la obra o del lugar' },
  'ld.group':     { it: 'Unisciti a un gruppo', en: 'Join a group', fr: 'Rejoindre un groupe', de: 'Einer Gruppe beitreten', es: 'Únete a un grupo' },
  'ld.haveCode':  { it: 'Hai un codice sessione? Entra qui', en: 'Have a session code? Enter here', fr: 'Tu as un code de session ? Entre ici', de: 'Hast du einen Sitzungscode? Hier eintreten', es: '¿Tienes un código de sesión? Entra aquí' },
  'ld.guide':     { it: 'Accesso guida / admin', en: 'Guide / admin access', fr: 'Accès guide / admin', de: 'Zugang Guide / Admin', es: 'Acceso guía / admin' },
  'ld.joinS':     { it: 'Unisciti alla sessione', en: 'Join the session', fr: 'Rejoindre la session', de: 'Der Sitzung beitreten', es: 'Únete a la sesión' },
  'ld.enterCode': { it: 'Inserisci il codice fornito dalla guida o dal capogruppo.', en: 'Enter the code given by the guide or group leader.', fr: 'Saisis le code fourni par le guide ou le chef de groupe.', de: 'Gib den Code ein, den der Guide oder Gruppenleiter gegeben hat.', es: 'Introduce el código facilitado por el guía o el responsable del grupo.' },
  'ld.codePh':    { it: 'Codice sessione (es. AB1234)', en: 'Session code (e.g. AB1234)', fr: 'Code de session (ex. AB1234)', de: 'Sitzungscode (z. B. AB1234)', es: 'Código de sesión (p. ej. AB1234)' },
  'ld.enter':     { it: 'Entra nella sessione', en: 'Enter the session', fr: 'Entrer dans la session', de: 'Sitzung betreten', es: 'Entrar en la sesión' },
  'ld.back':      { it: '← Indietro', en: '← Back', fr: '← Retour', de: '← Zurück', es: '← Atrás' },
}

// Mappa il nome-emozione italiano (usato nei dati backend) alla chiave i18n.
const EM_KEY: Record<string, string> = {
  quiete: 'em.quiete', tensione: 'em.tensione', meraviglia: 'em.meraviglia',
  malinconia: 'em.malinconia', apertura: 'em.apertura', 'curiosità': 'em.curiosita', curiosita: 'em.curiosita',
}
export function emotionKey(name?: string): string {
  return name ? (EM_KEY[name.trim().toLowerCase()] ?? '') : ''
}

export function useT(override?: Language) {
  const storeLang = useSoloStore((s) => s.language)
  const lang = (override ?? storeLang ?? 'it') as Language
  return (key: string, vars?: Record<string, string | number>) => {
    let s = D[key]?.[lang] ?? D[key]?.it ?? key
    if (vars) for (const k in vars) s = s.replace(`{${k}}`, String(vars[k]))
    return s
  }
}
