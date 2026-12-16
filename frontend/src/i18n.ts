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
  'sn.subtitle': { it: 'La tisana accompagnerà la tua visita come un accordo emotivo iniziale. Puoi saltare questo passaggio.', en: 'The herbal tea will accompany your visit as an initial emotional note. You can skip this step.', fr: 'La tisane accompagnera ta visite comme un accord émotionnel initial. Tu peux sauter cette étape.', de: 'Der Kräutertee begleitet deinen Besuch als anfänglicher emotionaler Akkord. Du kannst diesen Schritt überspringen.', es: 'La infusión acompañará tu visita como un acorde emocional inicial. Puedes saltar este paso.' },
  'sn.selected': { it: 'Selezionata', en: 'Selected', fr: 'Sélectionnée', de: 'Ausgewählt', es: 'Seleccionada' },
  'sn.continue': { it: 'Continua con', en: 'Continue with', fr: 'Continuer avec', de: 'Weiter mit', es: 'Continuar con' },
  'sn.theTea':   { it: 'la tisana', en: 'the tea', fr: 'la tisane', de: 'dem Tee', es: 'la infusión' },
  'sn.skip':     { it: 'Salta questo passaggio →', en: 'Skip this step →', fr: 'Sauter cette étape →', de: 'Diesen Schritt überspringen →', es: 'Saltar este paso →' },
  'tea.camomilla.n':  { it: 'Camomilla', en: 'Chamomile', fr: 'Camomille', de: 'Kamille', es: 'Manzanilla' },
  'tea.camomilla.s':  { it: 'Ricomposizione e quiete', en: 'Composure and calm', fr: 'Apaisement et quiétude', de: 'Sammlung und Ruhe', es: 'Serenidad y calma' },
  'tea.camomilla.t':  { it: 'Un momento di pausa prima della scoperta', en: 'A pause before discovery', fr: 'Une pause avant la découverte', de: 'Eine Pause vor der Entdeckung', es: 'Una pausa antes del descubrimiento' },
  'tea.menta.n':      { it: 'Menta', en: 'Mint', fr: 'Menthe', de: 'Minze', es: 'Menta' },
  'tea.menta.s':      { it: 'Energia e apertura', en: 'Energy and openness', fr: 'Énergie et ouverture', de: 'Energie und Offenheit', es: 'Energía y apertura' },
  'tea.menta.t':      { it: 'Risveglia i sensi, prepara la mente', en: 'Awakens the senses, prepares the mind', fr: 'Éveille les sens, prépare l’esprit', de: 'Weckt die Sinne, bereitet den Geist', es: 'Despierta los sentidos, prepara la mente' },
  'tea.ibisco.n':     { it: 'Ibisco', en: 'Hibiscus', fr: 'Hibiscus', de: 'Hibiskus', es: 'Hibisco' },
  'tea.ibisco.s':     { it: 'Passione e curiosità', en: 'Passion and curiosity', fr: 'Passion et curiosité', de: 'Leidenschaft und Neugier', es: 'Pasión y curiosidad' },
  'tea.ibisco.t':     { it: "Intensità e colore per vivere l'opera", en: 'Intensity and colour to live the artwork', fr: 'Intensité et couleur pour vivre l’œuvre', de: 'Intensität und Farbe, um das Werk zu erleben', es: 'Intensidad y color para vivir la obra' },
  'tea.lavanda.n':    { it: 'Lavanda', en: 'Lavender', fr: 'Lavande', de: 'Lavendel', es: 'Lavanda' },
  'tea.lavanda.s':    { it: 'Riflessione e profondità', en: 'Reflection and depth', fr: 'Réflexion et profondeur', de: 'Nachdenken und Tiefe', es: 'Reflexión y profundidad' },
  'tea.lavanda.t':    { it: 'Per chi vuole contemplare in silenzio', en: 'For those who wish to contemplate in silence', fr: 'Pour ceux qui veulent contempler en silence', de: 'Für alle, die in Stille betrachten möchten', es: 'Para quien quiere contemplar en silencio' },

  // ── Questionario ──
  'qn.of':      { it: 'Domanda {n} di {t}', en: 'Question {n} of {t}', fr: 'Question {n} sur {t}', de: 'Frage {n} von {t}', es: 'Pregunta {n} de {t}' },
  'qn.processing': { it: 'Elaborazione in corso...', en: 'Processing...', fr: 'Traitement en cours...', de: 'Wird verarbeitet...', es: 'Procesando...' },
  'qn.discover':   { it: 'Scopri il tuo percorso', en: 'Discover your path', fr: 'Découvre ton parcours', de: 'Entdecke deinen Weg', es: 'Descubre tu recorrido' },
  'qn.next':       { it: 'Avanti', en: 'Next', fr: 'Suivant', de: 'Weiter', es: 'Siguiente' },
  'qn.error':      { it: 'Errore nella comunicazione con il server.', en: 'Error communicating with the server.', fr: 'Erreur de communication avec le serveur.', de: 'Fehler bei der Kommunikation mit dem Server.', es: 'Error de comunicación con el servidor.' },
  'qn.q1':      { it: 'Come ti senti in questo momento?', en: 'How do you feel right now?', fr: 'Comment te sens-tu en ce moment ?', de: 'Wie fühlst du dich gerade?', es: '¿Cómo te sientes en este momento?' },
  'qn.q2':      { it: 'Cosa cerchi in questo luogo?', en: 'What are you seeking in this place?', fr: 'Que cherches-tu dans ce lieu ?', de: 'Was suchst du an diesem Ort?', es: '¿Qué buscas en este lugar?' },
  'qn.q3':      { it: 'Con quale energia sei entrato/a oggi?', en: 'With what energy did you arrive today?', fr: 'Avec quelle énergie es-tu entré aujourd’hui ?', de: 'Mit welcher Energie bist du heute gekommen?', es: '¿Con qué energía has entrado hoy?' },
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
  'pp.disposition': { it: 'Disposizione emotiva: {name}', en: 'Emotional disposition: {name}', fr: 'Disposition émotionnelle : {name}', de: 'Emotionale Verfassung: {name}', es: 'Disposición emocional: {name}' },
  'pp.fromTo':      { it: 'Da {from} a {to}', en: 'From {from} to {to}', fr: 'De {from} à {to}', de: 'Von {from} zu {to}', es: 'De {from} a {to}' },
  // safe_copy per emozione (la frase "Emerge un bisogno..." nella card proposta)
  'sc.quiete':     { it: 'Emerge un bisogno di quiete e ricomposizione.', en: 'A need for calm and composure emerges.', fr: 'Un besoin de calme et d’apaisement émerge.', de: 'Ein Bedürfnis nach Ruhe und Sammlung zeigt sich.', es: 'Emerge una necesidad de calma y recomposición.' },
  'sc.meraviglia': { it: "Si percepisce un'apertura verso la meraviglia.", en: 'An openness toward wonder can be felt.', fr: 'On perçoit une ouverture vers l’émerveillement.', de: 'Eine Öffnung hin zum Staunen ist spürbar.', es: 'Se percibe una apertura hacia el asombro.' },
  'sc.tensione':   { it: "C'è un'energia in cerca di direzione.", en: 'There is an energy searching for direction.', fr: 'Il y a une énergie en quête de direction.', de: 'Da ist eine Energie, die nach Richtung sucht.', es: 'Hay una energía en busca de dirección.' },
  'sc.apertura':   { it: "Si avverte una disponibilità all'incontro.", en: 'A readiness for encounter can be sensed.', fr: 'On ressent une disponibilité à la rencontre.', de: 'Eine Bereitschaft zur Begegnung ist zu spüren.', es: 'Se percibe una disposición al encuentro.' },
  'sc.malinconia': { it: 'Affiora una disposizione riflessiva e raccolta.', en: 'A reflective, inward disposition surfaces.', fr: 'Une disposition réflexive et recueillie affleure.', de: 'Eine nachdenkliche, gesammelte Haltung tritt hervor.', es: 'Aflora una disposición reflexiva y recogida.' },
  'sc.curiosita':  { it: "C'è un bisogno narrativo di esplorare e scoprire.", en: 'There is a narrative urge to explore and discover.', fr: 'Il y a un besoin narratif d’explorer et de découvrir.', de: 'Es besteht ein erzählerischer Drang zu erkunden und zu entdecken.', es: 'Hay una necesidad narrativa de explorar y descubrir.' },
  'pp.propose':     { it: 'Ti proponiamo un percorso su misura per la tua visita a', en: 'We propose a tailored path for your visit to', fr: 'Nous te proposons un parcours sur mesure pour ta visite à', de: 'Wir schlagen dir einen maßgeschneiderten Weg für deinen Besuch in', es: 'Te proponemos un recorrido a medida para tu visita a' },
  'pp.direction':   { it: 'Direzione', en: 'Direction', fr: 'Direction', de: 'Richtung', es: 'Dirección' },
  'pp.start':       { it: 'Inizia il percorso', en: 'Start the path', fr: 'Commencer le parcours', de: 'Weg beginnen', es: 'Comenzar el recorrido' },

  // ── WorkPage ──
  'wp.step':        { it: 'Tappa {n} / {t}', en: 'Stop {n} / {t}', fr: 'Étape {n} / {t}', de: 'Station {n} / {t}', es: 'Parada {n} / {t}' },
  'wp.howToFind':   { it: "Come trovare l'opera", en: 'How to find the artwork', fr: 'Comment trouver l’œuvre', de: 'So findest du das Werk', es: 'Cómo encontrar la obra' },
  'wp.prepWalking': { it: 'La narrazione si prepara — ascolta qualcosa nel frattempo', en: 'The narration is being prepared — listen to something meanwhile', fr: 'La narration se prépare — écoute quelque chose en attendant', de: 'Die Erzählung wird vorbereitet — höre inzwischen etwas', es: 'La narración se está preparando — escucha algo mientras tanto' },
  'wp.before':      { it: 'Prima di iniziare', en: 'Before you begin', fr: 'Avant de commencer', de: 'Bevor du beginnst', es: 'Antes de empezar' },
  'wp.found':       { it: "Ho trovato l'opera", en: 'I found the artwork', fr: 'J’ai trouvé l’œuvre', de: 'Ich habe das Werk gefunden', es: 'He encontrado la obra' },
  'wp.saveError':   { it: 'Impossibile salvare la tappa. Riprova.', en: 'Could not save this stop. Try again.', fr: 'Impossible d’enregistrer cette étape. Réessaie.', de: 'Der Halt konnte nicht gespeichert werden. Versuche es erneut.', es: 'No se pudo guardar la parada. Inténtalo otra vez.' },
  'wp.prepWalk2':   { it: 'La narrazione si prepara mentre cammini…', en: 'The narration is being prepared as you walk…', fr: 'La narration se prépare pendant que tu marches…', de: 'Die Erzählung wird vorbereitet, während du gehst…', es: 'La narración se prepara mientras caminas…' },
  'wp.press':       { it: "Premi quando sei davanti all'opera", en: 'Tap when you are in front of the artwork', fr: 'Appuie quand tu es devant l’œuvre', de: 'Tippe, wenn du vor dem Werk stehst', es: 'Pulsa cuando estés frente a la obra' },
  'wp.prepNarr':    { it: 'Preparando la narrazione...', en: 'Preparing the narration...', fr: 'Préparation de la narration...', de: 'Erzählung wird vorbereitet...', es: 'Preparando la narración...' },
  'wp.listen':      { it: 'Ascolta', en: 'Listen', fr: 'Écouter', de: 'Anhören', es: 'Escuchar' },
  'wp.end':         { it: 'Concludi la visita', en: 'Finish the visit', fr: 'Terminer la visite', de: 'Besuch beenden', es: 'Finalizar la visita' },
  'wp.nextStop':    { it: 'Prossima tappa', en: 'Next stop', fr: 'Étape suivante', de: 'Nächste Station', es: 'Siguiente parada' },
  'wp.aiUnavailable': { it: 'Testo predefinito — AI non disponibile', en: 'Default text — AI unavailable', fr: 'Texte par défaut — IA indisponible', de: 'Standardtext — KI nicht verfügbar', es: 'Texto predeterminado — IA no disponible' },

  // ── Feedback ──
  'fb.end':     { it: 'Fine visita', en: 'End of visit', fr: 'Fin de la visite', de: 'Ende des Besuchs', es: 'Fin de la visita' },
  'fb.how':     { it: "Com'è andata?", en: 'How was it?', fr: 'Comment c’était ?', de: 'Wie war es?', es: '¿Qué tal ha ido?' },
  'fb.two':     { it: "Due domande veloci per migliorare l'esperienza", en: 'Two quick questions to improve the experience', fr: 'Deux questions rapides pour améliorer l’expérience', de: 'Zwei kurze Fragen zur Verbesserung des Erlebnisses', es: 'Dos preguntas rápidas para mejorar la experiencia' },
  'fb.q1':      { it: "Quanto è stata significativa l'esperienza emotiva?", en: 'How meaningful was the emotional experience?', fr: 'À quel point l’expérience émotionnelle a-t-elle été marquante ?', de: 'Wie bedeutsam war das emotionale Erlebnis?', es: '¿Qué tan significativa fue la experiencia emocional?' },
  'fb.q2':      { it: "La narrazione AI ti ha aiutato a vedere l'opera in modo diverso?", en: 'Did the AI narration help you see the artwork differently?', fr: 'La narration IA t’a-t-elle aidé à voir l’œuvre autrement ?', de: 'Hat dir die KI-Erzählung geholfen, das Werk anders zu sehen?', es: '¿La narración de IA te ayudó a ver la obra de otra manera?' },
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
  'fn.sub':      { it: 'Al termine di questa visita, quale parola risuona in te? Scegli tra i suggerimenti o scrivi la tua.', en: 'At the end of this visit, which word resonates in you? Pick a suggestion or write your own.', fr: 'À la fin de cette visite, quel mot résonne en toi ? Choisis une suggestion ou écris le tien.', de: 'Welches Wort klingt am Ende dieses Besuchs in dir nach? Wähle einen Vorschlag oder schreibe dein eigenes.', es: 'Al final de esta visita, ¿qué palabra resuena en ti? Elige una sugerencia o escribe la tuya.' },
  'fn.placeholder': { it: 'o scrivi la tua parola...', en: 'or write your own word...', fr: 'ou écris ton propre mot...', de: 'oder schreibe dein eigenes Wort...', es: 'o escribe tu propia palabra...' },
  'fn.creating': { it: 'Creando la tua cartolina...', en: 'Creating your postcard...', fr: 'Création de ta carte...', de: 'Deine Postkarte wird erstellt...', es: 'Creando tu postal...' },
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
