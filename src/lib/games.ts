import type { Ambiance } from './types';
import type { Lang } from './i18n';

type Keyed = Record<string, Partial<Record<Ambiance, string[]>>>;

// Content per game, per ambiance. Strings are French-source keys resolved at display
// time by t() in the game engine, so we keep them literal here.
export const QUESTION_BANK: Record<string, Record<Ambiance, string[]>> = {
  'action-ou-verite': {
    friends: [
      'Quel est ton talent le plus inutile ?',
      'Imite un joueur du salon jusqu\u2019à ce que quelqu\u2019un devine.',
      'Raconte ton pire rendez-vous galant.',
      'Chante le refrain de ta chanson préférée.',
      'Quelle est la chose la plus honteuse dans ta chambre ?',
      'Fais 10 pompes maintenant.',
      'Quelle est ta plus grande peur bizarre ?',
      'Danse pendant 20 secondes sans musique.',
    ],
    spicy: [
      'Quelle est ta fantasme le plus fou ?',
      'Raconte ton baiser le plus mémorable.',
      'Où est l\u2019endroit le plus insolite où tu as été intime ?',
      'Envoie (en vocal) un compliment très osé à un joueur au hasard.',
      'Quelle est la dernière chose qui t\u2019a fait rougir ?',
      'Décris ta soirée idéale à deux sans censure.',
    ],
    couple: [
      'Raconte comment vous vous êtes rencontrés.',
      'Quel est ton souvenir le plus intense avec ton/sa partenaire ?',
      'Chante une déclaration d\u2019amour à l\u2019autre en vocale.',
      'Quelle est la chose la plus romantique qu\u2019on t\u2019ait jamais faite ?',
      'Dites tous les deux ce que vous préférez physiquement chez l\u2019autre.',
    ],
  },
  tribunal: {
    friends: [
      'Accusé d\u2019avoir trahi ses amis pour dormir — que réponds-tu ?',
      'Accusé d\u2019avoir mangé le dernier morceau de pizza — plaide coupable ?',
      'Accusé d\u2019avoir raté toutes ses notifications — quoi de neuf ?',
    ],
    spicy: [
      'Accusé d\u2019avoir flirté avec tout le monde ici — que réponds-tu ?',
      'Accusé d\u2019être le plus charismatique du salon — avoue.',
      'Accusé d\u2019avoir fait des yeux doux à un autre joueur — verdict ?',
    ],
    couple: [
      'Accusé d\u2019avoir oublié une date importante — ta défense ?',
      'Accusé de ronfler la nuit — coupable ou innocent ?',
    ],
  },
  confession: {
    friends: [
      'Confesse quelque chose que personne ici ne sait sur toi.',
      'Confesse ton mensonge le plus gros de cette année.',
      'Confesse une habitude secrète.',
    ],
    spicy: [
      'Confesse un crush secret que tu as eu.',
      'Confesse ta plus grande tentative de séduction ratée.',
      'Confesse quelque chose que tu n\u2019oserais jamais dire en public.',
    ],
    couple: [
      'Confesse un secret que tu n\u2019as jamais osé dire à l\u2019autre.',
      'Confesse quelque chose qui t\u2019embarrasse dans la relation.',
    ],
  },
  dilemme: {
    friends: [
      'Soirée mémorable avec des inconnus ou soirée tranquille avec tes meilleurs amis ?',
      'Perdre ton téléphone ou tes clés pendant un mois ?',
      'Toujours dire la vérité ou toujours mentir avec style ?',
    ],
    spicy: [
      'Recevoir un compliment en public ou un message très osé en privé ?',
      'Un rendez-vous d\u2019aventure ou un dîner parfait ?',
    ],
    couple: [
      'Voyager sans rien planifier ou tout planifier au détail près ?',
      'Revivre votre première rencontre ou voir votre avenir ensemble ?',
    ],
  },
  mission: {
    friends: [
      'Fais un compliment à chaque joueur avant ton prochain tour.',
      'Imite l\u2019accent d\u2019un autre joueur jusqu\u2019à la fin du tour.',
      'Prononce le mot « franchement » dans chacune de tes phrases pendant 2 tours.',
    ],
    spicy: [
      'Fais un compliment très flatteur à un joueur sans être découvert pendant 2 tours.',
      'Raconte une histoire dramatique en exagérant tout.',
    ],
    couple: [
      'Fais un compliment sincère à l\u2019autre avant la fin de la partie.',
      'Dis à l\u2019autre ce qui t\u2019a fait craquer la première fois.',
    ],
  },
  susceptible: {
    friends: [
      'Qui est le plus susceptible de devenir célèbre ?',
      'Qui est le plus susceptible de dormir pendant la partie ?',
      'Qui est le plus susceptible de rire à un moment gênant ?',
    ],
    spicy: [
      'Qui est le plus susceptible d\u2019avoir le plus de rendez-vous ?',
      'Qui est le plus susceptible de flirter avec un inconnu ce soir ?',
      'Qui est le plus susceptible de faire le premier pas ?',
    ],
    couple: [
      'Qui est le plus susceptible de dire « je t\u2019aime » en premier demain ?',
      'Qui est le plus susceptible de planifier une surprise romantique ?',
    ],
  },
  classement: {
    friends: ['Classe les joueurs du plus drôle au plus sérieux.', 'Classe les joueurs du plus matinal au plus nocturne.'],
    spicy: ['Classe les joueurs du plus charismatique au plus timide.'],
    couple: ['Classe vos souvenirs ensemble du plus beau au plus drôle.'],
  },
  'defi-chrono': {
    friends: ['Récite l\u2019alphabet à l\u2019envers en 30 secondes.', 'Cite 10 capitales en 30 secondes.', 'Fais rire un joueur en 20 secondes.'],
    spicy: ['Fais un compliment de plus en plus osé en 3 phrases en 20 secondes.'],
    couple: ['Trouve 5 choses que vous avez en commun en 30 secondes.'],
  },
  'secret-ou-defi': {
    friends: ['Un secret : raconte une cachotterie d\u2019enfance. Un défi : parle avec une paille dans la bouche.'],
    spicy: ['Un secret : raconte ta plus grosse honte sentimentale. Un défi : chuchote quelque chose d\u2019osé dans le micro.'],
    couple: ['Un secret : dis quelque chose jamais dit. Un défi : déclare ta flamme en chantant.'],
  },
  'vote-majoritaire': {
    friends: ['Qui passerait le plus de temps sur son téléphone demain ? Votez !', 'Le plus grand dormeur du groupe ? Votez !'],
    spicy: ['Qui ferait le meilleur réseau de séduction ? Votez !'],
    couple: ['Qui a le plus changé depuis le début de la relation ? Votez !'],
  },
  'changement-role': {
    friends: ['Échange ton rôle avec un joueur : il répond à ta place.'],
    spicy: ['Échange ton rôle avec le joueur de ton choix pour ce tour.'],
    couple: ['Échange ton rôle avec l\u2019autre et réponds comme lui/elle.'],
  },
  'carte-noire': {
    friends: ['CARTE NOIRE : réponds honnêtement ou paie 1 $ pour passer.', 'CARTE NOIRE : révèle ton plus gros mensonge ou paie 1 $.'],
    spicy: ['CARTE NOIRE : réponds sans détour ou paie 1 $ pour passer.'],
    couple: ['CARTE NOIRE : réponds franchement ou paie 1 $.'],
  },
};

export const GAME_SLUGS = Object.keys(QUESTION_BANK);

export function pickQuestion(game: string, ambiance: Ambiance): string {
  const bank = QUESTION_BANK[game];
  if (!bank) return 'Pose ta propre question (Mode Libre) !';
  const list = bank[ambiance] || bank.friends;
  return list[Math.floor(Math.random() * list.length)];
}

const BANNED_WORDS = ['nazi', 'suicide', 'drogue dure', 'insulte-raciale'];

export function filterBannedWords(text: string): string {
  let out = text;
  for (const w of BANNED_WORDS) {
    out = out.replace(new RegExp(w, 'gi'), '*'.repeat(w.length));
  }
  return out;
}

// Trivial hash-based password storage for this simulated environment.
// (Real production would use a server-side bcrypt; this is simulated.)
export function hashPseudoPassword(pseudo: string, password: string): string {
  const combined = `bp::${pseudo.toLowerCase()}::${password}`;
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < combined.length; i++) {
    h1 = (h1 ^ combined.charCodeAt(i)) * 0x01000193 >>> 0;
    h2 = (h2 + combined.charCodeAt(i) * (i + 7)) >>> 0;
  }
  return `bp_${h1.toString(16).padStart(8, '0')}_${h2.toString(16).padStart(8, '0')}`;
}

export const GAME_LABELS: Record<string, Record<Lang, string>> = {
  'action-ou-verite': { fr: 'Action ou Vérité', en: 'Truth or Dare', es: 'Acción o Verdad', pt: 'Ação ou Verdade', zh: '真心话大冒险', hi: 'सच या दांव', ar: 'تحدي أو صدق', de: 'Wahrheit oder Pflicht', ru: 'Правда или Действие', it: 'Azione o Verità' },
  tribunal: { fr: 'Tribunal', en: 'Tribunal', es: 'Tribunal', pt: 'Tribunal', zh: '法庭', hi: 'अदालत', ar: 'المحكمة', de: 'Tribunal', ru: 'Трибунал', it: 'Tribunale' },
  confession: { fr: 'Confession anonyme', en: 'Anonymous Confession', es: 'Confesión anónima', pt: 'Confissão anónima', zh: '匿名忏悔', hi: 'गुमनाम कबूलनामा', ar: 'اعتراف مجهول', de: 'Anonymes Geständnis', ru: 'Анонимное признание', it: 'Confessione anonima' },
  dilemme: { fr: 'Dilemme impossible', en: 'Impossible Dilemma', es: 'Dilema imposible', pt: 'Dilema impossível', zh: '不可能的选择', hi: 'असंभव दुविधा', ar: 'معضلة مستحيلة', de: 'Unmögliches Dilemma', ru: 'Невозможная дилемма', it: 'Dilemma impossibile' },
  mission: { fr: 'Mission secrète', en: 'Secret Mission', es: 'Misión secreta', pt: 'Missão secreta', zh: '秘密任务', hi: 'गुप्त मिशन', ar: 'مهمة سرية', de: 'Geheime Mission', ru: 'Секретная миссия', it: 'Missione segreta' },
  susceptible: { fr: 'Qui est le plus susceptible de… ?', en: 'Who is most likely to…?', es: '¿Quién es más propenso a…?', pt: 'Quem é mais propenso a…?', zh: '谁最有可能…？', hi: 'कौन सबसे अधिक संभावना रखता है…?', ar: 'من الأكثر ترجيحاً أن…؟', de: 'Wer wird am ehesten…?', ru: 'Кто скорее всего…?', it: 'Chi è più propenso a…?' },
  classement: { fr: 'Classement des joueurs', en: 'Player Ranking', es: 'Clasificación', pt: 'Classificação', zh: '玩家排名', hi: 'खिलाड़ी रैंकिंग', ar: 'ترتيب اللاعبين', de: 'Spielerrangliste', ru: 'Рейтинг игроков', it: 'Classifica dei giocatori' },
  'defi-chrono': { fr: 'Défi chronométré', en: 'Timed Challenge', es: 'Desafío cronometrado', pt: 'Desafio cronometrado', zh: '限时挑战', hi: 'समयबद्ध चुनौती', ar: 'تحدي بوقت محدد', de: 'Zeit-Challenge', ru: 'Испытание на время', it: 'Sfida a tempo' },
  'secret-ou-defi': { fr: 'Secret ou Défi', en: 'Secret or Dare', es: 'Secreto o Reto', pt: 'Segredo ou Desafio', zh: '秘密或挑战', hi: 'राज़ या चुनौती', ar: 'سر أو تحدٍ', de: 'Geheimnis oder Wagnis', ru: 'Секрет или Вызов', it: 'Segreto o Sfida' },
  'vote-majoritaire': { fr: 'Vote majoritaire', en: 'Majority Vote', es: 'Voto mayoritario', pt: 'Voto maioritário', zh: '多数投票', hi: 'बहुमत वोट', ar: 'تصويت الأغلبية', de: 'Mehrheitsabstimmung', ru: 'Голосование большинства', it: 'Voto maggioritario' },
  'changement-role': { fr: 'Changement de rôle', en: 'Role Swap', es: 'Cambio de rol', pt: 'Troca de papel', zh: '角色互换', hi: 'भूमिका बदलें', ar: 'تبادل الأدوار', de: 'Rollenwechsel', ru: 'Смена ролей', it: 'Cambio di ruolo' },
  'carte-noire': { fr: 'Carte noire', en: 'Black Card', es: 'Carta negra', pt: 'Carta negra', zh: '黑牌', hi: 'काला कार्ड', ar: 'البطاقة السوداء', de: 'Schwarze Karte', ru: 'Чёрная карта', it: 'Carta nera' },
  free: { fr: 'Mode Libre', en: 'Free Mode', es: 'Modo Libre', pt: 'Modo Livre', zh: '自由模式', hi: 'फ्री मोड', ar: 'الوضع الحر', de: 'Freier Modus', ru: 'Свободный режим', it: 'Modalità Libera' },
};
