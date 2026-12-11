// Traduzioni. L'italiano è l'originale; le altre lingue sono state tradotte con l'IA
// (lo dice anche la finestra "Aiuto"). La lingua segue le preferenze del browser;
// si può forzare con ?lang=xx nell'indirizzo. Se nessuna lingua corrisponde: inglese.

export const LANGS = ['it', 'en', 'fr', 'es', 'pt', 'zh', 'ar'];
// nome di ogni lingua scritto nella lingua stessa, per il selettore
export const LANG_NAMES = { it: 'Italiano', en: 'English', fr: 'Français', es: 'Español', pt: 'Português', zh: '中文', ar: 'العربية' };
const SAVED_KEY = 'banchi2:lang';
const RTL = ['ar'];
const FALLBACK = 'en';

// I nomi dei bambini sono inventati: ogni lingua ha il suo elenco, stessa lunghezza di NAMES in core.js.
const T = {
  it: {
    title: 'Banchi 2 – Separa i chiacchieroni',
    description: 'Gioco: sposta i banchi della classe e separa i bambini che chiacchierano.',
    subtitle: 'Sposta i banchi e separa i bambini che chiacchierano!',
    language: 'Lingua', controls: 'Controlli', level: 'Livello', moves: 'Mosse', goal: 'Obiettivo', talks: 'Chiacchiere', record: 'Record',
    undo: 'Annulla', undoTitle: "Annulla l'ultima mossa",
    reset: 'Ricomincia', resetTitle: "Rimetti i banchi come all'inizio",
    newClass: 'Nuova classe', newClassTitle: 'Genera una nuova classe',
    help: 'Aiuto', helpTitle: 'Come si gioca',
    fullscreen: 'Schermo intero', exitFullscreen: 'Esci da schermo intero',
    reduce: 'Riduci', reduceTitle: 'Riduci la barra', expandTitle: 'Mostra la barra completa',
    roomLabel: "Pianta della classe vista dall'alto",
    gotIt: 'Ho capito', winTitle: 'Classe sistemata! 🎉',
    again: 'Nuova classe, stesso livello', next: 'Livello successivo →',
    lim: 'LIM', cattedra: 'Cattedra', door: 'Porta', windows: 'Finestre', corridor: 'Corridoio',
    blind: 'Da qui non si vede la LIM', bla: 'bla bla',
    calmTag: 'tranquillo', chattyTag: 'chiacchierone',
    obstacles: { pilastro: 'Pilastro', armadio: 'Armadio', cestino: 'Cestino', pianta: 'Pianta', sostegno: 'Sedia di sostegno' },
    sostegnoShort: 'Sostegno',
    groups: ['rossi', 'blu', 'verdi', 'arancioni', 'viola'], calm: 'tranquilli',
    count: (n, what) => `${n} ${what}`,
    levels: ['Primo giorno', 'Assemblea di classe', 'Si torna in file', 'Lunedì mattina', 'Dopo la ricreazione',
      'Giorno di pioggia', 'Prima delle vacanze', 'Il giorno dopo la gita', 'Carnevale', 'Campioni del mondo'],
    win: (n, par, rec) =>
      `Hai separato tutti i chiacchieroni in ${n} ${n === 1 ? 'mossa' : 'mosse'}` +
      (n < par ? `, meglio dell'obiettivo (${par})! ⭐` : n === par ? ", proprio come l'obiettivo! ⭐" : ` (obiettivo: ${par}).`) +
      (rec ? ' Nuovo record per questa classe!' : ''),
    ai: null,
    helpHtml: null, // l'italiano è già nella pagina
    names: null, // i nomi originali (NAMES in core.js)
  },

  en: {
    title: 'Banchi 2 – Separate the chatterboxes',
    description: 'Game: move the desks in the classroom and separate the children who chat.',
    subtitle: 'Move the desks and separate the children who chat!',
    language: 'Language', controls: 'Controls', level: 'Level', moves: 'Moves', goal: 'Goal', talks: 'Chatter', record: 'Best',
    undo: 'Undo', undoTitle: 'Undo the last move',
    reset: 'Restart', resetTitle: 'Put the desks back as they were at the start',
    newClass: 'New class', newClassTitle: 'Generate a new class',
    help: 'Help', helpTitle: 'How to play',
    fullscreen: 'Full screen', exitFullscreen: 'Exit full screen',
    reduce: 'Minimize', reduceTitle: 'Minimize the bar', expandTitle: 'Show the full bar',
    roomLabel: 'Floor plan of the classroom seen from above',
    gotIt: 'Got it', winTitle: 'Class sorted! 🎉',
    again: 'New class, same level', next: 'Next level →',
    lim: 'Whiteboard', cattedra: "Teacher's desk", door: 'Door', windows: 'Windows', corridor: 'Corridor',
    blind: "The whiteboard can't be seen from here", bla: 'blah blah',
    calmTag: 'quiet', chattyTag: 'chatterbox',
    obstacles: { pilastro: 'Pillar', armadio: 'Cupboard', cestino: 'Bin', pianta: 'Plant', sostegno: "Support teacher's chair" },
    sostegnoShort: 'Support',
    groups: ['red', 'blue', 'green', 'orange', 'purple'], calm: 'quiet',
    count: (n, what) => `${n} ${what}`,
    levels: ['First day', 'Class assembly', 'Back in rows', 'Monday morning', 'After break time',
      'Rainy day', 'Before the holidays', 'The day after the school trip', 'Carnival', 'World champions'],
    win: (n, par, rec) =>
      `You separated all the chatterboxes in ${n} ${n === 1 ? 'move' : 'moves'}` +
      (n < par ? `, better than the goal (${par})! ⭐` : n === par ? ', exactly the goal! ⭐' : ` (goal: ${par}).`) +
      (rec ? ' New record for this class!' : ''),
    ai: 'This translation was generated with artificial intelligence (AI).',
    helpHtml: `
    <h2>How to play</h2>
    <p>You are the teacher of a fifth-grade class. Some children are <b>chatterboxes</b>: their desks have the
      <b>same colour</b> and the same symbol.</p>
    <ul>
      <li>Two children of the same colour chat if they are <b>in the same row</b> and there is <b>no other desk between them</b>. An empty space is not enough!</li>
      <li>If they are in different rows, they don't chat.</li>
      <li>An obstacle between them keeps them apart: a pillar, cupboard, bin, plant or the support teacher's chair (only one per class, turned sideways).</li>
      <li>Children with wood-coloured desks are quiet: they can sit next to anyone.</li>
      <li><b>Drag</b> a desk, with the mouse or your finger, to a free spot. Desks don't fly: they <b>slide across the floor</b>
        and stop against other desks, chairs, obstacles and the teacher's desk.</li>
      <li>A desk with its chair doesn't fit between two rows: to change row you need the free spot right in front or behind.
        In front of the first row, to the left of the teacher's desk, there is room to move sideways.</li>
      <li>In the <b>horseshoe</b>, the desks on the sides face the centre: a desk that reaches a side turns by itself.
        Neighbours along the U chat, even around the corner; children facing each other across the U don't.
        In the double horseshoe, from the big U you can only pass through the free spot of the small U right in front,
        or through the back corners.</li>
      <li>When you pick up a desk, the green spots show where it can go.</li>
      <li>Nobody can sit in the striped spots: the whiteboard can't be seen from there.</li>
    </ul>
    <p>Separate all the chatterboxes in <b>as few moves as possible</b>. The <b>goal</b> is the number of moves of a solution we know: can you do better?</p>
    <p class="note">On a phone the game works best installed as an app: in the browser menu choose “Install app”
      or “Add to Home screen”. It opens full screen, without the browser bars.</p>
    <p class="note">The class, the layout and the children's names are all made up: no reference to real people, schools or places.</p>`,
    names: ['Amelia', 'Oliver', 'Ava', 'Isla', 'Ella', 'Grace', 'Chloe', 'Charlie', 'Emily', 'Jack', 'Daniel', 'Dylan',
      'Ellie', 'Emma', 'Ethan', 'Edward', 'Freddie', 'Finn', 'Felix', 'George', 'Hannah', 'Holly', 'Harper', 'Ivy',
      'Isabel', 'Iris', 'Leo', 'Lucas', 'Luke', 'Lily', 'Max', 'Mia', 'Matilda', 'Mason', 'Noah', 'Nathan', 'Nora',
      'Poppy', 'Ruby', 'Riley', 'Sam', 'Sarah', 'Sophie', 'Thomas', 'Victoria', 'Zoe'],
  },

  fr: {
    title: 'Banchi 2 – Sépare les bavards',
    description: 'Jeu : déplace les bureaux de la classe et sépare les enfants qui bavardent.',
    subtitle: 'Déplace les bureaux et sépare les enfants qui bavardent !',
    language: 'Langue', controls: 'Commandes', level: 'Niveau', moves: 'Coups', goal: 'Objectif', talks: 'Bavardages', record: 'Record',
    undo: 'Annuler', undoTitle: 'Annuler le dernier coup',
    reset: 'Recommencer', resetTitle: 'Remettre les bureaux comme au début',
    newClass: 'Nouvelle classe', newClassTitle: 'Générer une nouvelle classe',
    help: 'Aide', helpTitle: 'Comment jouer',
    fullscreen: 'Plein écran', exitFullscreen: 'Quitter le plein écran',
    reduce: 'Réduire', reduceTitle: 'Réduire la barre', expandTitle: 'Afficher la barre complète',
    roomLabel: "Plan de la classe vu d'en haut",
    gotIt: "J'ai compris", winTitle: 'Classe en ordre ! 🎉',
    again: 'Nouvelle classe, même niveau', next: 'Niveau suivant →',
    lim: 'TBI', cattedra: 'Bureau', door: 'Porte', windows: 'Fenêtres', corridor: 'Couloir',
    blind: "D'ici, on ne voit pas le tableau", bla: 'bla bla',
    calmTag: 'calme', chattyTag: 'bavard',
    obstacles: { pilastro: 'Pilier', armadio: 'Armoire', cestino: 'Poubelle', pianta: 'Plante', sostegno: "Chaise de l'enseignant de soutien" },
    sostegnoShort: 'Soutien',
    groups: ['rouges', 'bleus', 'verts', 'orange', 'violets'], calm: 'calmes',
    count: (n, what) => `${n} ${what}`,
    levels: ['Premier jour', 'Assemblée de classe', 'Retour en rangs', 'Lundi matin', 'Après la récréation',
      'Jour de pluie', 'Avant les vacances', 'Le lendemain de la sortie scolaire', 'Carnaval', 'Champions du monde'],
    win: (n, par, rec) =>
      `Tu as séparé tous les bavards en ${n} ${n <= 1 ? 'coup' : 'coups'}` +
      (n < par ? `, mieux que l'objectif (${par}) ! ⭐` : n === par ? ", pile l'objectif ! ⭐" : ` (objectif : ${par}).`) +
      (rec ? ' Nouveau record pour cette classe !' : ''),
    ai: 'Cette traduction a été générée par intelligence artificielle (IA).',
    helpHtml: `
    <h2>Comment jouer</h2>
    <p>Tu es l'enseignante d'une classe de CM2. Certains enfants sont des <b>bavards</b> : leur bureau a la
      <b>même couleur</b> et le même symbole.</p>
    <ul>
      <li>Deux enfants de la même couleur bavardent s'ils sont <b>dans la même rangée</b> et qu'il n'y a <b>aucun autre bureau entre eux</b>. Une place vide ne suffit pas !</li>
      <li>S'ils sont dans des rangées différentes, ils ne bavardent pas.</li>
      <li>Un obstacle entre eux les sépare : pilier, armoire, poubelle, plante ou la chaise de l'enseignant de soutien (une seule par classe, tournée de côté).</li>
      <li>Les enfants au bureau couleur bois sont calmes : ils peuvent s'asseoir à côté de n'importe qui.</li>
      <li><b>Fais glisser</b> un bureau, avec la souris ou le doigt, vers une place libre. Les bureaux ne volent pas : ils <b>glissent sur le sol</b>
        et s'arrêtent contre les autres bureaux, les chaises, les obstacles et le bureau de l'enseignante.</li>
      <li>Un bureau avec sa chaise ne passe pas entre deux rangées : pour changer de rangée, il faut que la place juste devant ou derrière soit libre.
        Devant la première rangée, à gauche du bureau de l'enseignante, il y a de la place pour se déplacer sur le côté.</li>
      <li>Dans le <b>fer à cheval</b>, les bureaux des côtés sont tournés vers le centre : un bureau qui arrive sur un côté se tourne tout seul.
        Les voisins le long du U bavardent, même dans l'angle ; ceux qui sont face à face, de l'autre côté du U, non.
        Dans le double fer à cheval, depuis le grand U on ne passe que par la place libre du petit U juste devant,
        ou par les coins du fond.</li>
      <li>Quand tu prends un bureau, les places vertes montrent où il peut aller.</li>
      <li>Personne ne peut s'asseoir sur les places hachurées : de là, on ne voit pas le tableau.</li>
    </ul>
    <p>Sépare tous les bavards en <b>le moins de coups possible</b>. L'<b>objectif</b> est le nombre de coups d'une solution que nous connaissons : peux-tu faire mieux ?</p>
    <p class="note">Sur téléphone, le jeu est plus agréable installé comme application : dans le menu du navigateur, choisis
      « Installer l'application » ou « Ajouter à l'écran d'accueil ». Il s'ouvre en plein écran, sans les barres du navigateur.</p>
    <p class="note">La classe, la disposition et les prénoms des enfants sont inventés : aucune référence à des personnes, écoles ou lieux réels.</p>`,
    names: ['Alice', 'Adam', 'Anna', 'Ambre', 'Chloé', 'Camille', 'Clara', 'Charles', 'Inès', 'Louis', 'Hugo', 'Gabriel',
      'Léa', 'Emma', 'Arthur', 'Jules', 'Manon', 'Lucas', 'Nathan', 'Raphaël', 'Jade', 'Louise', 'Lina', 'Léna',
      'Juliette', 'Rose', 'Léo', 'Paul', 'Tom', 'Zoé', 'Mathis', 'Margaux', 'Mila', 'Maël', 'Noé', 'Nina', 'Oscar',
      'Romane', 'Sacha', 'Sarah', 'Théo', 'Timéo', 'Victor', 'Valentin', 'Eva', 'Lou'],
  },

  es: {
    title: 'Banchi 2 – Separa a los charlatanes',
    description: 'Juego: mueve los pupitres de la clase y separa a los niños que charlan.',
    subtitle: '¡Mueve los pupitres y separa a los niños que charlan!',
    language: 'Idioma', controls: 'Controles', level: 'Nivel', moves: 'Movimientos', goal: 'Objetivo', talks: 'Charlas', record: 'Récord',
    undo: 'Deshacer', undoTitle: 'Deshacer el último movimiento',
    reset: 'Reiniciar', resetTitle: 'Volver a colocar los pupitres como al principio',
    newClass: 'Nueva clase', newClassTitle: 'Generar una clase nueva',
    help: 'Ayuda', helpTitle: 'Cómo se juega',
    fullscreen: 'Pantalla completa', exitFullscreen: 'Salir de pantalla completa',
    reduce: 'Reducir', reduceTitle: 'Reducir la barra', expandTitle: 'Mostrar la barra completa',
    roomLabel: 'Plano del aula visto desde arriba',
    gotIt: 'Entendido', winTitle: '¡Clase en orden! 🎉',
    again: 'Nueva clase, mismo nivel', next: 'Siguiente nivel →',
    lim: 'Pizarra digital', cattedra: 'Mesa de la maestra', door: 'Puerta', windows: 'Ventanas', corridor: 'Pasillo',
    blind: 'Desde aquí no se ve la pizarra', bla: 'bla bla',
    calmTag: 'tranquilo', chattyTag: 'charlatán',
    obstacles: { pilastro: 'Columna', armadio: 'Armario', cestino: 'Papelera', pianta: 'Planta', sostegno: 'Silla del profesor de apoyo' },
    sostegnoShort: 'Apoyo',
    groups: ['rojos', 'azules', 'verdes', 'naranjas', 'morados'], calm: 'tranquilos',
    count: (n, what) => `${n} ${what}`,
    levels: ['Primer día', 'Asamblea de clase', 'De nuevo en filas', 'Lunes por la mañana', 'Después del recreo',
      'Día de lluvia', 'Antes de las vacaciones', 'El día después de la excursión', 'Carnaval', 'Campeones del mundo'],
    win: (n, par, rec) =>
      `Has separado a todos los charlatanes en ${n} ${n === 1 ? 'movimiento' : 'movimientos'}` +
      (n < par ? `, ¡mejor que el objetivo (${par})! ⭐` : n === par ? ', ¡justo el objetivo! ⭐' : ` (objetivo: ${par}).`) +
      (rec ? ' ¡Nuevo récord para esta clase!' : ''),
    ai: 'Esta traducción se ha generado con inteligencia artificial (IA).',
    helpHtml: `
    <h2>Cómo se juega</h2>
    <p>Eres la maestra de una clase de quinto de primaria. Algunos niños son <b>charlatanes</b>: su pupitre tiene el
      <b>mismo color</b> y el mismo símbolo.</p>
    <ul>
      <li>Dos niños del mismo color charlan si están <b>en la misma fila</b> y entre ellos <b>no hay otro pupitre</b>. ¡Un hueco vacío no basta!</li>
      <li>Si están en filas distintas, no charlan.</li>
      <li>Un obstáculo entre ellos los separa: columna, armario, papelera, planta o la silla del profesor de apoyo (solo una por clase, girada de lado).</li>
      <li>Los niños con el pupitre color madera son tranquilos: pueden sentarse al lado de cualquiera.</li>
      <li><b>Arrastra</b> un pupitre, con el ratón o con el dedo, a un hueco libre. Los pupitres no vuelan: <b>se deslizan por el suelo</b>
        y se detienen contra otros pupitres, las sillas, los obstáculos y la mesa de la maestra.</li>
      <li>Un pupitre con su silla no cabe entre dos filas: para cambiar de fila hace falta el hueco libre justo delante o detrás.
        Delante de la primera fila, a la izquierda de la mesa de la maestra, hay sitio para moverse de lado.</li>
      <li>En la <b>herradura</b>, los pupitres de los lados miran hacia el centro: un pupitre que llega a un lado se gira solo.
        Charlan los vecinos a lo largo de la U, también en la esquina; los que están sentados enfrente, al otro lado de la U, no.
        En la doble herradura, desde la U grande solo se pasa por el hueco libre de la U pequeña que hay delante,
        o por las esquinas del fondo.</li>
      <li>Cuando coges un pupitre, los huecos verdes indican adónde puede llegar.</li>
      <li>En los huecos rayados no se puede sentar nadie: desde ahí no se ve la pizarra.</li>
    </ul>
    <p>Separa a todos los charlatanes con <b>el menor número de movimientos</b>. El <b>objetivo</b> es el número de movimientos de una solución que conocemos: ¿puedes hacerlo mejor?</p>
    <p class="note">En el móvil se juega mejor instalando el juego como aplicación: en el menú del navegador elige
      «Instalar aplicación» o «Añadir a pantalla de inicio». Se abre a pantalla completa, sin las barras del navegador.</p>
    <p class="note">La clase, la distribución y los nombres de los niños son inventados: ninguna referencia a personas, escuelas o lugares reales.</p>`,
    names: ['Lucía', 'Hugo', 'Sofía', 'Martina', 'Mateo', 'Martín', 'Valeria', 'Leo', 'Daniela', 'Pablo', 'Alejandro', 'Diego',
      'Elena', 'Paula', 'Álvaro', 'Mario', 'Julia', 'Lucas', 'Manuel', 'Adrián', 'Sara', 'Carla', 'Noa', 'Vera',
      'Marco', 'Laura', 'Javier', 'Nicolás', 'Carmen', 'Alba', 'Irene', 'Jimena', 'Claudia', 'Inés', 'David', 'Bruno',
      'Gonzalo', 'Rocío', 'Olivia', 'Marta', 'Iker', 'Aitana', 'Rubén', 'Lola', 'Andrés', 'Candela'],
  },

  pt: {
    title: 'Banchi 2 – Separe os tagarelas',
    description: 'Jogo: mova as carteiras da sala e separe as crianças que conversam.',
    subtitle: 'Mova as carteiras e separe as crianças que conversam!',
    language: 'Idioma', controls: 'Controles', level: 'Nível', moves: 'Jogadas', goal: 'Objetivo', talks: 'Conversas', record: 'Recorde',
    undo: 'Desfazer', undoTitle: 'Desfazer a última jogada',
    reset: 'Recomeçar', resetTitle: 'Colocar as carteiras como no início',
    newClass: 'Nova turma', newClassTitle: 'Gerar uma nova turma',
    help: 'Ajuda', helpTitle: 'Como jogar',
    fullscreen: 'Tela cheia', exitFullscreen: 'Sair da tela cheia',
    reduce: 'Reduzir', reduceTitle: 'Reduzir a barra', expandTitle: 'Mostrar a barra completa',
    roomLabel: 'Planta da sala de aula vista de cima',
    gotIt: 'Entendi', winTitle: 'Turma organizada! 🎉',
    again: 'Nova turma, mesmo nível', next: 'Próximo nível →',
    lim: 'Lousa digital', cattedra: 'Mesa da professora', door: 'Porta', windows: 'Janelas', corridor: 'Corredor',
    blind: 'Daqui não se vê a lousa', bla: 'blá blá',
    calmTag: 'tranquilo', chattyTag: 'tagarela',
    obstacles: { pilastro: 'Pilar', armadio: 'Armário', cestino: 'Lixeira', pianta: 'Planta', sostegno: 'Cadeira do professor de apoio' },
    sostegnoShort: 'Apoio',
    groups: ['vermelhos', 'azuis', 'verdes', 'laranja', 'roxos'], calm: 'tranquilos',
    count: (n, what) => `${n} ${what}`,
    levels: ['Primeiro dia', 'Assembleia da turma', 'De volta às fileiras', 'Segunda de manhã', 'Depois do recreio',
      'Dia de chuva', 'Antes das férias', 'O dia depois do passeio', 'Carnaval', 'Campeões do mundo'],
    win: (n, par, rec) =>
      `Você separou todos os tagarelas em ${n} ${n === 1 ? 'jogada' : 'jogadas'}` +
      (n < par ? `, melhor que o objetivo (${par})! ⭐` : n === par ? ', exatamente o objetivo! ⭐' : ` (objetivo: ${par}).`) +
      (rec ? ' Novo recorde para esta turma!' : ''),
    ai: 'Esta tradução foi gerada com inteligência artificial (IA).',
    helpHtml: `
    <h2>Como jogar</h2>
    <p>Você é a professora de uma turma do 5º ano. Algumas crianças são <b>tagarelas</b>: a carteira delas tem a
      <b>mesma cor</b> e o mesmo símbolo.</p>
    <ul>
      <li>Duas crianças da mesma cor conversam se estiverem <b>na mesma fileira</b> e <b>não houver outra carteira entre elas</b>. Um lugar vazio não basta!</li>
      <li>Se estiverem em fileiras diferentes, não conversam.</li>
      <li>Um obstáculo entre elas as separa: pilar, armário, lixeira, planta ou a cadeira do professor de apoio (só uma por turma, virada de lado).</li>
      <li>As crianças com a carteira cor de madeira são tranquilas: podem sentar ao lado de qualquer um.</li>
      <li><b>Arraste</b> uma carteira, com o mouse ou com o dedo, para um lugar livre. As carteiras não voam: <b>deslizam pelo chão</b>
        e param contra as outras carteiras, as cadeiras, os obstáculos e a mesa da professora.</li>
      <li>Uma carteira com a cadeira não passa entre duas fileiras: para mudar de fileira é preciso o lugar livre logo à frente ou atrás.
        Na frente da primeira fileira, à esquerda da mesa da professora, há espaço para se mover para o lado.</li>
      <li>Na <b>ferradura</b>, as carteiras das laterais ficam viradas para o centro: uma carteira que chega a uma lateral vira sozinha.
        Os vizinhos ao longo do U conversam, até no canto; quem está sentado de frente, do outro lado do U, não.
        Na ferradura dupla, do U grande só se passa pelo lugar livre do U pequeno que está na frente,
        ou pelos cantos do fundo.</li>
      <li>Quando você pega uma carteira, os lugares verdes mostram aonde ela pode chegar.</li>
      <li>Ninguém pode sentar nos lugares listrados: dali não se vê a lousa.</li>
    </ul>
    <p>Separe todos os tagarelas com <b>o menor número de jogadas</b>. O <b>objetivo</b> é o número de jogadas de uma solução que conhecemos: você consegue fazer melhor?</p>
    <p class="note">No celular, o jogo fica melhor instalado como aplicativo: no menu do navegador, escolha
      “Instalar aplicativo” ou “Adicionar à tela inicial”. Ele abre em tela cheia, sem as barras do navegador.</p>
    <p class="note">A turma, a disposição e os nomes das crianças são todos inventados: nenhuma referência a pessoas, escolas ou lugares reais.</p>`,
    names: ['Maria', 'João', 'Ana', 'Beatriz', 'Leonor', 'Matilde', 'Inês', 'Carolina', 'Francisco', 'Santiago', 'Afonso', 'Tomás',
      'Duarte', 'Gabriel', 'Rodrigo', 'Martim', 'Lara', 'Mariana', 'Sofia', 'Clara', 'Alice', 'Laura', 'Pedro', 'Miguel',
      'Rafael', 'Gustavo', 'Lucas', 'Davi', 'Helena', 'Valentina', 'Isabela', 'Manuela', 'Lívia', 'Heitor', 'Bernardo',
      'Arthur', 'Théo', 'Samuel', 'Benjamim', 'Lorena', 'Luísa', 'Cecília', 'Eduarda', 'Vitória', 'Enzo', 'Bruno'],
  },

  zh: {
    title: 'Banchi 2 – 把话痨分开',
    description: '游戏：移动教室里的课桌，把爱聊天的孩子分开。',
    subtitle: '移动课桌，把爱聊天的孩子分开！',
    language: '语言', controls: '控制', level: '关卡', moves: '步数', goal: '目标', talks: '聊天', record: '最佳',
    undo: '撤销', undoTitle: '撤销上一步',
    reset: '重来', resetTitle: '把课桌放回最初的位置',
    newClass: '新班级', newClassTitle: '生成一个新班级',
    help: '帮助', helpTitle: '玩法说明',
    fullscreen: '全屏', exitFullscreen: '退出全屏',
    reduce: '收起', reduceTitle: '收起工具栏', expandTitle: '显示完整工具栏',
    roomLabel: '从上往下看的教室平面图',
    gotIt: '知道了', winTitle: '班级整顿好了！🎉',
    again: '新班级，同一关', next: '下一关 →',
    lim: '电子白板', cattedra: '讲台', door: '门', windows: '窗户', corridor: '走廊',
    blind: '从这里看不到白板', bla: '叽叽喳喳',
    calmTag: '安静', chattyTag: '话痨',
    obstacles: { pilastro: '柱子', armadio: '柜子', cestino: '垃圾桶', pianta: '盆栽', sostegno: '助教老师的椅子' },
    sostegnoShort: '助教',
    groups: ['红色', '蓝色', '绿色', '橙色', '紫色'], calm: '安静',
    count: (n, what) => `${what} ${n} 人`,
    levels: ['开学第一天', '班会', '回到一排排', '星期一早上', '课间休息之后',
      '下雨天', '放假前', '春游后的第二天', '狂欢节', '世界冠军'],
    win: (n, par, rec) =>
      `你用 ${n} 步把所有话痨分开了` +
      (n < par ? `，比目标（${par}）还少！⭐` : n === par ? '，正好达到目标！⭐' : `（目标：${par}）。`) +
      (rec ? ' 这个班级的新纪录！' : ''),
    ai: '本翻译由人工智能（AI）生成。',
    helpHtml: `
    <h2>玩法说明</h2>
    <p>你是一个五年级班的老师。有些孩子是<b>话痨</b>：他们的课桌是<b>同一种颜色</b>，带有相同的符号。</p>
    <ul>
      <li>两个同色的孩子如果坐在<b>同一排</b>，并且中间<b>没有别的课桌</b>，就会聊天。只空一个位置是不够的！</li>
      <li>如果他们坐在不同的排，就不会聊天。</li>
      <li>他们之间的障碍物能把他们隔开：柱子、柜子、垃圾桶、盆栽，或者助教老师的椅子（每个班只有一把，侧着放）。</li>
      <li>木色课桌的孩子很安静：可以坐在任何人旁边。</li>
      <li>用鼠标或手指把课桌<b>拖</b>到空位上。课桌不会飞：它们<b>在地板上滑动</b>，碰到别的课桌、椅子、障碍物和讲台就会停下。</li>
      <li>带着椅子的课桌无法从两排之间穿过：要换排，必须正前方或正后方的位置是空的。第一排前面、讲台左边有空间，可以横向移动。</li>
      <li>在<b>马蹄形</b>布局中，两侧的课桌朝向中间：课桌移到侧边时会自动转向。沿着 U 形相邻的孩子会聊天，拐角处也会；
        隔着 U 形面对面坐的孩子不会。在双马蹄形布局中，从大 U 只能经过正前方小 U 的空位，或者从后面的角落通过。</li>
      <li>拿起一张课桌时，绿色的位置表示它能到达的地方。</li>
      <li>有斜线的位置不能坐人：从那里看不到白板。</li>
    </ul>
    <p>用<b>尽可能少的步数</b>把所有话痨分开。<b>目标</b>是我们已知的一种解法所用的步数：你能做得更好吗？</p>
    <p class="note">在手机上，最好把游戏安装成应用：在浏览器菜单中选择“安装应用”或“添加到主屏幕”。它会全屏打开，没有浏览器的工具栏。</p>
    <p class="note">班级、座位安排和孩子们的名字都是虚构的，与真实的人物、学校或地点无关。</p>`,
    names: ['子涵', '浩然', '欣怡', '梓轩', '雨桐', '宇航', '思琪', '俊杰', '可馨', '博文', '诗涵', '子轩',
      '一诺', '明轩', '梦瑶', '天佑', '雅琪', '皓轩', '佳怡', '宇轩', '语桐', '嘉懿', '若曦', '晨曦',
      '沐阳', '安琪', '子墨', '梓萱', '浩宇', '欣妍', '俊熙', '雨萱', '宸宇', '思远', '乐瑶', '子豪',
      '艺涵', '铭轩', '心怡', '嘉豪', '紫萱', '文博', '依依', '泽宇', '梓涵', '晓彤'],
  },

  ar: {
    title: 'Banchi 2 – افصل الثرثارين',
    description: 'لعبة: حرّك مقاعد الصف وافصل الأطفال الذين يتحدثون.',
    subtitle: 'حرّك المقاعد وافصل الأطفال الذين يتحدثون!',
    language: 'اللغة', controls: 'عناصر التحكم', level: 'المستوى', moves: 'الحركات', goal: 'الهدف', talks: 'الثرثرة', record: 'الرقم القياسي',
    undo: 'تراجع', undoTitle: 'التراجع عن آخر حركة',
    reset: 'إعادة', resetTitle: 'إعادة المقاعد كما كانت في البداية',
    newClass: 'صف جديد', newClassTitle: 'إنشاء صف جديد',
    help: 'مساعدة', helpTitle: 'طريقة اللعب',
    fullscreen: 'ملء الشاشة', exitFullscreen: 'الخروج من ملء الشاشة',
    reduce: 'تصغير', reduceTitle: 'تصغير الشريط', expandTitle: 'إظهار الشريط كاملاً',
    roomLabel: 'مخطط الصف من الأعلى',
    gotIt: 'فهمت', winTitle: 'تم ترتيب الصف! 🎉',
    again: 'صف جديد، المستوى نفسه', next: 'المستوى التالي ←',
    lim: 'السبورة الذكية', cattedra: 'مكتب المعلّمة', door: 'الباب', windows: 'النوافذ', corridor: 'الممر',
    blind: 'لا تُرى السبورة من هنا', bla: 'بلا بلا',
    calmTag: 'هادئ', chattyTag: 'ثرثار',
    obstacles: { pilastro: 'عمود', armadio: 'خزانة', cestino: 'سلة المهملات', pianta: 'نبتة', sostegno: 'كرسي معلّم الدعم' },
    sostegnoShort: 'الدعم',
    groups: ['الأحمر', 'الأزرق', 'الأخضر', 'البرتقالي', 'البنفسجي'], calm: 'هادئون',
    count: (n, what) => `${what}: ${n}`,
    levels: ['اليوم الأول', 'اجتماع الصف', 'العودة إلى الصفوف', 'صباح الإثنين', 'بعد الاستراحة',
      'يوم ممطر', 'قبل العطلة', 'اليوم التالي للرحلة المدرسية', 'الكرنفال', 'أبطال العالم'],
    win: (n, par, rec) =>
      `أحسنت! فصلت جميع الثرثارين. عدد الحركات: ${n}` +
      (n < par ? ` — أفضل من الهدف (${par})! ⭐` : n === par ? ' — تمامًا مثل الهدف! ⭐' : ` (الهدف: ${par}).`) +
      (rec ? ' رقم قياسي جديد لهذا الصف!' : ''),
    ai: 'تم إنشاء هذه الترجمة بواسطة الذكاء الاصطناعي.',
    helpHtml: `
    <h2>طريقة اللعب</h2>
    <p>تلعب دور معلّمة صفّ خامس ابتدائي. بعض الأطفال <b>ثرثارون</b>: مقاعدهم <b>باللون نفسه</b> وعليها الرمز نفسه.</p>
    <ul>
      <li>يتحدث طفلان من اللون نفسه إذا كانا <b>في الصف نفسه</b> ولم يكن بينهما <b>مقعد آخر</b>. المكان الفارغ لا يكفي!</li>
      <li>إذا كانا في صفّين مختلفين فلا يتحدثان.</li>
      <li>العائق بينهما يفصلهما: عمود أو خزانة أو سلة مهملات أو نبتة أو كرسي معلّم الدعم (كرسي واحد فقط في كل صف، موضوع بشكل جانبي).</li>
      <li>الأطفال ذوو المقاعد بلون الخشب هادئون: يمكنهم الجلوس بجانب أي أحد.</li>
      <li><b>اسحب</b> مقعدًا بالفأرة أو بإصبعك إلى مكان فارغ. المقاعد لا تطير: إنها <b>تنزلق على الأرض</b>
        وتتوقف عند المقاعد الأخرى والكراسي والعوائق ومكتب المعلّمة.</li>
      <li>لا يمر المقعد مع كرسيه بين صفّين: لتغيير الصف يجب أن يكون المكان الذي أمامه أو خلفه مباشرةً فارغًا.
        أمام الصف الأول، على يسار مكتب المعلّمة، توجد مساحة للتحرك جانبيًا.</li>
      <li>في ترتيب <b>حدوة الحصان</b> تتجه المقاعد الجانبية نحو الوسط: المقعد الذي يصل إلى أحد الجانبين يستدير وحده.
        يتحدث الجيران على طول شكل U، حتى عند الزاوية؛ أما الجالسون متقابلين على جانبي U فلا.
        في حدوة الحصان المزدوجة، لا يمكن المرور من U الكبيرة إلا عبر المكان الفارغ في U الصغيرة الذي أمامها، أو عبر الزوايا الخلفية.</li>
      <li>عندما تلتقط مقعدًا، تُظهر الأماكن الخضراء إلى أين يمكن أن يصل.</li>
      <li>لا يمكن لأحد الجلوس في الأماكن المخططة: من هناك لا تُرى السبورة.</li>
    </ul>
    <p>افصل جميع الثرثارين <b>بأقل عدد ممكن من الحركات</b>. <b>الهدف</b> هو عدد حركات حلّ نعرفه: هل يمكنك أن تفعل أفضل؟</p>
    <p class="note">على الهاتف، من الأفضل تثبيت اللعبة كتطبيق: من قائمة المتصفح اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».
      تُفتح بملء الشاشة، بدون أشرطة المتصفح.</p>
    <p class="note">الصف والترتيب وأسماء الأطفال كلها من نسج الخيال: لا علاقة لها بأشخاص أو مدارس أو أماكن حقيقية.</p>`,
    names: ['أحمد', 'محمد', 'مريم', 'فاطمة', 'يوسف', 'عمر', 'ليلى', 'سارة', 'علي', 'خالد', 'نور', 'هدى',
      'ريم', 'سلمى', 'زينب', 'حسن', 'كريم', 'ياسمين', 'رنا', 'آدم', 'إياد', 'سامي', 'لينا', 'دانة',
      'جود', 'تالا', 'رامي', 'طارق', 'هالة', 'نادية', 'مازن', 'باسل', 'فرح', 'ملك', 'رهف', 'عائشة',
      'إبراهيم', 'زياد', 'سيف', 'حمزة', 'ميار', 'شهد', 'غنى', 'لمى', 'جنى', 'بشير'],
  },
};

function savedLang() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(SAVED_KEY) : null;
  } catch {
    return null;
  }
}

// Ordine: lingua nell'indirizzo (?lang=xx), poi quella scelta col selettore, poi le preferenze del browser.
export function detectLang(
  search = typeof location !== 'undefined' ? location.search : '',
  prefs = typeof navigator !== 'undefined' ? navigator.languages || [navigator.language] : [],
  saved = savedLang(),
) {
  const forced = new URLSearchParams(search).get('lang');
  if (forced && LANGS.includes(forced)) return forced;
  if (saved && LANGS.includes(saved)) return saved;
  for (const l of prefs) {
    const base = String(l || '').toLowerCase().split('-')[0];
    if (LANGS.includes(base)) return base;
  }
  return FALLBACK;
}

export const lang = detectLang();

// Cambia lingua: la scelta resta salvata e la pagina si ricarica (stesso livello, stessa classe).
export function switchLang(code) {
  try {
    localStorage.setItem(SAVED_KEY, code);
  } catch {
    // senza localStorage vale solo l'indirizzo
  }
  const url = new URL(location.href);
  url.searchParams.set('lang', code);
  location.replace(url);
}
export const tr = T[lang];
export const STRINGS = T; // per i test

// Nome del bambino nella lingua scelta (i nomi sono inventati; core.js usa quelli italiani).
export function kidName(name, NAMES) {
  if (!tr.names) return name;
  const i = NAMES.indexOf(name);
  return i >= 0 ? tr.names[i] : name;
}

// Testi fissi della pagina: elementi con data-i18n (testo), data-i18n-title, data-i18n-aria.
export function applyStatic(doc = document) {
  const root = doc.documentElement;
  root.lang = lang;
  root.dir = RTL.includes(lang) ? 'rtl' : 'ltr';
  doc.title = tr.title;
  doc.querySelector('meta[name=description]')?.setAttribute('content', tr.description);
  for (const e of doc.querySelectorAll('[data-i18n]')) e.textContent = tr[e.dataset.i18n];
  for (const e of doc.querySelectorAll('[data-i18n-title]')) e.title = tr[e.dataset.i18nTitle];
  for (const e of doc.querySelectorAll('[data-i18n-aria]')) e.setAttribute('aria-label', tr[e.dataset.i18nAria]);
  if (tr.helpHtml) {
    // la nota sulla traduzione con l'IA va all'inizio delle istruzioni
    doc.getElementById('help-body').innerHTML = tr.helpHtml.replace('</h2>', `</h2><p class="note ai-note">${tr.ai}</p>`);
  }
}
