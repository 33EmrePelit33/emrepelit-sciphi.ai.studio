import type { Article, LanguageCode } from '../types';
import { getLocalizedArray, getLocalizedText } from '../i18n/translations';
import { buildArticleWorkClusters, detectEntrySourceLanguage } from './articleLocale';

export interface TaxonomyNode {
  id: string;
  topicKey: string;
  depth: number; // 1 = Main Topic, 2 = Sub-class, 3 = Sub-sub-class, ...
  label: string;
  description: string;
  parentId: string | null;
  pathIds: string[];
  pathLabels: string[];
  articleIds: string[];
  articles: Article[];
  children: TaxonomyNode[];
  isSingleArticleLeaf: boolean;
}

export interface ArticleTaxonomyPlacement {
  articleId: string;
  canonicalArticleId: string;
  leafNodeId: string;
  pathNodes: TaxonomyNode[];
  sameLevelNodeId: string;
  sameLevelLabel: string;
  sameLevelDepth: number;
  sameLevelArticles: Article[]; // Other articles at the same classification level (excluding self)
  broaderLevelLabel: string | null;
  broaderLevelArticles: Article[]; // Additional articles at the broader parent level if immediate level is small
}

export interface TaxonomyTreeResult {
  roots: TaxonomyNode[];
  nodesById: Record<string, TaxonomyNode>;
  placementByArticleId: Record<string, ArticleTaxonomyPlacement>;
  maxDepth: number;
  totalNodes: number;
  totalDistinctWorks: number;
}

export interface TaxonomyUiStrings {
  kicker: string;
  openingQuestion: string;
  openingSubtitle: string;
  subClassQuestion: string;
  singleArticleReachedTitle: string;
  singleArticleReachedHint: string;
  allTopicsLabel: string;
  resetSelectionBtn: string;
  stepBackBtn: string;
  hideExplorerBtn: string;
  showExplorerBtn: string;
  subClassesHeading: string;
  articlesInClassHeading: string;
  articlesCountUnit: string;
  subClassesCountUnit: string;
  singleArticleTag: string;
  depthLevelPrefix: string;
  openArticleBtn: string;
  openFullAnalysisBtn: string;
  goToArticleInCorpusBtn: string;
  sameLevelSectionTitle: string;
  sameLevelSectionSubtitle: string;
  broaderLevelToggleLabel: string;
  classificationPathLabel: string;
  kvkkGdprNotice: string;
  readMinutesUnit: string;
  noOtherSameLevelNote: string;
  focusPrefix: string;
}

interface TopicDefinition {
  key: string;
  labels: Partial<Record<LanguageCode, string>> & { tr: string; en: string };
  descriptions: Partial<Record<LanguageCode, string>> & { tr: string; en: string };
  keywords: string[];
  categoryHints?: string[];
  simHints?: string[];
}

const ENGLISH_UI: TaxonomyUiStrings = {
  kicker: 'Topic-Based Multi-Level Classification Guide',
  openingQuestion: 'Which topic are you interested in exploring today?',
  openingSubtitle:
    'Every article is classified by its main subject and recursively sub-classified by every additional topic it explores. Choose a topic to narrow down step by step until you reach the exact article you need.',
  subClassQuestion: 'Which sub-class touched upon in this topic would you like to explore next?',
  singleArticleReachedTitle: 'Exact Single-Article Class Reached',
  singleArticleReachedHint:
    'You narrowed down to a single-article classification branch. Read the article below and explore other works at the same classification level.',
  allTopicsLabel: 'All Main Topics',
  resetSelectionBtn: 'Start Over',
  stepBackBtn: 'Previous Level',
  hideExplorerBtn: 'Compact',
  showExplorerBtn: 'Choose Topic',
  subClassesHeading: 'Sub-Classes in This Classification',
  articlesInClassHeading: 'Articles in This Classification',
  articlesCountUnit: 'articles',
  subClassesCountUnit: 'sub-classes',
  singleArticleTag: '1 article · Direct view',
  depthLevelPrefix: 'Level',
  openArticleBtn: 'Open Article',
  openFullAnalysisBtn: 'Open Full Analysis & Audio',
  goToArticleInCorpusBtn: 'Jump to Full Card & Exam',
  sameLevelSectionTitle: 'Other Articles at This Classification Level',
  sameLevelSectionSubtitle:
    'Peer articles sharing this exact classification level in the multi-level topic hierarchy:',
  broaderLevelToggleLabel: 'Also view articles in the parent classification',
  classificationPathLabel: 'Classification Path',
  kvkkGdprNotice:
    'KVKK & GDPR compliant: Topic selections stay strictly in temporary browser memory for instant navigation; no cookies or personal profiling are stored.',
  readMinutesUnit: 'min read',
  noOtherSameLevelNote: 'This work stands uniquely in its fine-grained branch; explore related parent-level works below.',
  focusPrefix: 'Focus',
};

const TAXONOMY_UI_23_LANGS: Record<LanguageCode, TaxonomyUiStrings> = {
  tr: {
    kicker: 'Çok Katmanlı Konu Sınıflandırma Rehberi',
    openingQuestion: 'Hangi konuyla ilgileniyorsunuz?',
    openingSubtitle:
      'Tüm makaleler önce ana konularına, ardından o konuyu işlerken değindikleri diğer konulara göre alt sınıflara ayrılmıştır. İlgilendiğiniz konuyu seçerek tek makaleye ulaşana kadar adım adım ilerleyebilirsiniz.',
    subClassQuestion: 'Bu sınıfta farklı alt sınıflar bulunuyor; hangisiyle devam etmek istersiniz?',
    singleArticleReachedTitle: 'Tek Makale İçeren Sınıfa Ulaştınız',
    singleArticleReachedHint:
      'Seçtiğiniz sınıflandırma dalındaki özgün makale aşağıda açılmıştır. Hemen altında aynı sınıflandırma düzeyindeki diğer makaleleri de inceleyebilirsiniz.',
    allTopicsLabel: 'Tüm Ana Konular',
    resetSelectionBtn: 'Başa Dön',
    stepBackBtn: 'Üst Sınıfa Dön',
    hideExplorerBtn: 'Daralt',
    showExplorerBtn: 'Konu Seç',
    subClassesHeading: 'Bu Sınıftaki Alt Sınıflandırmalar',
    articlesInClassHeading: 'Bu Sınıftaki Makaleler',
    articlesCountUnit: 'makale',
    subClassesCountUnit: 'alt sınıf',
    singleArticleTag: '1 makale · Doğrudan açılır',
    depthLevelPrefix: 'Düzey',
    openArticleBtn: 'Makaleyi Aç',
    openFullAnalysisBtn: 'Tam Analiz & Sesli Dinle',
    goToArticleInCorpusBtn: 'Arşiv Kartı & Deneme Sınavına Git',
    sameLevelSectionTitle: 'Bu Sınıflandırma Düzeyindeki Diğer Makaleler',
    sameLevelSectionSubtitle:
      'Bu makaleyle aynı sınıflandırma düzeyinde bulunan ilişkili makaleler:',
    broaderLevelToggleLabel: 'Üst sınıflandırma düzeyindeki makaleleri de gör',
    classificationPathLabel: 'Sınıflandırma Yolu',
    kvkkGdprNotice:
      'KVKK & GDPR uyumlu: Konu seçimleriniz yalnızca anlık gezinme için geçici tarayıcı belleğinde tutulur; çerez veya kişisel profil kaydı oluşturulmaz.',
    readMinutesUnit: 'dk okuma',
    noOtherSameLevelNote: 'Bu makale kendi alt dalında tekildir; üst sınıflandırma düzeyindeki makaleler aşağıda listelenmiştir.',
    focusPrefix: 'Özel Odak',
  },
  en: ENGLISH_UI,
  es: {
    ...ENGLISH_UI,
    kicker: 'Guía de Clasificación Temática Multinivel',
    openingQuestion: '¿Qué tema te interesa explorar hoy?',
    openingSubtitle:
      'Cada artículo está clasificado por su tema principal y subclasificado recursivamente según los demás temas que aborda.',
    subClassQuestion: 'Esta clase contiene varias subclases; ¿cuál deseas elegir?',
    singleArticleReachedTitle: 'Clase de Artículo Único Alcanzada',
    allTopicsLabel: 'Todos los Temas Principales',
    resetSelectionBtn: 'Volver al inicio',
    stepBackBtn: 'Nivel anterior',
    subClassesHeading: 'Subclases en esta clasificación',
    articlesInClassHeading: 'Artículos en esta clasificación',
    articlesCountUnit: 'artículos',
    subClassesCountUnit: 'subclases',
    singleArticleTag: '1 artículo · Vista directa',
    depthLevelPrefix: 'Nivel',
    openArticleBtn: 'Abrir artículo',
    sameLevelSectionTitle: 'Otros artículos en este nivel de clasificación',
    classificationPathLabel: 'Ruta de clasificación',
    kvkkGdprNotice:
      'Compatible con KVKK y GDPR: las selecciones de temas solo permanecen en la memoria temporal del navegador sin cookies ni perfiles personales.',
  },
  de: {
    ...ENGLISH_UI,
    kicker: 'Mehrstufiger Themen-Klassifikationsführer',
    openingQuestion: 'Für welches Thema interessieren Sie sich heute?',
    openingSubtitle:
      'Jeder Artikel ist nach seinem Hauptthema und rekursiv nach allen weiteren berührten Themen untergliedert.',
    subClassQuestion: 'Diese Klasse enthält mehrere Unterklassen; welche möchten Sie auswählen?',
    singleArticleReachedTitle: 'Einzelartikel-Klasse erreicht',
    allTopicsLabel: 'Alle Hauptthemen',
    resetSelectionBtn: 'Neu starten',
    stepBackBtn: 'Vorherige Ebene',
    subClassesHeading: 'Unterklassen dieser Klassifikation',
    articlesInClassHeading: 'Artikel in dieser Klassifikation',
    articlesCountUnit: 'Artikel',
    subClassesCountUnit: 'Unterklassen',
    singleArticleTag: '1 Artikel · Direktansicht',
    depthLevelPrefix: 'Ebene',
    openArticleBtn: 'Artikel öffnen',
    sameLevelSectionTitle: 'Weitere Artikel auf dieser Klassifikationsebene',
    classificationPathLabel: 'Klassifikationspfad',
    kvkkGdprNotice:
      'KVKK- & DSGVO-konform: Themenauswahlen bleiben nur temporär im Arbeitsspeicher des Browsers ohne Cookies oder Profiling.',
  },
  fr: {
    ...ENGLISH_UI,
    kicker: 'Guide de Classification Thématique Multi-Niveaux',
    openingQuestion: 'Quel sujet souhaitez-vous explorer ?',
    openingSubtitle:
      'Chaque article est classé par sujet principal puis sous-classé récursivement selon les autres sujets abordés.',
    subClassQuestion: 'Cette classe comporte plusieurs sous-classes ; laquelle choisissez-vous ?',
    singleArticleReachedTitle: 'Classe à Article Unique Atteinte',
    allTopicsLabel: 'Tous les Sujets Principaux',
    resetSelectionBtn: 'Recommencer',
    stepBackBtn: 'Niveau précédent',
    subClassesHeading: 'Sous-classes de cette classification',
    articlesInClassHeading: 'Articles dans cette classification',
    articlesCountUnit: 'articles',
    subClassesCountUnit: 'sous-classes',
    singleArticleTag: '1 article · Ouverture directe',
    depthLevelPrefix: 'Niveau',
    openArticleBtn: 'Ouvrir l’article',
    sameLevelSectionTitle: 'Autres articles à ce niveau de classification',
    classificationPathLabel: 'Chemin de classification',
    kvkkGdprNotice:
      'Conforme KVKK & RGPD : vos choix restent en mémoire locale temporaire sans cookies ni profilage personnel.',
  },
  ru: {
    ...ENGLISH_UI,
    kicker: 'Многоуровневый классификатор тем',
    openingQuestion: 'Какая тема вас интересует?',
    subClassQuestion: 'В этом разделе есть подклассы — какой вы хотите выбрать?',
    singleArticleReachedTitle: 'Выбран класс с одной статьёй',
    allTopicsLabel: 'Все основные темы',
    resetSelectionBtn: 'Сначала',
    stepBackBtn: 'На уровень выше',
    subClassesHeading: 'Подклассы в этой категории',
    articlesInClassHeading: 'Статьи в этой категории',
    articlesCountUnit: 'статей',
    subClassesCountUnit: 'подклассов',
    singleArticleTag: '1 статья · Прямой просмотр',
    depthLevelPrefix: 'Уровень',
    openArticleBtn: 'Открыть статью',
    sameLevelSectionTitle: 'Другие статьи на этом уровне классификации',
    classificationPathLabel: 'Путь классификации',
  },
  ar: {
    ...ENGLISH_UI,
    kicker: 'دليل التصنيف الموضوعي متعدد المستويات',
    openingQuestion: 'ما هو الموضوع الذي تهتم باستكشافه؟',
    subClassQuestion: 'تحتوي هذه الفئة على فئات فرعية متعددة؛ أيها تود اختيارها؟',
    singleArticleReachedTitle: 'تم الوصول إلى فئة المقال الواحد',
    allTopicsLabel: 'جميع المواضيع الرئيسية',
    resetSelectionBtn: 'البدء من جديد',
    stepBackBtn: 'المستوى السابق',
    subClassesHeading: 'الفئات الفرعية',
    articlesInClassHeading: 'المقالات في هذه الفئة',
    articlesCountUnit: 'مقالات',
    subClassesCountUnit: 'فئات فرعية',
    singleArticleTag: 'مقال واحد · عرض مباشر',
    depthLevelPrefix: 'المستوى',
    openArticleBtn: 'فتح المقال',
    sameLevelSectionTitle: 'مقالات أخرى في نفس مستوى التصنيف',
    classificationPathLabel: 'مسار التصنيف',
  },
  zh: {
    ...ENGLISH_UI,
    kicker: '多层级主题分类导航',
    openingQuestion: '您对哪个主题感兴趣？',
    subClassQuestion: '该分类下包含多个子类别，请选择您想继续探索的类别：',
    singleArticleReachedTitle: '已定位至单篇文章类别',
    allTopicsLabel: '全部主主题',
    resetSelectionBtn: '重新开始',
    stepBackBtn: '返回上一级',
    subClassesHeading: '当前分类下的子类别',
    articlesInClassHeading: '当前分类下的文章',
    articlesCountUnit: '篇文章',
    subClassesCountUnit: '个子类别',
    singleArticleTag: '1 篇文章 · 直接展开',
    depthLevelPrefix: '层级',
    openArticleBtn: '打开文章',
    sameLevelSectionTitle: '同一分类层级的其他文章',
    classificationPathLabel: '分类路径',
  },
  ja: {
    ...ENGLISH_UI,
    kicker: '多階層トピック分類ガイド',
    openingQuestion: 'どのテーマに興味がありますか？',
    subClassQuestion: 'この分類には複数のサブクラスがあります。どれを選びますか？',
    singleArticleReachedTitle: '単一記事クラスに到達しました',
    allTopicsLabel: 'すべての主要テーマ',
    resetSelectionBtn: '最初から選ぶ',
    stepBackBtn: '前の階層へ',
    subClassesHeading: 'この分類のサブクラス',
    articlesInClassHeading: 'この分類の記事',
    articlesCountUnit: '件の記事',
    subClassesCountUnit: 'サブクラス',
    singleArticleTag: '1記事 · 直接表示',
    depthLevelPrefix: '階層',
    openArticleBtn: '記事を開く',
    sameLevelSectionTitle: '同じ分類階層の他の記事',
    classificationPathLabel: '分類パス',
  },
  pt: {
    ...ENGLISH_UI,
    openingQuestion: 'Qual tema você tem interesse em explorar?',
    subClassQuestion: 'Esta classe possui subclasses; qual você deseja escolher?',
    allTopicsLabel: 'Todos os Temas Principais',
    resetSelectionBtn: 'Recomeçar',
    stepBackBtn: 'Nível anterior',
    sameLevelSectionTitle: 'Outros artigos neste nível de classificação',
  },
  it: {
    ...ENGLISH_UI,
    openingQuestion: 'Quale argomento ti interessa approfondire?',
    subClassQuestion: 'Questa classe include più sottoclassi: quale preferisci scegliere?',
    allTopicsLabel: 'Tutti gli Argomenti Principali',
    resetSelectionBtn: 'Ricomincia',
    stepBackBtn: 'Livello precedente',
    sameLevelSectionTitle: 'Altri articoli in questo livello di classificazione',
  },
  ko: {
    ...ENGLISH_UI,
    openingQuestion: '어떤 주제에 관심이 있으신가요?',
    subClassQuestion: '이 분류에는 여러 하위 분류가 있습니다. 어떤 분류를 선택하시겠습니까?',
    allTopicsLabel: '모든 주요 주제',
    resetSelectionBtn: '처음으로',
    stepBackBtn: '상위 분류',
    sameLevelSectionTitle: '같은 분류 수준의 다른 논문',
  },
  no: {
    ...ENGLISH_UI,
    openingQuestion: 'Hvilket emne er du interessert i?',
    subClassQuestion: 'Denne klassen har flere underklasser; hvilken vil du velge?',
    allTopicsLabel: 'Alle hovedemner',
    sameLevelSectionTitle: 'Andre artikler på dette klassifiseringsnivået',
  },
  is: {
    ...ENGLISH_UI,
    openingQuestion: 'Hvaða viðfangsefni hefur þú áhuga á?',
    subClassQuestion: 'Þessi flokkur hefur undirflokka; hvern viltu velja?',
    allTopicsLabel: 'Öll aðalefni',
    sameLevelSectionTitle: 'Aðrar greinar á sama flokkunarstigi',
  },
  da: {
    ...ENGLISH_UI,
    openingQuestion: 'Hvilket emne er du interesseret i?',
    subClassQuestion: 'Denne klasse indeholder underklasser; hvilken vil du vælge?',
    allTopicsLabel: 'Alle hovedemner',
    sameLevelSectionTitle: 'Andre artikler på dette klassificeringsniveau',
  },
  sv: {
    ...ENGLISH_UI,
    openingQuestion: 'Vilket ämne är du intresserad av?',
    subClassQuestion: 'Denna klass har flera underklasser; vilken vill du välja?',
    allTopicsLabel: 'Alla huvudämnen',
    sameLevelSectionTitle: 'Andra artiklar på denna klassificeringsnivå',
  },
  nl: {
    ...ENGLISH_UI,
    openingQuestion: 'In welk onderwerp ben je geïnteresseerd?',
    subClassQuestion: 'Deze klasse bevat subklassen; welke wil je kiezen?',
    allTopicsLabel: 'Alle hoofdonderwerpen',
    sameLevelSectionTitle: 'Andere artikelen op dit classificatieniveau',
  },
  fi: {
    ...ENGLISH_UI,
    openingQuestion: 'Mistä aiheesta olet kiinnostunut?',
    subClassQuestion: 'Tässä luokassa on alaluokkia; minkä haluat valita?',
    allTopicsLabel: 'Kaikki pääaiheet',
    sameLevelSectionTitle: 'Muut artikkelit tällä luokitustasolla',
  },
  ga: {
    ...ENGLISH_UI,
    openingQuestion: 'Cén t-ábhar a bhfuil suim agat ann?',
    subClassQuestion: 'Tá fo-aicmí sa rang seo; cé acu ba mhaith leat a roghnú?',
    allTopicsLabel: 'Gach Príomhábhar',
    sameLevelSectionTitle: 'Ailt eile ar an leibhéal rangaithe seo',
  },
  lb: {
    ...ENGLISH_UI,
    openingQuestion: 'Fir wéi een Thema interesséiert Dir Iech?',
    subClassQuestion: 'Dës Klass huet Ënnerklassen; wéi eng wëllt Dir wielen?',
    allTopicsLabel: 'All Haaptthemen',
    sameLevelSectionTitle: 'Aner Artikelen op dësem Klassifikatiounsniveau',
  },
  rm: {
    ...ENGLISH_UI,
    openingQuestion: 'Per tge tema t’interesseschas ti?',
    subClassQuestion: 'Questa classa cuntegna sutclassas; tgenina vuls ti tscherner?',
    allTopicsLabel: 'Tut ils temas principals',
    sameLevelSectionTitle: 'Auters artitgels sin quest nivel da classificaziun',
  },
  ms: {
    ...ENGLISH_UI,
    openingQuestion: 'Topik manakah yang anda minati?',
    subClassQuestion: 'Kelas ini mempunyai beberapa subkelas; yang manakah pilihan anda?',
    allTopicsLabel: 'Semua Topik Utama',
    sameLevelSectionTitle: 'Artikel lain pada tahap pengelasan yang sama',
  },
  ta: {
    ...ENGLISH_UI,
    openingQuestion: 'நீங்கள் எந்தத் தலைப்பில் ஆர்வம் கொண்டுள்ளீர்கள்?',
    subClassQuestion: 'இந்தப் பிரிவில் துணைப் பிரிவுகள் உள்ளன; எதைத் தேர்ந்தெடுக்க விரும்புகிறீர்கள்?',
    allTopicsLabel: 'அனைத்து முதன்மைத் தலைப்புகள்',
    sameLevelSectionTitle: 'இந்த வகைப்பாட்டு நிலையில் உள்ள பிற கட்டுரைகள்',
  },
};

export function getTaxonomyUiStrings(lang: LanguageCode): TaxonomyUiStrings {
  return TAXONOMY_UI_23_LANGS[lang] || TAXONOMY_UI_23_LANGS.en;
}

// ==================== LEVEL 1: PRIMARY MAIN TOPICS ====================
const PRIMARY_TOPICS: TopicDefinition[] = [
  {
    key: 'quantum-physics',
    labels: {
      tr: 'Kuantum Fiziği & Kuantum Bilgi',
      en: 'Quantum Physics & Quantum Information',
      es: 'Física Cuántica e Información Cuántica',
      de: 'Quantenphysik & Quanteninformation',
      fr: 'Physique Quantique & Information Quantique',
      ru: 'Квантовая физика и квантовая информация',
      ar: 'فيزياء الكم والمعلومات الكمومية',
      zh: '量子物理与量子信息',
      ja: '量子物理学と量子情報',
    },
    descriptions: {
      tr: 'Kuantum gözlemci etkisi, dolanıklık, süperpozisyon, QPU, ışınlanma ve dinamik kuantum evreni.',
      en: 'Quantum observer effect, entanglement, superposition, QPU computing, teleportation, and dynamic quantum reality.',
    },
    keywords: [
      'kuantum', 'quantum', 'quanten', 'quantique', 'cuantic',
      'dolaniklik', 'entanglement', 'verschränkung', 'intrication',
      'gozlemci', 'observer', 'superpozisyon', 'superposition',
      'qpu', 'isinlanma', 'teleportation', 'wheeler', 'dalga fonksiyonu', 'wave function',
      'kuantum bilgisayar', 'quantum computer', 'kuantum mekanigi', 'quantum mechanics',
    ],
    categoryHints: ['kuantum', 'quantum'],
    simHints: ['quantum'],
  },
  {
    key: 'spacetime-relativity',
    labels: {
      tr: 'Zaman, Uzay-Zaman & Görelilik',
      en: 'Time, Spacetime & Relativity',
      es: 'Tiempo, Espacio-Tiempo y Relatividad',
      de: 'Zeit, Raumzeit & Relativität',
      fr: 'Temps, Espace-Temps & Relativité',
      ru: 'Время, пространство-время и относительность',
      ar: 'الزمن والزمكان والنسبية',
      zh: '时间、时空与相对论',
      ja: '時間・時空・相対性理論',
    },
    descriptions: {
      tr: 'Geçmiş ve şimdiki zamanın doğası, zamanda yolculuk, çift yönlü zaman, kütleçekimi ve solucan delikleri.',
      en: 'Past and present time, time travel, bidirectional time, gravity, wormholes, and relativistic spacetime.',
    },
    keywords: [
      'zaman', 'time', 'zeit', 'temps', 'tiempo',
      'gecmis zaman', 'simdiki zaman', 'past time', 'present time',
      'zamanda yolculuk', 'time travel', 'zamanin akisi', 'flow of time',
      'cift yonlu', 'bidirectional', 'uzay-zaman', 'uzay zaman', 'spacetime', 'raumzeit',
      'blok evren', 'block universe', 'gorelilik', 'relativity',
      'kutle cekim', 'kutlecekim', 'gravity', 'solucan deligi', 'wormhole', 'zaman algisi',
    ],
    categoryHints: ['zaman', 'uzay-zaman', 'gorelilik', 'spacetime'],
    simHints: ['spacetime'],
  },
  {
    key: 'cosmology-simulation',
    labels: {
      tr: 'Evren, Kozmoloji & Simülasyon Kuramı',
      en: 'Cosmology, Holography & Universe Simulation',
      es: 'Cosmología, Holografía y Simulación del Universo',
      de: 'Kosmologie, Holographie & Universums-Simulation',
      fr: 'Cosmologie, Holographie & Simulation de l’Univers',
      ru: 'Космология, голография и симуляция Вселенной',
      ar: 'علم الكون والهولوغرافيا ومحاكاة الكون',
      zh: '宇宙学、全息原理与模拟理论',
      ja: '宇宙論・ホログラフィー・シミュレーション仮説',
    },
    descriptions: {
      tr: 'Big Bang, Higgs enerji alanı, holografik evren, kara madde, evren yazılımı, karadelikler ve kozmik ahenk.',
      en: 'Big Bang, Higgs energy field, holographic principle, dark matter, universe-as-software, black holes, and cosmic harmony.',
    },
    keywords: [
      'evren', 'universe', 'universum', 'universo', 'kozmoloji', 'cosmology',
      'holografik', 'holographic', 'big bang', 'higgs', 'kara madde', 'dark matter',
      'karadelik', 'black hole', 'simulasyon', 'simulation', 'bilgisayar oyunu', 'computer game',
      'kapali devre', 'closed circuit', 'evren yazilimi', 'universe software',
      'uzayli', 'alien', 'extraterrestrial', 'gokyuzu', 'ahenk', 'orantısallik', 'orantisallik',
      'her seyin teorisi', 'theory of everything', 'uzayda yeni bir hayat', 'madde-enerji', 'parcacik',
    ],
    categoryHints: ['kozmoloji', 'holografi', 'parcacik', 'higgs'],
    simHints: ['holographic', 'higgs'],
  },
  {
    key: 'consciousness-mind',
    labels: {
      tr: 'Bilinç, Zihin & Kalp-Beyin Felsefesi',
      en: 'Consciousness, Mind & Heart-Brain Philosophy',
      es: 'Conciencia, Mente y Filosofía Corazón-Cerebro',
      de: 'Bewusstsein, Geist & Herz-Gehirn-Philosophie',
      fr: 'Conscience, Esprit & Philosophie Cœur-Cerveau',
      ru: 'Сознание, разум и философия сердца и мозга',
      ar: 'الوعي والعقل وفلسفة القلب والدماغ',
      zh: '意识、心智与心脑哲学',
      ja: '意識・心・心脳哲学',
    },
    descriptions: {
      tr: 'İnsan bilinci, beyin ve kalp arasındaki fark, zihin gelişimi, rüyalar, telepati ve gerçeklik algısı.',
      en: 'Human consciousness, brain-heart distinction, mental development, dreams, telepathy, and perception of reality.',
    },
    keywords: [
      'bilinc', 'consciousness', 'bewusstsein', 'conciencia', 'suur',
      'zihin', 'mind', 'beyin', 'brain', 'kalp', 'heart', 'qualia',
      'telepati', 'telepathy', 'uyku', 'sleep', 'ruya', 'dream',
      'kavrayis', 'comprehension', 'gerceklik yanilgisi', 'reality illusion',
      'zihin yapisi', 'insani durumlar', 'cevresel etkenler', 'noronal', 'neuronal',
    ],
    categoryHints: ['zihin', 'bilinc'],
    simHints: ['consciousness'],
  },
  {
    key: 'ai-robotics-tech',
    labels: {
      tr: 'Yapay Zeka, Robotik & Teknoloji',
      en: 'Artificial Intelligence, Robotics & Technology',
      es: 'Inteligencia Artificial, Robótica y Tecnología',
      de: 'Künstliche Intelligenz, Robotik & Technologie',
      fr: 'Intelligence Artificielle, Robotique & Technologie',
      ru: 'Искусственный интеллект, робототехника и технологии',
      ar: 'الذكاء الاصطناعي والروبوتات والتكنولوجيا',
      zh: '人工智能、机器人与应用技术',
      ja: '人工知能・ロボティクス・応用技術',
    },
    descriptions: {
      tr: 'LLM’ler ve yapay zeka şuur tartışması, beyin-bilgisayar arayüzleri, robotik projeler, yapay organ ve sağlık yazılımları.',
      en: 'LLMs and machine consciousness, brain-computer interfaces, robotics projects, bio-engineering, and AI health software.',
    },
    keywords: [
      'yapay zeka', 'yapay zekâ', 'artificial intelligence', 'llm', 'robot', 'naayr',
      'beyin bilgisayar', 'brain-computer', 'gehirn-computer', 'interfaces cerveau',
      'silikon', 'silicon', 'algoritma', 'algorithm', 'pre-trained',
      'yapay organ', 'artificial organ', 'beslenme', 'nutrition', 'saglik asistani',
      'sifirdan bir insan', 'uygulama', 'yazilim', 'software', 'app',
    ],
    categoryHints: ['yazilim', 'uygulama'],
    simHints: ['software'],
  },
  {
    key: 'destiny-epistemology',
    labels: {
      tr: 'Kader, Özgür İrade & Epistemoloji',
      en: 'Destiny, Free Will & Epistemology',
      es: 'Destino, Libre Albedrío y Epistemología',
      de: 'Schicksal, Freier Wille & Epistemologie',
      fr: 'Destin, Libre Arbitre & Épistémologie',
      ru: 'Судьба, свобода воли и эпистемология',
      ar: 'القدر والإرادة الحرة ونظرية المعرفة',
      zh: '命运、自由意志与认识论',
      ja: '運命・自由意志・認識論',
    },
    descriptions: {
      tr: 'Kaderin entropik kökeni, özgür irade sorgulaması, karar mekanizmaları, kaos, determinizm ve pozitif bilimler.',
      en: 'Entropic origin of destiny, free will inquiry, decision-making, determinism, chaos theory, and philosophy of science.',
    },
    keywords: [
      'kader', 'destiny', 'ozgur irade', 'free will', 'determinizm', 'determinism',
      'kaos', 'chaos', 'laplace', 'entropi', 'entropik', 'entropy', 'karar', 'decision',
      'dayatilan', 'pozitif bilim', 'positive science', 'epistemoloji', 'epistemology',
      'gerceklik tek boyutludur', 'fitrat', 'karmaşıklık', 'karmasiklik',
    ],
    categoryHints: ['epistemoloji', 'kaos', 'karmasiklik', 'determinizm'],
    simHints: ['chaos'],
  },
  {
    key: 'creation-theology',
    labels: {
      tr: 'Yaratılış, İlahiyat & Varoluş Felsefesi',
      en: 'Creation, Theology & Philosophy of Existence',
      es: 'Creación, Teología y Filosofía de la Existencia',
      de: 'Schöpfung, Theologie & Existenzphilosophie',
      fr: 'Création, Théologie & Philosophie de l’Existence',
      ru: 'Творение, теология и философия бытия',
      ar: 'الخلق واللاهوت وفلسفة الوجود',
      zh: '创造、神学与存在哲学',
      ja: '創造・神学・存在哲学',
    },
    descriptions: {
      tr: 'Yaratıcıyı anlama, yaratma sanatı, vahdet, peygamberler, vahiy, dua, ibadet, tövbe ve ruhun mahiyeti.',
      en: 'Understanding the Creator, the art of creation, unity (Tawhid), prophets, scripture, prayer, worship, repentance, and the soul.',
    },
    keywords: [
      'yaratici', 'creator', 'allah', 'yaratilis', 'yaratma sanati', 'art of creation',
      'peygamber', 'prophet', 'elest', 'nasirali isa', 'jesus', 'kuran', 'kur’an', 'quran',
      'iman', 'faith', 'dua', 'prayer', 'tovbe', 'repentance', 'ibadet', 'worship',
      'vahdet', 'tawhid', 'islam', 'teslim', 'ruh', 'soul', 'kusursuz insan', 'zati bilgiler',
    ],
  },
];

// ==================== LEVEL 2..N: CROSS-TOPIC & CONCEPTUAL SUB-CLASSES ====================
const CROSS_TOPIC_FACETS: TopicDefinition[] = [
  {
    key: 'facet-quantum-observer',
    labels: {
      tr: 'Kuantum Gözlem & Süperpozisyon',
      en: 'Quantum Observation & Superposition',
      es: 'Observación Cuántica y Superposición',
      de: 'Quantenbeobachtung & Superposition',
      fr: 'Observation Quantique & Superposition',
      ru: 'Квантовое наблюдение и суперпозиция',
      ar: 'المراقبة الكمومية والتراكب',
      zh: '量子观测与叠加态',
      ja: '量子観測と重ね合わせ',
    },
    descriptions: {
      tr: 'Gözlemci etkisi, dalga fonksiyonu ve kuantum olasılık kararları.',
      en: 'Observer effect, wave function collapse, and quantum decision states.',
    },
    keywords: ['gozlemci', 'observer', 'superpozisyon', 'superposition', 'dalga fonksiyonu', 'wave function', 'kuantum degiskenligi', 'kuantum mekanigi', 'quantum mechanics', 'wheeler'],
  },
  {
    key: 'facet-quantum-computing-teleport',
    labels: {
      tr: 'Kuantum Bilgi, QPU & Işınlanma',
      en: 'Quantum Computing (QPU) & Teleportation',
      es: 'Computación Cuántica (QPU) y Teletransporte',
      de: 'Quantencomputing (QPU) & Teleportation',
      fr: 'Informatique Quantique (QPU) & Téléportation',
      ru: 'Квантовые вычисления (QPU) и телепортация',
      ar: 'الحوسبة الكمومية والانتقال الآني',
      zh: '量子计算 (QPU) 与量子传输',
      ja: '量子計算 (QPU) とテレポーテーション',
    },
    descriptions: {
      tr: 'Kuantum işlemciler (QPU), kuantum bilgisayar mantığı ve bilgi ışınlanması.',
      en: 'Quantum processing units (QPU), quantum computing architecture, and teleportation.',
    },
    keywords: ['qpu', 'kuantum bilgisayar', 'quantum computer', 'isinlanma', 'teleportation', 'kubit', 'qubit'],
  },
  {
    key: 'facet-entanglement-wormholes',
    labels: {
      tr: 'Dolanıklık, Karadelik & Solucan Delikleri',
      en: 'Entanglement, Black Holes & Wormholes',
      es: 'Entrelazamiento, Agujeros Negros y de Gusano',
      de: 'Verschränkung, Schwarze Löcher & Wurmlöcher',
      fr: 'Intrication, Trous Noirs & Trous de Ver',
      ru: 'Запутанность, чёрные дыры и кротовые норы',
      ar: 'التشابك والثقوب السوداء والدودية',
      zh: '量子纠缠、黑洞与虫洞',
      ja: '量子もつれ・ブラックホール・ワームホール',
    },
    descriptions: {
      tr: 'Kuantum dolanıklık, uzay-zaman dokusu, karadelikler ve solucan delikleri.',
      en: 'Quantum entanglement, spacetime fabric, black holes, and wormhole geometry.',
    },
    keywords: ['dolaniklik', 'entanglement', 'solucan deligi', 'wormhole', 'karadelik', 'black hole', 'dipsiz kuyular'],
  },
  {
    key: 'facet-time-past-present',
    labels: {
      tr: 'Zamanın Doğası, Geçmiş & Şimdiki An',
      en: 'Nature of Time, Past & Present',
      es: 'Naturaleza del Tiempo, Pasado y Presente',
      de: 'Natur der Zeit, Vergangenheit & Gegenwart',
      fr: 'Nature du Temps, Passé & Présent',
      ru: 'Природа времени, прошлое и настоящее',
      ar: 'طبيعة الزمن والماضي والحاضر',
      zh: '时间本质、过去与现在',
      ja: '時間の本質・過去・現在',
    },
    descriptions: {
      tr: 'Geçmiş, şimdi, zamanın akışı paradoksu ve zamanın ayrık veya illüzyon yapısı.',
      en: 'Past/present ontology, flow of time paradox, discrete time, and temporal illusion.',
    },
    keywords: ['gecmis zaman', 'simdiki zaman', 'past time', 'present time', 'zamanin akisi', 'ayrik yapi', 'cift yonlu', 'yok sayilabilecek', 'blok evren', 'block universe', 'zamanin tukenmesi'],
  },
  {
    key: 'facet-time-travel-dimensions',
    labels: {
      tr: 'Zaman Yolculuğu, Boyutlar & Kütleçekimi',
      en: 'Time Travel, Dimensions & Gravity',
      es: 'Viajes en el Tiempo, Dimensiones y Gravedad',
      de: 'Zeitreisen, Dimensionen & Gravitation',
      fr: 'Voyage Temporel, Dimensions & Gravité',
      ru: 'Путешествия во времени, измерения и гравитация',
      ar: 'السفر عبر الزمن والأبعاد والجاذبية',
      zh: '时间旅行、多维空间与引力',
      ja: '時間旅行・多次元・重力',
    },
    descriptions: {
      tr: 'Zamanda yolculukta benlik, çok boyutlu evren ve kütleçekimi ile zaman boyutundan çıkış.',
      en: 'Identity in time travel, multi-dimensional spacetime, and gravity as exit from time.',
    },
    keywords: ['zamanda yolculuk', 'time travel', 'cok boyutlu', 'multi-dimensional', 'kutle cekim', 'kutlecekim', 'gravity', 'cikis bileti', 'boyut'],
  },
  {
    key: 'facet-simulation-software',
    labels: {
      tr: 'Evren Yazılımı, Simülasyon & Oyun Kuramı',
      en: 'Universe Software, Simulation & Game Hypothesis',
      es: 'Software del Universo, Simulación y Juego',
      de: 'Universums-Software, Simulation & Spielhypothese',
      fr: 'Logiciel de l’Univers, Simulation & Jeu',
      ru: 'Программная Вселенная, симуляция и игра',
      ar: 'برمجية الكون والمحاكاة وفرضية اللعبة',
      zh: '宇宙软件、模拟假说与游戏理论',
      ja: '宇宙ソフトウェア・シミュレーション仮説',
    },
    descriptions: {
      tr: 'Hayatın simülasyon yapısı, bilgisayar oyunu metaforu, kara madde kütüphaneleri ve kapalı devre tasarım.',
      en: 'Simulation structure of reality, game characters metaphor, dark matter code libraries, and closed-circuit universe.',
    },
    keywords: ['simulasyon', 'simulation', 'bilgisayar oyunu', 'computer game', 'figuran', 'karakter', 'evren yazilimi', 'kutuphane', 'kapali devre', 'closed circuit', 'yazilim'],
  },
  {
    key: 'facet-holography-entropy',
    labels: {
      tr: 'Holografik İlke, Entropi & Bilgi Maliyeti',
      en: 'Holographic Principle, Entropy & Information Cost',
      es: 'Principio Holográfico, Entropía e Información',
      de: 'Holographisches Prinzip, Entropie & Information',
      fr: 'Principe Holographique, Entropie & Information',
      ru: 'Голографический принцип, энтропия и информация',
      ar: 'المبدأ الهولوغرافي والإنتروبيا والمعلومات',
      zh: '全息原理、熵与信息成本',
      ja: 'ホログラフィック原理・エントロピー・情報',
    },
    descriptions: {
      tr: 'Holografik evren, Platon’un mağara alegorisi, Bekenstein-Hawking entropisi ve bilgi maliyeti.',
      en: 'Holographic universe, Plato’s cave allegory, entropy bounds, and entropic information cost.',
    },
    keywords: ['holografik', 'holographic', 'plato', 'magara', 'entropi', 'entropik', 'entropy', 'bilgi getirme', 'enformasyon', 'bekenstein'],
  },
  {
    key: 'facet-bigbang-higgs-matter',
    labels: {
      tr: 'Big Bang, Higgs Alanı & Madde-Enerji',
      en: 'Big Bang, Higgs Field & Matter-Energy',
      es: 'Big Bang, Campo de Higgs y Materia-Energía',
      de: 'Urknall, Higgs-Feld & Materie-Energie',
      fr: 'Big Bang, Champ de Higgs & Matière-Énergie',
      ru: 'Большой взрыв, поле Хиггса и материя-энергия',
      ar: 'الانفجار العظيم ومجال هيغز والمادة والطاقة',
      zh: '大爆炸、希格斯场与质能转化',
      ja: 'ビッグバン・ヒッグス場・物質エネルギー',
    },
    descriptions: {
      tr: 'Büyük Patlama simetrisi, Higgs enerji formu, madde-enerji dönüşümü ve her şeyin teorisi.',
      en: 'Big Bang symmetry, Higgs as an energy form, matter-energy transformation, and theory of everything.',
    },
    keywords: ['big bang', 'higgs', 'madde-enerji', 'enerji formu', 'simetri', 'symmetry', 'her seyin teorisi', 'theory of everything', 'genisleme', 'parcacik'],
  },
  {
    key: 'facet-cosmos-space-life',
    labels: {
      tr: 'Kozmik Ahenk, Uzay & Dış Yaşam',
      en: 'Cosmic Harmony, Space & Extraterrestrial Life',
      es: 'Armonía Cósmica, Espacio y Vida Extraterrestre',
      de: 'Kosmische Harmonie, Weltraum & Außerirdisches Leben',
      fr: 'Harmonie Cosmique, Espace & Vie Extraterrestre',
      ru: 'Космическая гармония, космос и внеземная жизнь',
      ar: 'التناغم الكوني والفضاء والحياة خارج الأرض',
      zh: '宇宙和谐、太空与地外生命',
      ja: '宇宙の調和・宇宙移住・地球外生命',
    },
    descriptions: {
      tr: 'Evrendeki kusursuz orantısallık, gökyüzü ahengi, tekil evren, uzaylılar ve uzayda yaşam.',
      en: 'Cosmic proportionality, singular universe, extraterrestrial search, and building life in space.',
    },
    keywords: ['uzayli', 'alien', 'extraterrestrial', 'uzayda yeni', 'gokyuzu', 'ahenk', 'orantisallik', 'tekil', 'singular'],
  },
  {
    key: 'facet-llm-ai-consciousness',
    labels: {
      tr: 'Yapay Zeka, LLM & Şuur Tartışması',
      en: 'AI, LLMs & Machine Consciousness',
      es: 'IA, LLMs y Conciencia Artificial',
      de: 'KI, LLMs & Maschinenbewusstsein',
      fr: 'IA, LLM & Conscience Artificielle',
      ru: 'ИИ, LLM и машинное сознание',
      ar: 'الذكاء الاصطناعي والنماذج اللغوية والوعي',
      zh: '人工智能、大语言模型与机器意识',
      ja: 'AI・LLMと機械意識',
    },
    descriptions: {
      tr: 'Büyük dil modellerinin insan davranışını taklidi, şuur, işlerin yapay zekaya devri ve silikon süreçler.',
      en: 'LLMs mimicking human behavior, artificial consciousness, delegating all work to AI, and silicon equivalents.',
    },
    keywords: ['llm', 'yapay zeka', 'artificial intelligence', 'silikon', 'silicon', 'taklit', 'mimic', 'pre-trained', 'algoritma'],
  },
  {
    key: 'facet-bci-brain-autonomy',
    labels: {
      tr: 'Beyin-Bilgisayar Arayüzü & Zihinsel Özerklik',
      en: 'Brain-Computer Interfaces & Mental Autonomy',
      es: 'Interfaces Cerebro-Computadora y Autonomía Mental',
      de: 'Gehirn-Computer-Schnittstellen & Mentale Autonomie',
      fr: 'Interfaces Cerveau-Machine & Autonomie Mentale',
      ru: 'Нейроинтерфейсы и ментальная автономия',
      ar: 'واجهات الدماغ والحاسوب والاستقلال الذهني',
      zh: '脑机接口与心智自主性',
      ja: 'ブレイン・コンピュータ・インターフェースと自律性',
    },
    descriptions: {
      tr: 'Beyin-bilgisayar arayüzleri, nöronal algı, insan beyninin sınırsızlığı ve zihinsel özerklik.',
      en: 'Brain-computer interfaces, neuronal perception, brain potential, and cognitive autonomy.',
    },
    keywords: ['arayuz', 'interface', 'ozerklik', 'autonomy', 'beyin', 'brain', 'noronal', 'neuronal', 'sinirsizlik'],
  },
  {
    key: 'facet-robotics-bioengineering',
    labels: {
      tr: 'Robotik, Bedenlenme & Biyo-Mühendislik',
      en: 'Robotics, Embodiment & Bio-Engineering',
      es: 'Robótica, Corporeidad y Bioingeniería',
      de: 'Robotik, Verkörperung & Bioengineering',
      fr: 'Robotique, Incarnation & Bio-Ingénierie',
      ru: 'Робототехника, воплощение и биоинженерия',
      ar: 'الروبوتات والتجسيد والهندسة الحيوية',
      zh: '机器人技术、具身化与生物工程',
      ja: 'ロボティクス・身体化・生体工学',
    },
    descriptions: {
      tr: 'NAAYR robotu, ihtiyaca göre robotlar, bilincin robotlara aktarımı, yapay organ ve sıfırdan insan inşası.',
      en: 'NAAYR assistive robotics, consciousness transfer to robots, artificial organs, and building a human from scratch.',
    },
    keywords: ['robot', 'naayr', 'yapay organ', 'organ nakli', 'sifirdan bir insan', 'antropomorfik', 'aktarilabilir'],
  },
  {
    key: 'facet-health-nutrition-apps',
    labels: {
      tr: 'Akıllı Sağlık & Beslenme Uygulamaları',
      en: 'Smart Health & Nutrition Applications',
      es: 'Aplicaciones Inteligentes de Salud y Nutrición',
      de: 'Smarte Gesundheits- & Ernährungs-Apps',
      fr: 'Applications Intelligentes Santé & Nutrition',
      ru: 'Умные приложения для здоровья и питания',
      ar: 'تطبيقات الصحة والتغذية الذكية',
      zh: '智能健康与营养应用',
      ja: 'スマート健康・栄養アプリ',
    },
    descriptions: {
      tr: 'Yapay zeka tabanlı sağlıklı beslenme ve kişisel sağlık asistanı yazılım projeleri.',
      en: 'AI-powered smart nutrition and personal health assistant applications.',
    },
    keywords: ['beslenme', 'nutrition', 'saglik', 'health', 'asistan', 'uygulama'],
  },
  {
    key: 'facet-heart-soul-cognition',
    labels: {
      tr: 'Kalp, Ruh & Biyolojik Kavrayış',
      en: 'Heart, Soul & Biological Comprehension',
      es: 'Corazón, Alma y Comprensión Biológica',
      de: 'Herz, Seele & Biologisches Begreifen',
      fr: 'Cœur, Âme & Compréhension Biologique',
      ru: 'Сердце, душа и биологическое постижение',
      ar: 'القلب والروح والإدراك الحيوي',
      zh: '心灵、灵魂与生命认知',
      ja: '心・魂・生命的認識',
    },
    descriptions: {
      tr: 'Kalp ve beyin farkı, kalp-QPU karşılaştırması, yaratılışın başladığı yer olarak kalp ve ruhun malzemesi.',
      en: 'Heart vs. brain, heart vs. QPU, the heart as origin of creation, and the nature of the soul.',
    },
    keywords: ['kalp', 'heart', 'ruh', 'soul', 'malzeme', 'canli', 'kavrayis', 'comprehension'],
  },
  {
    key: 'facet-mind-dreams-telepathy',
    labels: {
      tr: 'Zihin Gelişimi, Uyku, Rüya & Telepati',
      en: 'Mind Development, Sleep, Dreams & Telepathy',
      es: 'Desarrollo Mental, Sueño y Telepatía',
      de: 'Geistige Entwicklung, Schlaf, Träume & Telepathie',
      fr: 'Développement Mental, Rêves & Télépathie',
      ru: 'Развитие разума, сон, сновидения и телепатия',
      ar: 'تطور العقل والنوم والأحلام والتخاطر',
      zh: '心智成长、睡眠梦境与心灵感应',
      ja: '精神発達・睡眠・夢・テレパシー',
    },
    descriptions: {
      tr: 'Rüyaların ruhla iletişimdeki rolü, telepati olasılığı, zihin gelişimine engeller ve çevresel etkiler.',
      en: 'Dreams and sleep wisdom, telepathy inquiry, mental growth barriers, and environmental effects on mind.',
    },
    keywords: ['uyku', 'sleep', 'ruya', 'dream', 'telepati', 'telepathy', 'gelisim', 'cevresel', 'etken', 'engel'],
  },
  {
    key: 'facet-freewill-destiny-decision',
    labels: {
      tr: 'Kader, Özgür İrade & Karar Alma',
      en: 'Destiny, Free Will & Decision-Making',
      es: 'Destino, Libre Albedrío y Decisiones',
      de: 'Schicksal, Freier Wille & Entscheidungen',
      fr: 'Destin, Libre Arbitre & Prise de Décision',
      ru: 'Судьба, свобода воли и принятие решений',
      ar: 'القدر والإرادة الحرة واتخاذ القرار',
      zh: '命运、自由意志与决策机制',
      ja: '運命・自由意志・意思決定',
    },
    descriptions: {
      tr: 'Özgür irade eleştirisi, kaderin kökeni, karar alma mekanizması ve fıtratın rolü.',
      en: 'Critique of free will, origin of destiny, imposed vs. own decisions, and innate disposition (fitrat).',
    },
    keywords: ['kader', 'destiny', 'ozgur irade', 'free will', 'karar', 'decision', 'dayatilan', 'fitrat', 'determinizm', 'determinism', 'kaos', 'laplace'],
  },
  {
    key: 'facet-epistemology-reality',
    labels: {
      tr: 'Epistemoloji, Bilim Yöntemi & Gerçeklik',
      en: 'Epistemology, Scientific Method & Reality',
      es: 'Epistemología, Método Científico y Realidad',
      de: 'Epistemologie, Wissenschaftsmethode & Realität',
      fr: 'Épistémologie, Méthode Scientifique & Réalité',
      ru: 'Эпистемология, научный метод и реальность',
      ar: 'نظرية المعرفة والمنهج العلمي والواقع',
      zh: '认识论、科学方法与实在本质',
      ja: '認識論・科学的方法・実在',
    },
    descriptions: {
      tr: 'Pozitif bilimler, gerçeklik yanılgısı, tek boyutlu gerçeklik ve bilimsel kavrayış sınırları.',
      en: 'Positive sciences, illusion of reality, one-dimensional reality, and limits of human epistemology.',
    },
    keywords: ['pozitif bilim', 'positive science', 'gerceklik', 'reality', 'yanilgi', 'epistemoloji', 'tek boyutlu', 'insani durumlar', 'algilama'],
  },
  {
    key: 'facet-creator-proof-tawhid',
    labels: {
      tr: 'Yaratıcı, Vahdet & Varoluşun Delili',
      en: 'The Creator, Tawhid & Proof of Existence',
      es: 'El Creador, Unidad (Tawhid) y Prueba de Existencia',
      de: 'Der Schöpfer, Einheit (Tawhid) & Existenzbeweis',
      fr: 'Le Créateur, Unicité (Tawhid) & Preuve d’Existence',
      ru: 'Творец, единство (Таухид) и доказательство бытия',
      ar: 'الخالق والتوحيد ودليل الوجود',
      zh: '造物主、独一论与存在论证',
      ja: '創造主・唯一性・存在の証明',
    },
    descriptions: {
      tr: 'Yaratıcıyı anlamanın pratik yolu, vahdet şifreleri, yaratma sanatı ve kusursuz insan delili.',
      en: 'Practical path to understanding the Creator, codes of Tawhid, art of creation, and teleological proof.',
    },
    keywords: ['yaratici', 'creator', 'allah', 'vahdet', 'tawhid', 'yaratma sanati', 'yaratilis', 'kusursuz insan', 'delil', 'zati'],
  },
  {
    key: 'facet-prophets-scripture',
    labels: {
      tr: 'Peygamberler, Vahiy & Kutsal Metinler',
      en: 'Prophets, Revelation & Scripture',
      es: 'Profetas, Revelación y Escrituras',
      de: 'Propheten, Offenbarung & Heilige Schrift',
      fr: 'Prophètes, Révélation & Écritures',
      ru: 'Пророки, откровение и Писание',
      ar: 'الأنبياء والوحي والنصوص المقدسة',
      zh: '先知、启示与经典诠释',
      ja: '預言者・啓示・聖典',
    },
    descriptions: {
      tr: 'Peygamberlerin geliş sırası ve Elest, Nasıralı İsa’nın mesajı ve Kur’an’ın derin anlamları.',
      en: 'Order of prophets and Elest, Jesus of Nazareth’s historical message, and layered meanings of the Qur’an.',
    },
    keywords: ['peygamber', 'prophet', 'elest', 'nasirali isa', 'jesus', 'kuran', 'kur’an', 'quran', 'mesaj'],
  },
  {
    key: 'facet-worship-prayer-renewal',
    labels: {
      tr: 'İbadet, Dua, Tövbe & Teslimiyet',
      en: 'Worship, Prayer, Repentance & Submission',
      es: 'Adoración, Oración, Arrepentimiento y Sumisión',
      de: 'Anbetung, Gebet, Reue & Hingabe',
      fr: 'Culte, Prière, Repentir & Soumission',
      ru: 'Поклонение, молитва, покаяние и преданность',
      ar: 'العبادة والدعاء والتوبة والتسليم',
      zh: '崇拜、祈祷、忏悔与顺服',
      ja: '礼拝・祈り・悔い改め・帰依',
    },
    descriptions: {
      tr: 'Duaların kabul süreci, ibadetlerin ruhla iletişimdeki yeri, tövbe ve İslam’ın sürekliliği.',
      en: 'Prayer acceptance dynamics, worship as soul communication, repentance, and continuity of submission.',
    },
    keywords: ['dua', 'prayer', 'ibadet', 'worship', 'tovbe', 'repentance', 'teslim', 'islam', 'iman', 'faith'],
  },
];

function normalizeForMatch(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getTopicLabel(def: TopicDefinition, lang: LanguageCode): string {
  return def.labels[lang] || def.labels.en || def.labels.tr;
}

function getTopicDescription(def: TopicDefinition, lang: LanguageCode): string {
  return def.descriptions[lang] || def.descriptions.en || def.descriptions.tr;
}

interface ScoredArticleFeatures {
  article: Article;
  clusterArticleIds: string[];
  titleNorm: string;
  bodyNorm: string;
  catNorm: string;
  simType: string;
  primaryTopicKey: string;
  facetScores: Record<string, number>;
}

function buildArticleFeatures(
  canonicalArticle: Article,
  clusterArticles: Article[]
): ScoredArticleFeatures {
  // Combine title/abstract/body across all cluster language editions (especially TR & EN)
  // so classification is 100% consistent regardless of active UI language.
  const titleParts: string[] = [];
  const bodyParts: string[] = [];
  for (const a of clusterArticles) {
    for (const v of Object.values(a.title || {})) {
      if (v) titleParts.push(v);
    }
    for (const v of Object.values(a.subtitle || {})) {
      if (v) titleParts.push(v);
    }
    for (const v of Object.values(a.abstract || {})) {
      if (v) bodyParts.push(v);
    }
    for (const arr of Object.values(a.keyFindings || {})) {
      if (Array.isArray(arr)) bodyParts.push(arr.join(' '));
    }
    for (const arr of Object.values(a.contentParagraphs || {})) {
      if (Array.isArray(arr)) bodyParts.push(arr.slice(0, 6).join(' '));
    }
  }

  const titleNorm = normalizeForMatch(titleParts.join(' '));
  const bodyNorm = normalizeForMatch(bodyParts.join(' '));
  const catNorm = normalizeForMatch(canonicalArticle.category || '');
  const simType = (canonicalArticle.simulation?.type || '').toLowerCase();

  // Score Primary Topics (title weighs 5x, body 1x, category hint 2.5x, simulation hint 1.5x)
  let bestPrimaryKey = PRIMARY_TOPICS[0].key;
  let bestPrimaryScore = -1;
  for (const topic of PRIMARY_TOPICS) {
    let score = 0;
    for (const kw of topic.keywords) {
      const k = normalizeForMatch(kw);
      if (!k) continue;
      if (titleNorm.includes(k)) score += 6;
      if (bodyNorm.includes(k)) score += 1.5;
    }
    if (topic.categoryHints?.some((h) => catNorm.includes(normalizeForMatch(h)))) {
      score += 2.5;
    }
    if (topic.simHints?.includes(simType)) {
      score += 1.2;
    }
    if (score > bestPrimaryScore) {
      bestPrimaryScore = score;
      bestPrimaryKey = topic.key;
    }
  }

  // Score all Cross-Topic Facets (measuring what other topics each article touches upon!)
  const facetScores: Record<string, number> = {};
  for (const facet of CROSS_TOPIC_FACETS) {
    let score = 0;
    for (const kw of facet.keywords) {
      const k = normalizeForMatch(kw);
      if (!k) continue;
      if (titleNorm.includes(k)) score += 5;
      if (bodyNorm.includes(k)) score += 1.2;
    }
    if (score > 0) {
      facetScores[facet.key] = score;
    }
  }

  return {
    article: canonicalArticle,
    clusterArticleIds: clusterArticles.map((a) => a.id),
    titleNorm,
    bodyNorm,
    catNorm,
    simType,
    primaryTopicKey: bestPrimaryKey,
    facetScores,
  };
}

function buildDistinctiveFocusLabel(
  article: Article,
  language: LanguageCode,
  ui: TaxonomyUiStrings
): string {
  const title = getLocalizedText(article.title, language) || article.slug;
  const cleaned = title
    .replace(/[“”"«»?!.,;:()[\]]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = cleaned.split(' ').filter((w) => w.length >= 2);
  const snippet = words.slice(0, 5).join(' ');
  const ellipsis = words.length > 5 ? '…' : '';
  return `${ui.focusPrefix}: ${snippet}${ellipsis}`;
}

export function buildRecursiveArticleTaxonomy(
  articles: Article[],
  language: LanguageCode
): TaxonomyTreeResult {
  const ui = getTaxonomyUiStrings(language);
  const { clusters } = buildArticleWorkClusters(articles);

  // Pick one canonical Article object per work cluster in the active language
  const canonicalFeatures: ScoredArticleFeatures[] = clusters.map((cluster) => {
    const preferred =
      cluster.byLang[language] ||
      cluster.byLang.tr ||
      cluster.byLang.en ||
      cluster.articles[0];

    // Ensure sourceLang is populated for display safety
    const safePreferred: Article = preferred.sourceLang
      ? preferred
      : {
          ...preferred,
          sourceLang: detectEntrySourceLanguage(
            getLocalizedText(preferred.title, 'tr'),
            getLocalizedText(preferred.abstract, 'tr')
          ),
        };
    return buildArticleFeatures(safePreferred, cluster.articles);
  });

  const nodesById: Record<string, TaxonomyNode> = {};
  const facetByKey = new Map(CROSS_TOPIC_FACETS.map((f) => [f.key, f]));
  let maxDepth = 1;
  let totalNodes = 0;

  // Recursive sub-class splitter:
  // Keeps partitioning by unused touched-upon cross-topics until EVERY leaf has 1 article.
  const buildSubtree = (
    items: ScoredArticleFeatures[],
    nodeId: string,
    topicKey: string,
    label: string,
    description: string,
    depth: number,
    parentId: string | null,
    parentPathIds: string[],
    parentPathLabels: string[],
    usedFacetKeys: Set<string>
  ): TaxonomyNode => {
    const pathIds = [...parentPathIds, nodeId];
    const pathLabels = [...parentPathLabels, label];
    if (depth > maxDepth) maxDepth = depth;
    totalNodes += 1;

    const node: TaxonomyNode = {
      id: nodeId,
      topicKey,
      depth,
      label,
      description,
      parentId,
      pathIds,
      pathLabels,
      articleIds: items.map((it) => it.article.id),
      articles: items.map((it) => it.article),
      children: [],
      isSingleArticleLeaf: items.length <= 1,
    };

    nodesById[nodeId] = node;
    if (items.length <= 1) {
      return node;
    }

    // Attempt 1: Assign each article in `items` to its strongest UNUSED cross-topic facet
    const candidateFacets = CROSS_TOPIC_FACETS.filter((f) => !usedFacetKeys.has(f.key));
    const grouped = new Map<string, ScoredArticleFeatures[]>();
    const unmatched: ScoredArticleFeatures[] = [];

    for (const item of items) {
      let bestKey: string | null = null;
      let bestScore = 0;
      for (const f of candidateFacets) {
        const s = item.facetScores[f.key] || 0;
        if (s > bestScore) {
          bestScore = s;
          bestKey = f.key;
        }
      }
      if (bestKey) {
        const arr = grouped.get(bestKey) || [];
        arr.push(item);
        grouped.set(bestKey, arr);
      } else {
        unmatched.push(item);
      }
    }

    // If all matched items fell into a single facet (doesn't split them), try discriminating by secondary facets
    if (grouped.size === 1 && unmatched.length === 0) {
      const singleKey = Array.from(grouped.keys())[0];
      const nextUsed = new Set(usedFacetKeys);
      nextUsed.add(singleKey);

      // Re-group using remaining unused facets (skipping the uniform one so we find what differentiates them)
      const secondGrouped = new Map<string, ScoredArticleFeatures[]>();
      const secondUnmatched: ScoredArticleFeatures[] = [];
      for (const item of items) {
        let bestKey: string | null = null;
        let bestScore = 0;
        for (const f of CROSS_TOPIC_FACETS) {
          if (nextUsed.has(f.key)) continue;
          const s = item.facetScores[f.key] || 0;
          if (s > bestScore) {
            bestScore = s;
            bestKey = f.key;
          }
        }
        if (bestKey) {
          const arr = secondGrouped.get(bestKey) || [];
          arr.push(item);
          secondGrouped.set(bestKey, arr);
        } else {
          secondUnmatched.push(item);
        }
      }

      if (secondGrouped.size >= 2 || (secondGrouped.size === 1 && secondUnmatched.length > 0)) {
        grouped.clear();
        for (const [k, v] of secondGrouped.entries()) grouped.set(k, v);
        unmatched.push(...secondUnmatched);
        usedFacetKeys = nextUsed;
      }
    }

    const totalDistinctBuckets = grouped.size + (unmatched.length > 0 ? 1 : 0);

    // If cross-topic facets cleanly partition the node into >= 2 sub-classes, recurse!
    if (totalDistinctBuckets >= 2 && depth < 6) {
      const sortedEntries = Array.from(grouped.entries()).sort((a, b) => b[1].length - a[1].length);

      for (const [facetKey, bucketItems] of sortedEntries) {
        const def = facetByKey.get(facetKey)!;
        const childId = `${nodeId}__${facetKey}`;
        const nextUsed = new Set(usedFacetKeys);
        nextUsed.add(facetKey);
        const childNode = buildSubtree(
          bucketItems,
          childId,
          facetKey,
          getTopicLabel(def, language),
          getTopicDescription(def, language),
          depth + 1,
          nodeId,
          pathIds,
          pathLabels,
          nextUsed
        );
        node.children.push(childNode);
      }

      // If any articles had no further cross-topic keyword match, give each its own specific focus leaf
      if (unmatched.length === 1) {
        const item = unmatched[0];
        const focusLabel = buildDistinctiveFocusLabel(item.article, language, ui);
        const childNode = buildSubtree(
          [item],
          `${nodeId}__leaf_${item.article.id}`,
          `leaf-${item.article.id}`,
          focusLabel,
          getLocalizedText(item.article.subtitle, language) || getLocalizedText(item.article.abstract, language).slice(0, 140),
          depth + 1,
          nodeId,
          pathIds,
          pathLabels,
          usedFacetKeys
        );
        node.children.push(childNode);
      } else if (unmatched.length > 1) {
        for (const item of unmatched) {
          const focusLabel = buildDistinctiveFocusLabel(item.article, language, ui);
          const childNode = buildSubtree(
            [item],
            `${nodeId}__leaf_${item.article.id}`,
            `leaf-${item.article.id}`,
            focusLabel,
            getLocalizedText(item.article.subtitle, language) || getLocalizedText(item.article.abstract, language).slice(0, 140),
            depth + 1,
            nodeId,
            pathIds,
            pathLabels,
            usedFacetKeys
          );
          node.children.push(childNode);
        }
      }
      return node;
    }

    // Final fine-grained resolution: every remaining article in this tight sub-class becomes its own 1-article leaf class!
    for (const item of items) {
      const focusLabel = buildDistinctiveFocusLabel(item.article, language, ui);
      const childNode = buildSubtree(
        [item],
        `${nodeId}__leaf_${item.article.id}`,
        `leaf-${item.article.id}`,
        focusLabel,
        getLocalizedText(item.article.subtitle, language) || getLocalizedText(item.article.abstract, language).slice(0, 140),
        depth + 1,
        nodeId,
        pathIds,
        pathLabels,
        usedFacetKeys
      );
      node.children.push(childNode);
    }

    return node;
  };

  // Partition all canonical works into Level 1 Primary Main Topics
  const byPrimary = new Map<string, ScoredArticleFeatures[]>();
  for (const feat of canonicalFeatures) {
    const arr = byPrimary.get(feat.primaryTopicKey) || [];
    arr.push(feat);
    byPrimary.set(feat.primaryTopicKey, arr);
  }

  const roots: TaxonomyNode[] = [];
  for (const topic of PRIMARY_TOPICS) {
    const bucket = byPrimary.get(topic.key) || [];
    if (bucket.length === 0) continue;
    const rootNode = buildSubtree(
      bucket,
      `root__${topic.key}`,
      topic.key,
      getTopicLabel(topic, language),
      getTopicDescription(topic, language),
      1,
      null,
      [],
      [],
      new Set<string>()
    );
    roots.push(rootNode);
  }

  // Sort root topics by descending article count so the richest subjects appear first
  roots.sort((a, b) => b.articles.length - a.articles.length);

  // Build exact article placement index (mapping EVERY language edition of each work to its leaf & same-level peers!)
  const canonicalToClusterIds = new Map<string, string[]>();
  for (const f of canonicalFeatures) {
    canonicalToClusterIds.set(f.article.id, f.clusterArticleIds);
  }

  const placementByArticleId: Record<string, ArticleTaxonomyPlacement> = {};

  const indexLeafPlacements = (node: TaxonomyNode) => {
    if (node.isSingleArticleLeaf && node.articles.length === 1) {
      const art = node.articles[0];
      const pathNodes = node.pathIds.map((id) => nodesById[id]).filter(Boolean);

      // Immediate classification level containing sibling articles = parent node of this single-article leaf
      // (or the node itself if a root only had 1 article)
      const parentNode = node.parentId ? nodesById[node.parentId] : node;
      const sameLevelArticles = (parentNode?.articles || []).filter((peer) => peer.id !== art.id);

      // Broader ancestor level (grandparent) for optional broader peer exploration when immediate level has very few peers
      const grandParentNode = parentNode?.parentId ? nodesById[parentNode.parentId] : null;
      const sameLevelIds = new Set([art.id, ...sameLevelArticles.map((a) => a.id)]);
      const broaderLevelArticles = (grandParentNode?.articles || []).filter(
        (peer) => !sameLevelIds.has(peer.id)
      );

      const placement: ArticleTaxonomyPlacement = {
        articleId: art.id,
        canonicalArticleId: art.id,
        leafNodeId: node.id,
        pathNodes,
        sameLevelNodeId: parentNode?.id || node.id,
        sameLevelLabel: parentNode?.label || node.label,
        sameLevelDepth: parentNode?.depth || node.depth,
        sameLevelArticles,
        broaderLevelLabel: grandParentNode?.label || null,
        broaderLevelArticles,
      };

      placementByArticleId[art.id] = placement;
      // Map all sibling language editions of the same work cluster to the same placement
      const clusterIds = canonicalToClusterIds.get(art.id) || [];
      for (const cid of clusterIds) {
        placementByArticleId[cid] = {
          ...placement,
          articleId: cid,
        };
      }
      return;
    }

    for (const child of node.children) {
      indexLeafPlacements(child);
    }
  };

  for (const r of roots) {
    indexLeafPlacements(r);
  }

  return {
    roots,
    nodesById,
    placementByArticleId,
    maxDepth,
    totalNodes,
    totalDistinctWorks: canonicalFeatures.length,
  };
}
