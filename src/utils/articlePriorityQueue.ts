import type { Article, LanguageCode } from '../types';
import { getLocalizedArray, getLocalizedText } from '../i18n/translations';
import { buildArticleWorkClusters } from './articleLocale';
import type { TaxonomyTreeResult } from './recursiveTopicTaxonomy';

export type QueueStageKey = 'foundation' | 'core' | 'analysis' | 'extension' | 'synthesis';

export interface PriorityQueueItem {
  article: Article;
  articleId: string;
  priorityRank: number; // Equal for all items in the same step
  isCurrentArticle: boolean;
  similarityScore: number; // 0..100 conceptual proximity to current article (100 for self)
  foundationScore: number; // 0..100 pedagogical order score (lower = read earlier)
  sharedConcepts: string[];
  matchReasonTr: string;
  matchReasonEn: string;
}

export interface PriorityQueueStep {
  stepNumber: number; // 1..totalSteps
  priorityRank: number; // Equal priority rank shared by all items in this step
  stageKey: QueueStageKey;
  stageLabelTr: string;
  stageLabelEn: string;
  stageDescTr: string;
  stageDescEn: string;
  isEqualPriorityGroup: boolean;
  containsCurrentArticle: boolean;
  relativePosition: 'prerequisite' | 'current' | 'followup';
  items: PriorityQueueItem[];
}

export interface ArticlePriorityQueueResult {
  currentArticleId: string;
  currentStepNumber: number;
  totalSteps: number;
  totalQueueArticles: number;
  totalRelatedArticles: number;
  prerequisitesCount: number;
  sameStepPeersCount: number;
  followUpsCount: number;
  equalPriorityStepsCount: number;
  primaryConcepts: string[];
  steps: PriorityQueueStep[];
}

export interface CorpusPriorityQueueIndex {
  queueByArticleId: Record<string, ArticlePriorityQueueResult>;
  totalArticlesIndexed: number;
  averageQueueSize: number;
  totalEqualPrioritySteps: number;
}

interface ConceptRule {
  id: string;
  labelTr: string;
  labelEn: string;
  patterns: string[];
}

const CANONICAL_CONCEPTS: ConceptRule[] = [
  { id: 'quantum', labelTr: 'Kuantum Mekaniği', labelEn: 'Quantum Mechanics', patterns: ['kuantum', 'quantum', 'dalga fonksiyon', 'wavefunction', 'süperpozisyon', 'superposition', 'dolanıklık', 'entanglement', 'planck', 'heisenberg', 'schrödinger', 'schrodinger', 'qubit', 'kübit', 'foton', 'photon'] },
  { id: 'entropy', labelTr: 'Entropi & Termodinamik', labelEn: 'Entropy & Thermodynamics', patterns: ['entropi', 'entropy', 'termodinamik', 'thermodynamic', 'düzensizlik', 'disorder', 'boltzmann', 'ısı', 'heat', 'denge', 'equilibrium', 'negentropi', 'negentropy'] },
  { id: 'time', labelTr: 'Zaman & Nedensellik', labelEn: 'Time & Causality', patterns: ['zaman', 'time', 'zeit', 'temps', 'tiempo', 'nedensel', 'causal', 'kronoloj', 'chronolog', 'geçmiş', 'gelecek', 'future', 'past', 'ok', 'arrow of time', 'eşzamanlı', 'simultane'] },
  { id: 'determinism', labelTr: 'Determinizm & Kader', labelEn: 'Determinism & Destiny', patterns: ['determini', 'kader', 'destiny', 'fate', 'özgür irade', 'free will', 'irade', 'rastgele', 'random', 'olasılık', 'probabilit', 'kaos', 'chaos', 'laplace'] },
  { id: 'consciousness', labelTr: 'Bilinç & Zihin Felsefesi', labelEn: 'Consciousness & Mind', patterns: ['bilinç', 'conscious', 'zihin', 'mind', 'qualia', 'öznel', 'subjectiv', 'farkındalık', 'awareness', 'algı', 'perception', 'deneyim', 'experience', 'benlik', 'self', 'ruh', 'soul', 'nöro', 'neuro', 'beyin', 'brain'] },
  { id: 'information', labelTr: 'Bilgi Teorisi & Hesaplama', labelEn: 'Information & Computation', patterns: ['bilgi', 'information', 'veri', 'data', 'shannon', 'bit', 'algoritm', 'algorithm', 'hesaplama', 'comput', 'kod', 'code', 'simülasyon', 'simulation', 'dijital', 'digital', 'sibernetik', 'cybernetic'] },
  { id: 'cosmos', labelTr: 'Kozmoloji & Uzay-Zaman', labelEn: 'Cosmology & Spacetime', patterns: ['evren', 'universe', 'kozmo', 'cosmo', 'uzay', 'space', 'görelilik', 'relativit', 'einstein', 'kütleçekim', 'yerçekim', 'gravit', 'karadelik', 'black hole', 'big bang', 'büyük patlama', 'karanlık madde', 'dark matter', 'karanlık enerji', 'dark energy', 'astro'] },
  { id: 'holography', labelTr: 'Holografik İlke & Işınlanma', labelEn: 'Holographic Principle', patterns: ['hologra', 'ışınlanma', 'teleport', 'sınır yüzeyi', 'boundary', 'ads/cft', 'bekenstein', 'hawking', 'olay ufku', 'event horizon', 'optik', 'optic', 'girişim', 'interference', 'lazer', 'laser'] },
  { id: 'ai', labelTr: 'Yapay Zeka & Robotik', labelEn: 'AI & Robotics', patterns: ['yapay zeka', 'artificial intelligence', 'otonom', 'autonom', 'robot', 'makine öğren', 'machine learning', 'sinir ağ', 'neural', 'bilişsel ikiz', 'digital twin', 'turing', 'tekillik', 'singularity'] },
  { id: 'epistemology', labelTr: 'Epistemoloji & Bilim Felsefesi', labelEn: 'Epistemology & Philosophy of Science', patterns: ['epistemoloj', 'epistemolog', 'hakikat', 'truth', 'gerçeklik', 'realit', 'gözlemci', 'observer', 'ölçüm', 'measurement', 'deney', 'experiment', 'bilimsel yöntem', 'scientific method', 'yanlışlanabilir', 'falsifi', 'paradigma', 'paradigm', 'kuşku', 'skeptic', 'mantık', 'logic', 'akıl', 'reason'] },
  { id: 'ontology', labelTr: 'Ontoloji & Varoluş', labelEn: 'Ontology & Existence', patterns: ['ontoloj', 'ontolog', 'varoluş', 'exist', 'varlık', 'being', 'hiçlik', 'nothingness', 'metafizik', 'metaphysic', 'töz', 'substance', 'gerçek', 'real', 'anlam', 'meaning', 'amaç', 'purpose', 'teleoloj', 'teleolog'] },
  { id: 'theology', labelTr: 'Teoloji & Yaratıcı Felsefesi', labelEn: 'Philosophy of Creation & Theology', patterns: ['yaratıcı', 'creator', 'tanrı', 'allah', 'god', 'islam', 'din', 'relig', 'inanç', 'faith', 'teoloj', 'theolog', 'ilahi', 'divine', 'vahiy', 'revelation', 'ahlak', 'moral', 'manevi', 'spiritual'] },
  { id: 'evolution', labelTr: 'Evrim & Biyoloji', labelEn: 'Evolution & Biology', patterns: ['evrim', 'evolution', 'biyoloj', 'biolog', 'genetik', 'genetic', 'dna', 'yaşam', 'life', 'canlı', 'organism', 'hücre', 'cell', 'ekoloji', 'ecolog', 'doğa', 'nature', 'adaptasyon', 'adaptation', 'darwin'] },
  { id: 'mathematics', labelTr: 'Matematik & Geometri', labelEn: 'Mathematics & Geometry', patterns: ['matematik', 'mathemat', 'geometr', 'denklem', 'equation', 'formül', 'formula', 'fraktal', 'fractal', 'simetri', 'symmetr', 'boyut', 'dimension', 'sonsuz', 'infinit', 'gödel', 'godel', 'aksiyom', 'axiom', 'topoloji', 'topolog'] },
  { id: 'society', labelTr: 'Toplum, Etik & Medeniyet', labelEn: 'Society, Ethics & Civilization', patterns: ['toplum', 'societ', 'medeniyet', 'civilization', 'etik', 'ethic', 'adalet', 'justice', 'hukuk', 'law', 'kültür', 'culture', 'tarih', 'histor', 'ekonomi', 'econom', 'eğitim', 'education', 'insanlık', 'humanity', 'dil', 'language', 'iletişim', 'communication'] },
  { id: 'energy', labelTr: 'Enerji, Madde & Alanlar', labelEn: 'Energy, Matter & Fields', patterns: ['enerji', 'energy', 'madde', 'matter', 'atom', 'parçacık', 'particle', 'elektromanyetik', 'electromagnetic', 'ışık', 'light', 'alan', 'field', 'kuvvet', 'force', 'kütle', 'mass', 'hız', 'velocity', 'spektrum', 'spectrum'] },
];

const CONCEPT_BY_ID = new Map(CANONICAL_CONCEPTS.map((c) => [c.id, c]));

const STOP_WORDS = new Set([
  'bir', 've', 'ile', 'için', 'olan', 'olarak', 'gibi', 'daha', 'değil', 'ancak', 'fakat', 'üzerine',
  'nedir', 'neden', 'kadar', 'veya', 'ama', 'her', 'tüm', 'bu', 'şu', 'çok', 'az', 'nasıl', 'hangi',
  'ise', 'hem', 'ya', 'da', 'de', 'ki', 'mi', 'mı', 'mu', 'mü', 'en', 'olanlar', 'olduğu', 'üzere',
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'about', 'between', 'what', 'when',
  'where', 'which', 'their', 'there', 'have', 'been', 'will', 'would', 'could', 'should', 'through',
  'does', 'more', 'than', 'only', 'also', 'such', 'over', 'some', 'very', 'just', 'most', 'your',
  'der', 'die', 'das', 'und', 'ein', 'eine', 'les', 'des', 'une', 'pour', 'dans', 'que', 'con', 'los', 'las',
]);

const FOUNDATIONAL_CUES = [
  'nedir', 'köken', 'temel', 'başlangıç', 'giriş', 'ilke', 'doğası', 'tanım', 'kavram', 'nasıl', 'neden',
  'what is', 'origin', 'foundation', 'basic', 'principle', 'introduction', 'nature of', 'why', 'how',
  'definition', 'first', 'core', 'fundamental', 'beginning', 'essence', 'özü', 'anlamak', 'understand',
];

const ADVANCED_CUES = [
  'paradoks', 'ileri', 'birleşik', 'sentez', 'gelecek', 'sınır', 'sonuç', 'ötesi', 'maliyet', 'karmaşık',
  'paradox', 'advanced', 'unified', 'synthesis', 'future', 'limit', 'beyond', 'consequence', 'implication',
  'complex', 'architecture', 'unified theory', 'paradigm', 'hyper', 'meta', 'ultimate', 'nihai', 'uzantı',
];

interface StageMeta {
  key: QueueStageKey;
  labelTr: string;
  labelEn: string;
  descTr: string;
  descEn: string;
}

const STAGE_TEMPLATES: Record<number, StageMeta[]> = {
  3: [
    {
      key: 'foundation',
      labelTr: 'Temel Kavramlar ve Önkoşullar',
      labelEn: 'Foundational Concepts & Prerequisites',
      descTr: 'Konunun kavramsal zeminini ve temel ilkelerini kuran başlangıç okumaları.',
      descEn: 'Introductory essays establishing the conceptual groundwork and core principles.',
    },
    {
      key: 'analysis',
      labelTr: 'Çekirdek İnceleme ve Bağlantılar',
      labelEn: 'Core Theoretical Analysis & Bridges',
      descTr: 'Temel ilkeleri derinleştirip ilişkili mekanizmaları karşılaştıran ana metinler.',
      descEn: 'Core works deepening the foundational principles and connecting related mechanisms.',
    },
    {
      key: 'synthesis',
      labelTr: 'İleri Düzey Uzantılar ve Üst Sentez',
      labelEn: 'Advanced Implications & Synthesis',
      descTr: 'Konuyu daha geniş bilimsel ve felsefi sonuçlara taşıyan ileri okumalar.',
      descEn: 'Advanced synthesis essays extending the topic to broader scientific and philosophical horizons.',
    },
  ],
  4: [
    {
      key: 'foundation',
      labelTr: 'Temel Kavramlar ve Başlangıç',
      labelEn: 'Foundational Concepts & Entry Point',
      descTr: 'Konuya girerken ilk kavranması gereken temel tanımlar ve kurucu ilkeler.',
      descEn: 'Core definitions and founding principles recommended as the first step.',
    },
    {
      key: 'core',
      labelTr: 'Kuramsal Çekirdek ve Mekanizmalar',
      labelEn: 'Theoretical Core & Mechanisms',
      descTr: 'Temel ilkelerin nasıl işlediğini ve hangi yasalarla bağlandığını inceleyen metinler.',
      descEn: 'Essays detailing how the core principles operate and interlock.',
    },
    {
      key: 'extension',
      labelTr: 'Derinleştirici Analiz ve Karşılaştırma',
      labelEn: 'Deep Analysis & Cross-Domain Bridges',
      descTr: 'Kavramları farklı disiplinler, paradokslar ve modeller üzerinden sınayan çalışmalar.',
      descEn: 'Works testing concepts across adjacent disciplines, paradoxes, and formal models.',
    },
    {
      key: 'synthesis',
      labelTr: 'Üst Sentez ve İleri Sonuçlar',
      labelEn: 'Grand Synthesis & Future Implications',
      descTr: 'Tüm önkoşul kavramları birleştiren ileri düzey bütüncül değerlendirmeler.',
      descEn: 'Integrative advanced studies uniting all preceding conceptual building blocks.',
    },
  ],
  5: [
    {
      key: 'foundation',
      labelTr: 'Temel Kavramlar ve Kavramsal Zemin',
      labelEn: 'Foundational Concepts & Groundwork',
      descTr: 'Konunun anlaşılması için ilk sırada okunması önerilen kurucu metinler.',
      descEn: 'Founding works recommended first to establish essential conceptual clarity.',
    },
    {
      key: 'core',
      labelTr: 'Kuramsal Çekirdek ve İlkeler',
      labelEn: 'Theoretical Core & Principles',
      descTr: 'Temel kavramları kuramsal çerçeveye oturtan ana yapı taşları.',
      descEn: 'Core theoretical pillars framing the central mechanisms of the subject.',
    },
    {
      key: 'analysis',
      labelTr: 'Derinleştirici Analiz ve Odak Mekanizmalar',
      labelEn: 'Focused Analysis & Mechanisms',
      descTr: 'Konunun kritik düğüm noktalarını ve kavramsal ilişkilerini ayrıştıran incelemeler.',
      descEn: 'Focused investigations unpacking critical mechanisms and conceptual links.',
    },
    {
      key: 'extension',
      labelTr: 'Disiplinlerarası Uzantılar ve Paradokslar',
      labelEn: 'Cross-Domain Extensions & Paradoxes',
      descTr: 'Konuyu komşu bilim ve felsefe alanlarıyla kesiştiren ileri düzey metinler.',
      descEn: 'Advanced bridges connecting the topic with adjacent scientific and philosophical domains.',
    },
    {
      key: 'synthesis',
      labelTr: 'Üst Sentez ve Bütüncül Ufuk',
      labelEn: 'Grand Synthesis & Integrative Horizon',
      descTr: 'Önceki tüm adımların birikimiyle okunması önerilen bütüncül sonuç çalışmaları.',
      descEn: 'Integrative concluding works best read after completing the preceding steps.',
    },
  ],
};

interface ArticleFeatures {
  article: Article;
  canonicalWorkKey: string;
  titleText: string;
  abstractText: string;
  combinedLower: string;
  titleConcepts: Set<string>;
  allConcepts: Set<string>;
  tokens: Set<string>;
  tokenWeights: Map<string, number>;
  taxonomyPathIds: Set<string>;
  taxonomyDepth: number;
  sameLevelNodeId: string;
  baseFoundationRaw: number; // lower = more foundational (read earlier)
  publishedTimestamp: number;
}

function normalizeForMatch(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s/]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractWeightedTokens(title: string, abstract: string, bodyExcerpt: string): Map<string, number> {
  const weights = new Map<string, number>();
  const addTokens = (text: string, weight: number) => {
    const words = normalizeForMatch(text).split(' ');
    for (const w of words) {
      if (w.length < 4 || STOP_WORDS.has(w) || /^\d+$/.test(w)) continue;
      // Mild stemming (first 7 chars for long words) to bridge Turkish suffixes cleanly
      const stem = w.length > 7 ? w.slice(0, 7) : w;
      weights.set(stem, (weights.get(stem) || 0) + weight);
    }
  };
  addTokens(title, 3.0);
  addTokens(abstract, 1.8);
  addTokens(bodyExcerpt, 0.8);
  return weights;
}

function detectConcepts(textLower: string): Set<string> {
  const found = new Set<string>();
  for (const rule of CANONICAL_CONCEPTS) {
    for (const pattern of rule.patterns) {
      if (textLower.includes(pattern)) {
        found.add(rule.id);
        break;
      }
    }
  }
  return found;
}

function computeBaseFoundationScore(
  titleLower: string,
  abstractLower: string,
  allConcepts: Set<string>,
  taxonomyDepth: number,
  readTimeMinutes: number
): number {
  let score = 46;

  // 1. Introductory/foundational vs advanced/synthesis linguistic markers
  let foundHits = 0;
  for (const cue of FOUNDATIONAL_CUES) {
    if (titleLower.includes(cue)) foundHits += 2;
    else if (abstractLower.includes(cue)) foundHits += 1;
  }
  let advHits = 0;
  for (const cue of ADVANCED_CUES) {
    if (titleLower.includes(cue)) advHits += 2;
    else if (abstractLower.includes(cue)) advHits += 1;
  }
  score -= Math.min(20, foundHits * 4.5);
  score += Math.min(22, advHits * 5.0);

  // 2. Number of distinct conceptual domains bridged (fewer focused concepts = foundational; multi-domain = synthesis)
  const conceptBreadth = Math.min(8, allConcepts.size);
  score += (conceptBreadth - 2.5) * 3.2;

  // 3. Taxonomy specialization depth (shallower branch = more foundational; deeper sub-branch = specialized)
  score += (Math.min(5, Math.max(1, taxonomyDepth)) - 2) * 4.5;

  // 4. Reading density / monograph length
  const minutes = Math.max(2, Math.min(25, Number(readTimeMinutes) || 6));
  score += (minutes - 6) * 0.9;

  return Math.max(5, Math.min(95, score));
}

function buildFeatureMap(
  articles: Article[],
  taxonomyTree?: TaxonomyTreeResult
): {
  featuresById: Map<string, ArticleFeatures>;
  canonicalIdByArticleId: Map<string, string>;
  workGroupByCanonicalId: Map<string, Article[]>;
  idfByToken: Map<string, number>;
} {
  const clusters = buildArticleWorkClusters(articles);
  const canonicalIdByArticleId = new Map<string, string>();
  const workGroupByCanonicalId = new Map<string, Article[]>();

  for (const art of articles) {
    const cluster = clusters.clusterByArticleId[art.id];
    const canonicalKey = cluster ? cluster.clusterId : art.id;
    canonicalIdByArticleId.set(art.id, canonicalKey);
    const group = workGroupByCanonicalId.get(canonicalKey) || [];
    group.push(art);
    workGroupByCanonicalId.set(canonicalKey, group);
  }

  const featuresById = new Map<string, ArticleFeatures>();
  const docFreq = new Map<string, number>();

  for (const art of articles) {
    const trTitle = getLocalizedText(art.title, 'tr');
    const enTitle = getLocalizedText(art.title, 'en');
    const trAbs = getLocalizedText(art.abstract, 'tr');
    const enAbs = getLocalizedText(art.abstract, 'en');
    const trBody = getLocalizedArray(art.contentParagraphs, 'tr').slice(0, 2).join(' ');
    const findings = getLocalizedArray(art.keyFindings, 'tr').slice(0, 3).join(' ');

    const titleText = `${trTitle} ${enTitle}`.trim();
    const abstractText = `${trAbs} ${enAbs}`.trim();
    const bodyExcerpt = `${findings} ${trBody}`.slice(0, 900);
    const titleLower = normalizeForMatch(titleText);
    const abstractLower = normalizeForMatch(abstractText);
    const combinedLower = normalizeForMatch(
      `${titleText} ${abstractText} ${bodyExcerpt} ${art.category || ''} ${art.simulation?.type || ''}`
    );

    const titleConcepts = detectConcepts(`${titleLower} ${art.category?.toLowerCase() || ''}`);
    const allConcepts = detectConcepts(combinedLower);
    const tokenWeights = extractWeightedTokens(titleText, abstractText, bodyExcerpt);
    const tokens = new Set(tokenWeights.keys());

    for (const tok of tokens) {
      docFreq.set(tok, (docFreq.get(tok) || 0) + 1);
    }

    const placement = taxonomyTree?.placementByArticleId?.[art.id];
    const taxonomyPathIds = new Set<string>(
      placement ? placement.pathNodes.map((n) => n.id) : []
    );
    const taxonomyDepth = placement ? placement.sameLevelDepth : 2;
    const sameLevelNodeId = placement ? placement.sameLevelNodeId : art.category || 'general';

    const publishedTs = Date.parse(art.publishedAt || '2025-01-01') || 0;
    const baseFoundationRaw = computeBaseFoundationScore(
      titleLower,
      abstractLower,
      allConcepts,
      taxonomyDepth,
      art.readTimeMinutes
    );

    featuresById.set(art.id, {
      article: art,
      canonicalWorkKey: canonicalIdByArticleId.get(art.id) || art.id,
      titleText,
      abstractText,
      combinedLower,
      titleConcepts,
      allConcepts,
      tokens,
      tokenWeights,
      taxonomyPathIds,
      taxonomyDepth,
      sameLevelNodeId,
      baseFoundationRaw,
      publishedTimestamp: publishedTs,
    });
  }

  const totalDocs = Math.max(1, articles.length);
  const idfByToken = new Map<string, number>();
  for (const [tok, df] of docFreq.entries()) {
    idfByToken.set(tok, Math.log(1 + totalDocs / (1 + df)));
  }

  return { featuresById, canonicalIdByArticleId, workGroupByCanonicalId, idfByToken };
}

function computePairwiseAffinity(
  a: ArticleFeatures,
  b: ArticleFeatures,
  idfByToken: Map<string, number>
): {
  score: number;
  sharedConceptIds: string[];
  sameTaxonomyLeaf: boolean;
  sharedTaxonomyDepth: number;
} {
  // 1. Canonical scientific/philosophical concept overlap
  const sharedConceptIds: string[] = [];
  let titleConceptOverlap = 0;
  for (const cid of a.allConcepts) {
    if (b.allConcepts.has(cid)) {
      sharedConceptIds.push(cid);
      if (a.titleConcepts.has(cid) || b.titleConcepts.has(cid)) {
        titleConceptOverlap += 1;
      }
    }
  }

  const conceptUnionSize = Math.max(
    1,
    a.allConcepts.size + b.allConcepts.size - sharedConceptIds.length
  );
  const conceptJaccard = sharedConceptIds.length / conceptUnionSize;

  // 2. IDF-weighted lexical cosine similarity
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const [tok, wA] of a.tokenWeights.entries()) {
    const idf = idfByToken.get(tok) || 1;
    const valA = wA * idf;
    normA += valA * valA;
    const wB = b.tokenWeights.get(tok);
    if (wB) {
      dot += valA * (wB * idf);
    }
  }
  for (const [tok, wB] of b.tokenWeights.entries()) {
    const idf = idfByToken.get(tok) || 1;
    const valB = wB * idf;
    normB += valB * valB;
  }
  const lexicalCosine = normA > 0 && normB > 0 ? dot / (Math.sqrt(normA) * Math.sqrt(normB)) : 0;

  // 3. Taxonomy hierarchy & discipline alignment
  let sharedTaxonomyDepth = 0;
  for (const nodeId of a.taxonomyPathIds) {
    if (b.taxonomyPathIds.has(nodeId)) sharedTaxonomyDepth += 1;
  }
  const sameTaxonomyLeaf =
    Boolean(a.sameLevelNodeId) && a.sameLevelNodeId === b.sameLevelNodeId;
  const sameCategory =
    Boolean(a.article.category) && a.article.category === b.article.category;
  const sameSimType =
    Boolean(a.article.simulation?.type) &&
    a.article.simulation?.type === b.article.simulation?.type;

  // Composite conceptual proximity score (0..100)
  const rawScore =
    conceptJaccard * 34 +
    Math.min(24, sharedConceptIds.length * 7 + titleConceptOverlap * 4) +
    lexicalCosine * 48 +
    (sameTaxonomyLeaf ? 22 : sharedTaxonomyDepth * 6) +
    (sameCategory ? 10 : 0) +
    (sameSimType ? 6 : 0);

  return {
    score: Math.min(99, Math.round(rawScore)),
    sharedConceptIds,
    sameTaxonomyLeaf,
    sharedTaxonomyDepth,
  };
}

/**
 * Builds deterministic conceptual understanding Priority Queues for ALL articles in the corpus.
 * - Matches each article with ALL conceptually related distinct works.
 * - Orders them according to pedagogical prerequisite & comprehension sequence.
 * - Groups articles with equal pedagogical priority side-by-side at the exact same queue step.
 */
export function buildCorpusPriorityQueueIndex(
  articles: Article[],
  taxonomyTree?: TaxonomyTreeResult,
  displayLanguage: LanguageCode = 'tr'
): CorpusPriorityQueueIndex {
  if (!articles.length) {
    return {
      queueByArticleId: {},
      totalArticlesIndexed: 0,
      averageQueueSize: 0,
      totalEqualPrioritySteps: 0,
    };
  }

  const { featuresById, canonicalIdByArticleId, workGroupByCanonicalId, idfByToken } =
    buildFeatureMap(articles, taxonomyTree);

  // Choose one representative article per distinct work (preferring active displayLanguage when available)
  const distinctWorkIds = Array.from(workGroupByCanonicalId.keys());
  const repFeatureByWork = new Map<string, ArticleFeatures>();
  for (const workKey of distinctWorkIds) {
    const group = workGroupByCanonicalId.get(workKey) || [];
    const preferred =
      group.find((g) => g.sourceLang === displayLanguage) ||
      group.find((g) => g.id === workKey) ||
      group[0];
    if (preferred) {
      const feat = featuresById.get(preferred.id);
      if (feat) repFeatureByWork.set(workKey, feat);
    }
  }

  // Precompute symmetric affinity matrix across distinct works (fast: ~150-320 works -> <15ms)
  const workKeys = Array.from(repFeatureByWork.keys());
  const affinityMap = new Map<
    string,
    Map<
      string,
      {
        score: number;
        sharedConceptIds: string[];
        sameTaxonomyLeaf: boolean;
        sharedTaxonomyDepth: number;
      }
    >
  >();
  for (const wk of workKeys) {
    affinityMap.set(wk, new Map());
  }

  for (let i = 0; i < workKeys.length; i += 1) {
    const wkA = workKeys[i];
    const featA = repFeatureByWork.get(wkA)!;
    for (let j = i + 1; j < workKeys.length; j += 1) {
      const wkB = workKeys[j];
      const featB = repFeatureByWork.get(wkB)!;
      const aff = computePairwiseAffinity(featA, featB, idfByToken);
      affinityMap.get(wkA)!.set(wkB, aff);
      affinityMap.get(wkB)!.set(wkA, aff);
    }
  }

  // Build queue per canonical work, then map every article ID (including sibling translations) to its exact queue
  const queueByWorkKey = new Map<string, ArticlePriorityQueueResult>();

  for (const anchorWorkKey of workKeys) {
    const anchorFeat = repFeatureByWork.get(anchorWorkKey)!;
    const anchorAffinities = affinityMap.get(anchorWorkKey)!;

    // 1. Collect ALL meaningfully related distinct works
    const rankedCandidates = workKeys
      .filter((wk) => wk !== anchorWorkKey)
      .map((wk) => ({
        workKey: wk,
        feat: repFeatureByWork.get(wk)!,
        aff: anchorAffinities.get(wk)!,
      }))
      .sort((a, b) => b.aff.score - a.aff.score);

    // Primary inclusion: every strongly/meaningfully related article (same taxonomy leaf OR strong concept+lexical affinity >= 36)
    const matched = rankedCandidates.filter(
      (c) =>
        c.aff.sameTaxonomyLeaf ||
        c.aff.score >= 38 ||
        (c.aff.sharedConceptIds.length >= 2 && c.aff.score >= 30)
    );

    // Ensure every article has at least 5 related works (so queues are never sparse) and keep all strong matches up to 24
    // (or all exact-same-leaf matches if more) so every related work is displayed cleanly without noise from unrelated topics.
    const selectedPool =
      matched.length >= 5
        ? matched.slice(0, Math.max(24, matched.filter((m) => m.aff.sameTaxonomyLeaf || m.aff.score >= 52).length))
        : rankedCandidates.slice(0, Math.min(8, rankedCandidates.length));

    // Full neighborhood = anchor + all matched related works
    const neighborhood: Array<{
      workKey: string;
      feat: ArticleFeatures;
      similarityScore: number;
      sharedConceptIds: string[];
      sameTaxonomyLeaf: boolean;
    }> = [
      {
        workKey: anchorWorkKey,
        feat: anchorFeat,
        similarityScore: 100,
        sharedConceptIds: Array.from(anchorFeat.allConcepts),
        sameTaxonomyLeaf: true,
      },
      ...selectedPool.map((c) => ({
        workKey: c.workKey,
        feat: c.feat,
        similarityScore: Math.max(15, c.aff.score),
        sharedConceptIds: c.aff.sharedConceptIds,
        sameTaxonomyLeaf: c.aff.sameTaxonomyLeaf,
      })),
    ];

    // 2. Compute local pedagogical comprehension depth inside this exact neighborhood:
    //    - Articles whose core title concepts are referenced by many peers act as conceptual foundations (earlier).
    //    - Directed prerequisite links u -> v: u covers a focused subset of v's concepts & has lower base complexity.
    const localFoundationScores = new Map<string, number>();
    const prereqInDegree = new Map<string, number>();
    const prereqOutEdges = new Map<string, string[]>();

    for (const node of neighborhood) {
      prereqInDegree.set(node.workKey, 0);
      prereqOutEdges.set(node.workKey, []);
    }

    for (const nodeU of neighborhood) {
      let supportsPeersCount = 0;
      for (const nodeV of neighborhood) {
        if (nodeU.workKey === nodeV.workKey) continue;
        const uCore = nodeU.feat.titleConcepts.size > 0 ? nodeU.feat.titleConcepts : nodeU.feat.allConcepts;
        if (uCore.size === 0) continue;
        let coveredInV = 0;
        for (const cid of uCore) {
          if (nodeV.feat.allConcepts.has(cid)) coveredInV += 1;
        }
        const coverageRatio = coveredInV / uCore.size;
        if (coverageRatio >= 0.5 && nodeV.feat.allConcepts.size >= nodeU.feat.allConcepts.size) {
          supportsPeersCount += 1;
          // Directed prerequisite edge u -> v when u is strictly more foundational than v
          if (
            nodeU.feat.baseFoundationRaw + 5 < nodeV.feat.baseFoundationRaw ||
            (nodeU.feat.taxonomyDepth < nodeV.feat.taxonomyDepth &&
              nodeU.feat.baseFoundationRaw <= nodeV.feat.baseFoundationRaw + 2)
          ) {
            prereqOutEdges.get(nodeU.workKey)!.push(nodeV.workKey);
            prereqInDegree.set(nodeV.workKey, (prereqInDegree.get(nodeV.workKey) || 0) + 1);
          }
        }
      }

      // Higher peer conceptual support => more foundational (pull score lower)
      const centralityBonus = Math.min(14, (supportsPeersCount / Math.max(1, neighborhood.length - 1)) * 16);
      const rawAdjusted = Math.max(4, Math.min(96, nodeU.feat.baseFoundationRaw - centralityBonus));
      localFoundationScores.set(nodeU.workKey, rawAdjusted);
    }

    // 3. Cycle-safe topological longest-path layering over directed prerequisite edges
    const topoLayer = new Map<string, number>();
    const inDegCopy = new Map(prereqInDegree);
    const queue: string[] = [];
    for (const node of neighborhood) {
      topoLayer.set(node.workKey, 0);
      if ((inDegCopy.get(node.workKey) || 0) === 0) {
        queue.push(node.workKey);
      }
    }
    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      const layerU = topoLayer.get(u) || 0;
      for (const v of prereqOutEdges.get(u) || []) {
        if (layerU + 1 > (topoLayer.get(v) || 0)) {
          topoLayer.set(v, layerU + 1);
        }
        const nextDeg = (inDegCopy.get(v) || 1) - 1;
        inDegCopy.set(v, nextDeg);
        if (nextDeg === 0) queue.push(v);
      }
    }

    const maxTopoLayer = Math.max(1, ...Array.from(topoLayer.values()));

    // Combined pedagogical progression score (0..100, lower = earlier priority step)
    const scoredNodes = neighborhood.map((node) => {
      const fScore = localFoundationScores.get(node.workKey) || 50;
      const tNorm = ((topoLayer.get(node.workKey) || 0) / maxTopoLayer) * 100;
      // Blend 68% pedagogical complexity/centrality + 32% topological prerequisite depth
      const compositeOrder = Math.round(fScore * 0.68 + tNorm * 0.32);
      return {
        ...node,
        foundationScore: Math.max(1, Math.min(99, compositeOrder)),
      };
    });

    // 4. Quantize into 3..5 comprehension priority steps so peers with close pedagogical depth share EQUAL priority!
    const targetStepsCount =
      scoredNodes.length >= 11 ? 5 : scoredNodes.length >= 7 ? 4 : 3;

    const minOrder = Math.min(...scoredNodes.map((n) => n.foundationScore));
    const maxOrder = Math.max(...scoredNodes.map((n) => n.foundationScore));
    const span = Math.max(1, maxOrder - minOrder);

    const rawBuckets: Array<typeof scoredNodes> = Array.from({ length: targetStepsCount }, () => []);

    for (const node of scoredNodes) {
      let bucketIdx: number;
      if (maxOrder === minOrder) {
        // Fallback deterministic distribution by reading time + taxonomy depth when all scores tie
        const tieRank = (node.feat.taxonomyDepth * 10 + node.feat.article.readTimeMinutes) % targetStepsCount;
        bucketIdx = tieRank;
      } else {
        const normalized = (node.foundationScore - minOrder) / span; // 0..1
        bucketIdx = Math.min(targetStepsCount - 1, Math.floor(normalized * targetStepsCount));
      }
      rawBuckets[bucketIdx].push(node);
    }

    // Remove empty buckets and re-index contiguous steps 1..M
    const nonEmptyBuckets = rawBuckets.filter((b) => b.length > 0);
    const totalSteps = nonEmptyBuckets.length;
    const templateList =
      STAGE_TEMPLATES[totalSteps] ||
      STAGE_TEMPLATES[Math.min(5, Math.max(3, totalSteps))] ||
      STAGE_TEMPLATES[3];

    let currentStepNumber = 1;
    nonEmptyBuckets.forEach((bucket, idx) => {
      if (bucket.some((n) => n.workKey === anchorWorkKey)) {
        currentStepNumber = idx + 1;
      }
    });

    const steps: PriorityQueueStep[] = nonEmptyBuckets.map((bucket, idx) => {
      const stepNumber = idx + 1;
      const stageMeta =
        templateList[Math.min(templateList.length - 1, idx)] || templateList[0];

      // Within an equal-priority step, show current article first (for instant visual recognition),
      // then peers sorted cleanly by conceptual proximity (all holding the EXACT same priorityRank!)
      const sortedItems = [...bucket].sort((x, y) => {
        if (x.workKey === anchorWorkKey) return -1;
        if (y.workKey === anchorWorkKey) return 1;
        return y.similarityScore - x.similarityScore;
      });

      const items: PriorityQueueItem[] = sortedItems.map((entry) => {
        const isCurrent = entry.workKey === anchorWorkKey;
        const sharedLabelsTr = entry.sharedConceptIds
          .slice(0, 4)
          .map((cid) => CONCEPT_BY_ID.get(cid)?.labelTr || cid);
        const sharedLabelsEn = entry.sharedConceptIds
          .slice(0, 4)
          .map((cid) => CONCEPT_BY_ID.get(cid)?.labelEn || cid);

        const sharedConcepts =
          displayLanguage === 'tr'
            ? sharedLabelsTr.length > 0
              ? sharedLabelsTr
              : [entry.feat.article.category]
            : sharedLabelsEn.length > 0
              ? sharedLabelsEn
              : [entry.feat.article.category];

        const relPos =
          stepNumber < currentStepNumber
            ? 'prerequisite'
            : stepNumber === currentStepNumber
              ? 'current'
              : 'followup';

        const matchReasonTr = isCurrent
          ? `Şu an incelediğiniz makale (Kuyrukta Adım ${stepNumber}/${totalSteps} · Öncelik #${stepNumber}).`
          : relPos === 'prerequisite'
            ? `Bu makaleyi kavramadan önce ${sharedLabelsTr[0] || entry.feat.article.category} temelini kuran önkoşul okuma.`
            : relPos === 'current'
              ? `Aktif makale ile aynı kavramsal düzeyde ve eşit öncelikte (${stepNumber}. adım) paralel okuma.`
              : `Aktif makalenin üzerine ${sharedLabelsTr[0] || entry.feat.article.category} ekseninde yeni çıkarımlar ekleyen ileri adım.`;

        const matchReasonEn = isCurrent
          ? `Currently opened article (Step ${stepNumber}/${totalSteps} in queue · Priority #${stepNumber}).`
          : relPos === 'prerequisite'
            ? `Prerequisite reading building the ${sharedLabelsEn[0] || entry.feat.article.category} foundation before this essay.`
            : relPos === 'current'
              ? `Parallel equal-priority peer at Step ${stepNumber}, sharing the same conceptual depth.`
              : `Follow-up study extending this essay along ${sharedLabelsEn[0] || entry.feat.article.category}.`;

        return {
          article: entry.feat.article,
          articleId: entry.feat.article.id,
          priorityRank: stepNumber,
          isCurrentArticle: isCurrent,
          similarityScore: entry.similarityScore,
          foundationScore: entry.foundationScore,
          sharedConcepts,
          matchReasonTr,
          matchReasonEn,
        };
      });

      return {
        stepNumber,
        priorityRank: stepNumber,
        stageKey: stageMeta.key,
        stageLabelTr: stageMeta.labelTr,
        stageLabelEn: stageMeta.labelEn,
        stageDescTr: stageMeta.descTr,
        stageDescEn: stageMeta.descEn,
        isEqualPriorityGroup: items.length > 1,
        containsCurrentArticle: stepNumber === currentStepNumber,
        relativePosition:
          stepNumber < currentStepNumber
            ? 'prerequisite'
            : stepNumber === currentStepNumber
              ? 'current'
              : 'followup',
        items,
      };
    });

    const prerequisitesCount = steps
      .filter((s) => s.stepNumber < currentStepNumber)
      .reduce((sum, s) => sum + s.items.length, 0);
    const sameStepPeersCount = Math.max(
      0,
      (steps.find((s) => s.stepNumber === currentStepNumber)?.items.length || 1) - 1
    );
    const followUpsCount = steps
      .filter((s) => s.stepNumber > currentStepNumber)
      .reduce((sum, s) => sum + s.items.length, 0);
    const equalPriorityStepsCount = steps.filter((s) => s.isEqualPriorityGroup).length;

    const primaryConcepts = Array.from(anchorFeat.allConcepts)
      .slice(0, 5)
      .map((cid) =>
        displayLanguage === 'tr'
          ? CONCEPT_BY_ID.get(cid)?.labelTr || cid
          : CONCEPT_BY_ID.get(cid)?.labelEn || cid
      );

    queueByWorkKey.set(anchorWorkKey, {
      currentArticleId: anchorFeat.article.id,
      currentStepNumber,
      totalSteps,
      totalQueueArticles: neighborhood.length,
      totalRelatedArticles: Math.max(0, neighborhood.length - 1),
      prerequisitesCount,
      sameStepPeersCount,
      followUpsCount,
      equalPriorityStepsCount,
      primaryConcepts: primaryConcepts.length > 0 ? primaryConcepts : [anchorFeat.article.category],
      steps,
    });
  }

  // Map every single article ID (all 320+ articles) to its queue, preserving self-highlighting on that exact article ID
  const queueByArticleId: Record<string, ArticlePriorityQueueResult> = {};
  let sumQueueSizes = 0;
  let totalEqualSteps = 0;

  for (const art of articles) {
    const workKey = canonicalIdByArticleId.get(art.id) || art.id;
    const baseQueue = queueByWorkKey.get(workKey);
    if (!baseQueue) continue;

    const adaptedSteps =
      baseQueue.currentArticleId === art.id
        ? baseQueue.steps
        : baseQueue.steps.map((step) => ({
            ...step,
            items: step.items.map((item) =>
              item.isCurrentArticle
                ? { ...item, article: art, articleId: art.id }
                : item
            ),
          }));

    const result: ArticlePriorityQueueResult = {
      ...baseQueue,
      currentArticleId: art.id,
      steps: adaptedSteps,
    };
    queueByArticleId[art.id] = result;
    sumQueueSizes += result.totalQueueArticles;
    totalEqualSteps += result.equalPriorityStepsCount;
  }

  return {
    queueByArticleId,
    totalArticlesIndexed: Object.keys(queueByArticleId).length,
    averageQueueSize:
      articles.length > 0 ? Number((sumQueueSizes / articles.length).toFixed(1)) : 0,
    totalEqualPrioritySteps: totalEqualSteps,
  };
}
