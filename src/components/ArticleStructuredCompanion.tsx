import React, { useMemo, useState, useEffect } from 'react';
import {
  CheckCircle2,
  Cpu,
  HelpCircle,
  RotateCcw,
  Scale,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { Article, LanguageCode } from '../types';
import { getLocalizedArray, getLocalizedText } from '../i18n/translations';
import { MathFormula } from './MathFormula';

interface ArticleStructuredCompanionProps {
  article: Article;
  language: LanguageCode;
  onQuizCompleted?: (articleId: string, correctCount: number, totalCount: number) => void;
}

type CompanionStage = 'technical' | 'philosophical' | 'quiz';

interface EasyMediumQuizQuestion {
  id: string;
  difficulty: 'easy' | 'easy-medium' | 'medium';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface CompanionUiStrings {
  headerKicker: string;
  stage1Tab: string;
  stage2Tab: string;
  stage3Tab: string;
  stage1Title: string;
  stage2Title: string;
  stage3Title: string;
  equationHeading: string;
  parametersHeading: string;
  findingsHeading: string;
  methodologyHeading: string;
  ontologyHeading: string;
  epistemologyHeading: string;
  ethicsHeading: string;
  quizIntro: string;
  difficultyEasy: string;
  difficultyEasyMedium: string;
  difficultyMedium: string;
  questionPrefix: string;
  correctFeedback: string;
  reviewFeedback: string;
  scoreLabel: string;
  completedBanner: string;
  resetQuizBtn: string;
  nextStageToPhil: string;
  nextStageToQuiz: string;
  kvkkNote: string;
}

const COMPANION_UI: Partial<Record<LanguageCode, CompanionUiStrings>> = {
  tr: {
    headerKicker: '3 AŞAMALI MAKALE REHBERİ · TEKNİK TEMEL → FELSEFİ/ETİK ANALİZ → 5 SORULUK QUİZ',
    stage1Tab: '1. Teknik Temel',
    stage2Tab: '2. Felsefi / Etik Analiz',
    stage3Tab: '3. 5 Soruluk Quiz (Kolay–Orta)',
    stage1Title: 'Teknik Temel ve Formal Yapı',
    stage2Title: 'Felsefi, Epistemolojik ve Etik Analiz',
    stage3Title: 'Makaleye Özgü 5 Soruluk Kolay–Orta Zorlukta Quiz',
    equationHeading: 'Matematiksel / Formal İfade',
    parametersHeading: 'Model Parametreleri ve Değişkenler',
    findingsHeading: 'Temel Teknik Bulgular',
    methodologyHeading: 'Yöntem Notu',
    ontologyHeading: 'Ontolojik Çerçeve (Varlık ve Gerçeklik)',
    epistemologyHeading: 'Epistemolojik Sınırlar (Bilgi ve Gözlem)',
    ethicsHeading: 'Etik ve İnsani Değerlendirme',
    quizIntro:
      'Bu 5 soru makalenin konusuna özel olarak kolay–orta zorlukta hazırlanmıştır. Yanıtlarınız yalnızca anlık tarayıcı belleğinde işlenir.',
    difficultyEasy: 'Kolay',
    difficultyEasyMedium: 'Kolay–Orta',
    difficultyMedium: 'Orta',
    questionPrefix: 'Soru',
    correctFeedback: 'Doğru yanıt — makalenin ana çerçevesiyle örtüşüyor.',
    reviewFeedback: 'Kavramsal açıklama:',
    scoreLabel: 'Skor',
    completedBanner: '5 soruluk makale quizini tamamladınız.',
    resetQuizBtn: 'Quizi Sıfırla',
    nextStageToPhil: '2. Aşamaya Geç: Felsefi / Etik Analiz →',
    nextStageToQuiz: '3. Aşamaya Geç: 5 Soruluk Quiz →',
    kvkkNote: 'KVKK & GDPR: Quiz yanıtları çerez veya kişisel profil oluşturmaz; oturum kapatıldığında silinir.',
  },
  en: {
    headerKicker: '3-STAGE ARTICLE COMPANION · TECHNICAL FOUNDATION → PHILOSOPHICAL/ETHICAL ANALYSIS → 5-QUESTION QUIZ',
    stage1Tab: '1. Technical Foundation',
    stage2Tab: '2. Philosophical / Ethical Analysis',
    stage3Tab: '3. 5-Question Quiz (Easy–Medium)',
    stage1Title: 'Technical Foundation & Formal Structure',
    stage2Title: 'Philosophical, Epistemological & Ethical Analysis',
    stage3Title: 'Article-Specific 5-Question Easy–Medium Quiz',
    equationHeading: 'Mathematical / Formal Formulation',
    parametersHeading: 'Model Parameters & Variables',
    findingsHeading: 'Core Technical Findings',
    methodologyHeading: 'Methodology Note',
    ontologyHeading: 'Ontological Frame (Being & Reality)',
    epistemologyHeading: 'Epistemological Boundaries (Knowledge & Observation)',
    ethicsHeading: 'Ethical & Human Implications',
    quizIntro:
      'These 5 easy-to-medium questions are tailored strictly to this article’s topic. Responses remain strictly in transient memory.',
    difficultyEasy: 'Easy',
    difficultyEasyMedium: 'Easy–Medium',
    difficultyMedium: 'Medium',
    questionPrefix: 'Question',
    correctFeedback: 'Correct — aligns with the core argument of this article.',
    reviewFeedback: 'Conceptual note:',
    scoreLabel: 'Score',
    completedBanner: 'You completed the 5-question article quiz.',
    resetQuizBtn: 'Reset Quiz',
    nextStageToPhil: 'Proceed to Stage 2: Philosophical / Ethical Analysis →',
    nextStageToQuiz: 'Proceed to Stage 3: 5-Question Quiz →',
    kvkkNote: 'KVKK & GDPR: Quiz answers never set cookies or personal profiles and stay strictly in memory.',
  },
  de: {
    headerKicker: '3-STUFEN-LEITFADEN · TECHNISCHE GRUNDLAGE → PHILOSOPHISCHE/ETHISCHE ANALYSE → 5-FRAGEN-QUIZ',
    stage1Tab: '1. Technische Grundlage',
    stage2Tab: '2. Philosophische / Ethische Analyse',
    stage3Tab: '3. 5-Fragen-Quiz (Leicht–Mittel)',
    stage1Title: 'Technische Grundlage & Formale Struktur',
    stage2Title: 'Philosophische, Epistemologische & Ethische Analyse',
    stage3Title: 'Artikelspezifisches 5-Fragen-Quiz (Leicht–Mittel)',
    equationHeading: 'Mathematische Formulierung',
    parametersHeading: 'Modellparameter',
    findingsHeading: 'Zentrale Befunde',
    methodologyHeading: 'Methodischer Hinweis',
    ontologyHeading: 'Ontologischer Rahmen',
    epistemologyHeading: 'Epistemologische Grenzen',
    ethicsHeading: 'Ethische Bewertung',
    quizIntro: 'Diese 5 leichten bis mittelschweren Fragen beziehen sich direkt auf das Thema dieses Artikels.',
    difficultyEasy: 'Leicht',
    difficultyEasyMedium: 'Leicht–Mittel',
    difficultyMedium: 'Mittel',
    questionPrefix: 'Frage',
    correctFeedback: 'Richtig — entspricht dem Kernargument dieses Artikels.',
    reviewFeedback: 'Erläuterung:',
    scoreLabel: 'Punkte',
    completedBanner: 'Sie haben das 5-Fragen-Quiz abgeschlossen.',
    resetQuizBtn: 'Quiz zurücksetzen',
    nextStageToPhil: 'Weiter zu Stufe 2: Philosophische / Ethische Analyse →',
    nextStageToQuiz: 'Weiter zu Stufe 3: 5-Fragen-Quiz →',
    kvkkNote: 'DSGVO & KVKK: Keine Cookies, keine Profilbildung; Antworten bleiben nur im Arbeitsspeicher.',
  },
  fr: {
    headerKicker: 'GUIDE EN 3 ÉTAPES · BASE TECHNIQUE → ANALYSE PHILOSOPHIQUE/ÉTHIQUE → QUIZ 5 QUESTIONS',
    stage1Tab: '1. Base Technique',
    stage2Tab: '2. Analyse Philosophique / Éthique',
    stage3Tab: '3. Quiz 5 Questions (Facile–Moyen)',
    stage1Title: 'Fondement Technique et Structure Formelle',
    stage2Title: 'Analyse Philosophique, Épistémologique et Éthique',
    stage3Title: 'Quiz de 5 Questions (Facile–Moyen) sur cet Article',
    equationHeading: 'Formulation Mathématique',
    parametersHeading: 'Paramètres du Modèle',
    findingsHeading: 'Résultats Techniques Clés',
    methodologyHeading: 'Note Méthodologique',
    ontologyHeading: 'Cadre Ontologique',
    epistemologyHeading: 'Limites Épistémologiques',
    ethicsHeading: 'Réflexion Éthique',
    quizIntro: 'Ces 5 questions faciles à moyennes portent directement sur le sujet de cet article.',
    difficultyEasy: 'Facile',
    difficultyEasyMedium: 'Facile–Moyen',
    difficultyMedium: 'Moyen',
    questionPrefix: 'Question',
    correctFeedback: 'Bonne réponse — conforme à la thèse de l’article.',
    reviewFeedback: 'Explication conceptuelle :',
    scoreLabel: 'Score',
    completedBanner: 'Vous avez terminé le quiz de 5 questions.',
    resetQuizBtn: 'Réinitialiser le Quiz',
    nextStageToPhil: 'Étape 2 : Analyse Philosophique / Éthique →',
    nextStageToQuiz: 'Étape 3 : Quiz de 5 Questions →',
    kvkkNote: 'RGPD & KVKK : Aucun cookie ni profilage ; vos réponses restent en mémoire locale éphémère.',
  },
  es: {
    headerKicker: 'GUÍA EN 3 ETAPAS · BASE TÉCNICA → ANÁLISIS FILOSÓFICO/ÉTICO → QUIZ DE 5 PREGUNTAS',
    stage1Tab: '1. Base Técnica',
    stage2Tab: '2. Análisis Filosófico / Ético',
    stage3Tab: '3. Quiz de 5 Preguntas (Fácil–Medio)',
    stage1Title: 'Base Técnica y Estructura Formal',
    stage2Title: 'Análisis Filosófico, Epistemológico y Ético',
    stage3Title: 'Quiz de 5 Preguntas (Fácil–Medio) sobre este Artículo',
    equationHeading: 'Formulación Matemática',
    parametersHeading: 'Parámetros del Modelo',
    findingsHeading: 'Hallazgos Técnicos Clave',
    methodologyHeading: 'Nota Metodológica',
    ontologyHeading: 'Marco Ontológico',
    epistemologyHeading: 'Límites Epistemológicos',
    ethicsHeading: 'Reflexión Ética',
    quizIntro: 'Estas 5 preguntas de dificultad fácil a media se basan directamente en el tema de este artículo.',
    difficultyEasy: 'Fácil',
    difficultyEasyMedium: 'Fácil–Medio',
    difficultyMedium: 'Medio',
    questionPrefix: 'Pregunta',
    correctFeedback: 'Correcto — coincide con la tesis principal del artículo.',
    reviewFeedback: 'Nota conceptual:',
    scoreLabel: 'Puntuación',
    completedBanner: 'Has completado el quiz de 5 preguntas.',
    resetQuizBtn: 'Reiniciar Quiz',
    nextStageToPhil: 'Pasar a la Etapa 2: Análisis Filosófico / Ético →',
    nextStageToQuiz: 'Pasar a la Etapa 3: Quiz de 5 Preguntas →',
    kvkkNote: 'RGPD y KVKK: Sin cookies ni perfilado; las respuestas permanecen solo en memoria temporal.',
  },
};

function getCompanionUi(lang: LanguageCode): CompanionUiStrings {
  return COMPANION_UI[lang] || COMPANION_UI.en!;
}

/** Deterministic integer hash for shuffling quiz answer positions per article & question */
function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function cleanSnippet(text: string, maxLen = 145): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  const cut = cleaned.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 50 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function resolveDomainTheme(article: Article): 'quantum' | 'spacetime' | 'cosmology' | 'consciousness' | 'ai' | 'theology' | 'epistemology' {
  const hay = `${getLocalizedText(article.title, 'tr')} ${getLocalizedText(article.title, 'en')} ${article.category}`.toLowerCase();
  if (/kuantum|quantum|qpu|qubit|kübit|dolanıklık|entangle|teleport|ışınla|belirsizlik/.test(hay)) return 'quantum';
  if (/zaman|time|görelilik|relativit|solucan|wormhole|uzay|spacetime|kara delik|black hole/.test(hay)) return 'spacetime';
  if (/hologra|evren|universe|cosmos|kozmo|big bang|higgs|entropi|entropy|simülasyon|simulation/.test(hay)) return 'cosmology';
  if (/bilinç|conscious|zihin|mind|beyin|brain|kalp|heart|rüya|dream|uyku|sleep/.test(hay)) return 'consciousness';
  if (/yapay zeka|artificial intelligence|robot|llm|algoritma|algorithm|bci|yazılım|software|sağlık|health/.test(hay)) return 'ai';
  if (/allah|tanrı|god|yaratılış|creation|peygamber|prophet|namaz|ibadet|kuran|quran|din|teoloji/.test(hay)) return 'theology';
  return 'epistemology';
}

function buildPhilosophicalEthicalAnalysis(article: Article, language: LanguageCode, title: string) {
  const theme = resolveDomainTheme(article);
  const isTr = language === 'tr';

  const bank: Record<
    ReturnType<typeof resolveDomainTheme>,
    {
      tr: { ontology: string; epistemology: string; ethics: string };
      en: { ontology: string; epistemology: string; ethics: string };
    }
  > = {
    quantum: {
      tr: {
        ontology: `“${title}” çalışması, maddenin klasik katı cisim anlayışı yerine olasılık genlikleri, dolaşıklık ve enformasyon ilişkileri üzerinden nasıl kavranabileceğini tartışır.`,
        epistemology: `Ölçüm ve gözlem süreci, pasif bir kayıt olmaktan çıkıp sistemle etkileşimli bir bilgi edinme sınırına işaret eder; bilimsel kesinlik bu sınırın dürüstçe tanımlanmasıyla güçlenir.`,
        ethics: `Kuantum temelli teknolojiler ve enformasyon teorileri, insan özgürlüğünü indirgemeci bir mekanizmaya hapsetmeden şeffaf, barışçıl ve insan onurunu koruyan bir bilim etiği gerektirir.`,
      },
      en: {
        ontology: `“${title}” examines how physical reality may be understood through probability amplitudes, entanglement, and informational relations rather than rigid classical objects.`,
        epistemology: `Measurement and observation mark an active epistemic boundary between observer and system; rigorous inquiry begins by stating those limits transparently.`,
        ethics: `Advances in quantum reasoning and computation call for an ethics of transparency, intellectual humility, and human dignity rather than deterministic reductionism.`,
      },
    },
    spacetime: {
      tr: {
        ontology: `“${title}” makalesi, zaman ve mekânın yalnızca sabit bir sahne değil, madde-enerji ve nedensellik örgüsüyle birlikte şekillenen dinamik bir yapı olduğunu vurgular.`,
        epistemology: `Farklı referans çerçevelerinde zamanın akışı değişse de doğa yasalarının tutarlılığı korunur; bu durum insan algısının ötesindeki evrensel düzeni okuma yöntemimizi derinleştirir.`,
        ethics: `Zamanın geri döndürülemezliği ve nedensel sorumluluk bilinci, bugün alınan bilimsel ve toplumsal kararların gelecek kuşaklar üzerindeki kalıcı etkisini hatırlatır.`,
      },
      en: {
        ontology: `“${title}” explores spacetime not as a passive backdrop, but as a dynamic structure coupled with energy, curvature, and causal order.`,
        epistemology: `Although experienced duration shifts across reference frames, invariant physical laws preserve objective intelligibility beyond immediate sensory intuition.`,
        ethics: `Causal continuity and the arrow of time underscore moral accountability: present scientific and civic choices leave irreversible traces for future generations.`,
      },
    },
    cosmology: {
      tr: {
        ontology: `“${title}” eseri, evrenin büyük ölçekli düzenini, holografik/bilgi kuramsal yapılarını ve başlangıç koşullarındaki ince dengeyi bütüncül bir varlık sorusu olarak ele alır.`,
        epistemology: `Gözlemlenebilir evren ufku, kozmolojik modellerin doğrudan deney ile kuramsal çıkarım arasında dikkatli bir denge kurmasını zorunlu kılar.`,
        ethics: `Kozmik ölçekte insanın yerini anlamak, kibir yerine evrene, doğaya ve ortak insanlık mirasına karşı derin bir sorumluluk ve merak duygusu besler.`,
      },
      en: {
        ontology: `“${title}” investigates cosmic order, informational/holographic structure, and fine-grained boundary conditions as foundational ontological questions.`,
        epistemology: `Because the observable horizon constrains direct measurement, cosmological reasoning requires clear separation between empirical data and theoretical extrapolation.`,
        ethics: `Placing humanity within a vast cosmic order fosters intellectual humility, stewardship of life, and responsible stewardship of scientific inquiry.`,
      },
    },
    consciousness: {
      tr: {
        ontology: `“${title}” çalışması, öznel deneyimin ve bilinçli farkındalığın yalnızca nöral sinyallere indirgenip indirgenemeyeceğini ve zihin-beden ilişkisinin doğasını irdeler.`,
        epistemology: `Birinci tekil şahıs deneyimi ile üçüncü tekil şahıs bilimsel ölçümü arasındaki köprü, çağdaş bilgi felsefesinin en verimli tartışma alanlarından biridir.`,
        ethics: `Bilinç ve zihin araştırmaları, zihinsel mahremiyetin korunmasını, özgür iradeye saygıyı ve insanın öznel deneyiminin araçsallaştırılmamasını temel etik ilke kabul etmelidir.`,
      },
      en: {
        ontology: `“${title}” investigates whether subjective awareness can be exhausted by neural signals alone, exploring the deeper structure of mind–body relations.`,
        epistemology: `Bridging first-person conscious experience with third-person empirical observation remains one of the defining frontiers of epistemology.`,
        ethics: `Mind and consciousness research demands strict respect for cognitive liberty, mental privacy, and the non-instrumental dignity of human persons.`,
      },
    },
    ai: {
      tr: {
        ontology: `“${title}” metni, yapay zekâ ve hesaplamalı sistemlerde örüntü işleme ile gerçek anlam kavrayışı, niyet ve bilinç arasındaki varlıksal farkı netleştirir.`,
        epistemology: `Algoritmik çıktılar yüksek doğruluk sunabilse de doğrulama, açıklanabilirlik ve eleştirel insan denetimi olmadan güvenilir bilgi yerine geçemez.`,
        ethics: `Yapay zekâ ve teknoloji tasarımlarında mahremiyet (KVKK/GDPR), adalet, hesap verebilirlik ve insan özerkliğini koruyan etik sınırlar vazgeçilmezdir.`,
      },
      en: {
        ontology: `“${title}” clarifies the ontological boundary between statistical pattern processing in machines and genuine understanding, intentionality, and agency.`,
        epistemology: `Algorithmic fluency does not automatically guarantee truth; scientific reliability requires explainability, falsifiability, and human critical oversight.`,
        ethics: `Responsible AI and computational design require privacy by default (KVKK/GDPR), fairness, transparency, and unwavering protection of human autonomy.`,
      },
    },
    theology: {
      tr: {
        ontology: `“${title}” eseri, fiziksel yasa düzeni ile aşkın yaratılış, anlam ve amaç boyutları arasındaki uyumu akıl ve hikmet perspektifinden inceler.`,
        epistemology: `Bilimsel yöntem “nasıl” sorusunu doğa yasalarıyla aydınlatırken, felsefi ve teolojik tefekkür “niçin” ve anlam sorularına derinlik kazandırır; ikisi birbirini dışlamak zorunda değildir.`,
        ethics: `İnanç, vicdan ve düşünce hürriyeti çerçevesinde her bireyin özgür sorgulama hakkına saygı duymak ve bilgiyi merhamet ile adaletle birleştirmek esastır.`,
      },
      en: {
        ontology: `“${title}” examines the harmony between lawful physical order and questions of transcendent origin, meaning, and teleology.`,
        epistemology: `Empirical science illuminates “how” natural mechanisms operate, while philosophical and theological reflection engages “why” and meaning without coercing conscience.`,
        ethics: `Open inquiry grounded in freedom of thought, intellectual honesty, and respect for conscience anchors ethical dialogue across science and faith.`,
      },
    },
    epistemology: {
      tr: {
        ontology: `“${title}” çalışması, nedensellik, olasılık, determinizm ve özgür irade arasındaki gerilimi modern bilim ile felsefenin kesişiminde yeniden kurgular.`,
        epistemology: `Kesinlik iddiaları ile bilimsel yanlışlanabilirlik arasındaki denge, eleştirel aklın ve çok disiplinli düşünmenin temel taşıdır.`,
        ethics: `Özgür irade ve eleştirel sorgulama, bireyin ahlaki sorumluluğunun ön koşuludur; bilimsel bilgi dogmatizm değil, açık ve dürüst diyalog üretmelidir.`,
      },
      en: {
        ontology: `“${title}” examines the interplay between causality, complexity, determinism, and human agency at the crossroads of science and philosophy.`,
        epistemology: `Balancing rigorous formal reasoning with falsifiability and epistemic humility protects inquiry from both dogmatism and relativism.`,
        ethics: `Freedom of thought and moral agency are inseparable: sound scholarship invites open dialogue rather than ideological imposition.`,
      },
    },
  };

  return isTr ? bank[theme].tr : bank[theme].en;
}

function buildFiveEasyMediumQuestions(
  article: Article,
  language: LanguageCode,
  title: string,
  abstractText: string,
  findings: string[],
  philEthical: { ontology: string; epistemology: string; ethics: string }
): EasyMediumQuizQuestion[] {
  const isTr = language === 'tr';
  const primaryFinding = findings[0] || abstractText;
  const secondaryFinding = findings[1] || abstractText;
  const firstParam = article.simulation?.parameters?.[0];
  const paramLabel = firstParam
    ? getLocalizedText(firstParam.label, language) || firstParam.key
    : isTr
      ? 'Temel fiziksel / kavramsal değişken'
      : 'Core physical / conceptual variable';

  const makeQuestion = (
    qIdx: number,
    difficulty: EasyMediumQuizQuestion['difficulty'],
    prompt: string,
    correctText: string,
    distractors: [string, string, string],
    explanation: string
  ): EasyMediumQuizQuestion => {
    const rawOptions = [correctText, ...distractors];
    const shift = hashStr(`${article.id}-q${qIdx}-${language}`) % 4;
    const rotated = rawOptions.map((_, i) => rawOptions[(i + (4 - shift)) % 4]);
    return {
      id: `${article.id}-companion-q${qIdx}`,
      difficulty,
      prompt,
      options: rotated,
      correctIndex: shift,
      explanation,
    };
  };

  if (isTr) {
    return [
      makeQuestion(
        1,
        'easy',
        `“${cleanSnippet(title, 90)}” başlıklı bu makalenin temel odak noktası aşağıdakilerden hangisidir?`,
        cleanSnippet(abstractText, 130),
        [
          'Yalnızca tarihsel kronoloji verip güncel bilimsel veya felsefi çerçeveyi tamamen dışlamak.',
          'Konuyu tek yönlü ve tartışmaya kapalı bir dogma olarak sunup sorgulamayı reddetmek.',
          'Bilimsel kavramlarla felsefi analizin hiçbir ortak zemini olmadığını savunmak.',
        ],
        `Makale özeti doğrudan şu ekseni kurar: ${cleanSnippet(abstractText, 160)}`
      ),
      makeQuestion(
        2,
        'easy',
        'Makalenin öne çıkardığı temel bulgulardan biri aşağıdakilerden hangisidir?',
        cleanSnippet(primaryFinding, 130),
        [
          'Deneysel ve kuramsal gözlemlerin tamamı rastlantısal olup hiçbir örüntü içermez.',
          'Matematiksel modelleme ile kavramsal analiz birbirinden tamamen kopuktur.',
          'İncelenen olgunun gözlemci veya bağlam ile hiçbir ilişkisi bulunmamaktadır.',
        ],
        `Makalenin temel bulgusu bu yaklaşımı destekler: ${cleanSnippet(primaryFinding, 160)}`
      ),
      makeQuestion(
        3,
        'easy-medium',
        `Bu makalenin teknik temelinde ve etkileşimli modelinde öne çıkan parametrelerden biri olan “${cleanSnippet(paramLabel, 55)}” ne amaçla kullanılır?`,
        `Makaledeki mekanizmanın değişen koşullar altında nasıl davrandığını kavramsal ve sayısal olarak gözlemlemek için.`,
        [
          'Yalnızca görsel süsleme oluşturmak ve kuramsal içerikten bağımsız sabit bir değer göstermek için.',
          'Okuyucunun kişisel verilerini toplayıp dış sunuculara aktarmak için.',
          'Makaledeki tüm hipotezleri tek bir değişkene indirgeyip diğer etkenleri yok saymak için.',
        ],
        `Teknik temel aşamasındaki model parametreleri (“${paramLabel}”), teorik ilişkinin dinamik davranışını anlaşılır biçimde incelemeye yarar.`
      ),
      makeQuestion(
        4,
        'medium',
        'Makalenin felsefi ve epistemolojik analiz aşamasına göre bilgi edinme süreci nasıl değerlendirilir?',
        cleanSnippet(philEthical.epistemology, 135),
        [
          'Bilgi edinme süreci tamamen bitmiştir; yeni eleştirel sorular sormaya gerek yoktur.',
          'Sadece tek bir disiplin yeterlidir; diğer bilim ve felsefe alanları dikkate alınmamalıdır.',
          'Bilimsel sınırları belirtmek yerine kesinleşmemiş varsayımlar mutlak gerçek ilan edilmelidir.',
        ],
        philEthical.epistemology
      ),
      makeQuestion(
        5,
        'medium',
        `“${cleanSnippet(title, 75)}” bağlamında makalenin etik ve insani çıkarımı hangisiyle en iyi örtüşür?`,
        cleanSnippet(philEthical.ethics, 135),
        [
          'Teknolojik veya kuramsal ilerleme, etik sınırlar ve insan onuru gözetilmeden sürdürülmelidir.',
          'Farklı bakış açılarını dinlemek yerine tek tip düşünce zorunlu kılınmalıdır.',
          'Bilimsel çalışmanın toplumsal ve ahlaki sonuçları tamamen göz ardı edilmelidir.',
        ],
        `${philEthical.ethics} (${cleanSnippet(secondaryFinding, 110)})`
      ),
    ];
  }

  return [
    makeQuestion(
      1,
      'easy',
      `What is the primary focus of the article “${cleanSnippet(title, 90)}”?`,
      cleanSnippet(abstractText, 130),
      [
        'Listing purely chronological dates while excluding both scientific and philosophical analysis.',
        'Presenting the subject as a closed dogma immune to critical questioning.',
        'Arguing that scientific reasoning and philosophical reflection share no common ground.',
      ],
      `The article’s abstract establishes this core theme: ${cleanSnippet(abstractText, 160)}`
    ),
    makeQuestion(
      2,
      'easy',
      'Which statement best reflects a core finding highlighted in this article?',
      cleanSnippet(primaryFinding, 130),
      [
        'All empirical and conceptual observations are purely arbitrary and lack structure.',
        'Formal modeling and conceptual interpretation cannot inform one another.',
        'The phenomenon examined has no meaningful relation to its context or boundary conditions.',
      ],
      `This directly corresponds to the article’s finding: ${cleanSnippet(primaryFinding, 160)}`
    ),
    makeQuestion(
      3,
      'easy-medium',
      `In the technical foundation and model of this article, why is the parameter “${cleanSnippet(paramLabel, 55)}” examined?`,
      'To observe conceptually and quantitatively how the modeled mechanism responds as conditions vary.',
      [
        'Purely as static decoration unrelated to the underlying formal relationship.',
        'To collect personal user data and transmit profiles to external servers.',
        'To collapse all multi-layered phenomena into a single rigid variable without nuance.',
      ],
      `Model parameters such as “${paramLabel}” make the article’s formal dynamics transparent and testable.`
    ),
    makeQuestion(
      4,
      'medium',
      'According to the philosophical and epistemological analysis of this article, how should knowledge boundaries be viewed?',
      cleanSnippet(philEthical.epistemology, 135),
      [
        'Inquiry is already complete and no further critical questions are needed.',
        'Only one isolated discipline matters while interdisciplinary perspective is irrelevant.',
        'Unverified assumptions should be treated as absolute certainty without stating limits.',
      ],
      philEthical.epistemology
    ),
    makeQuestion(
      5,
      'medium',
      `Which ethical and human implication best aligns with “${cleanSnippet(title, 75)}”?`,
      cleanSnippet(philEthical.ethics, 135),
      [
        'Scientific and technical work should proceed without ethical accountability or human dignity.',
        'Open inquiry should be replaced with uniform ideological conformity.',
        'Societal and moral consequences are irrelevant to scholarly work.',
      ],
      `${philEthical.ethics} (${cleanSnippet(secondaryFinding, 110)})`
    ),
  ];
}

export const ArticleStructuredCompanion: React.FC<ArticleStructuredCompanionProps> = ({
  article,
  language,
  onQuizCompleted,
}) => {
  const ui = getCompanionUi(language);
  const [activeStage, setActiveStage] = useState<CompanionStage>('technical');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [notifiedCompletion, setNotifiedCompletion] = useState(false);

  useEffect(() => {
    setAnswers({});
    setNotifiedCompletion(false);
    setActiveStage('technical');
  }, [article.id]);

  const title = getLocalizedText(article.title, language) || article.slug;
  const abstractText = getLocalizedText(article.abstract, language) || '';
  const findings = useMemo(
    () => getLocalizedArray(article.keyFindings, language),
    [article.keyFindings, language]
  );
  const methodologyNote = article.simulation?.methodologyNote
    ? getLocalizedText(article.simulation.methodologyNote, language)
    : '';

  const philEthical = useMemo(
    () => buildPhilosophicalEthicalAnalysis(article, language, title),
    [article, language, title]
  );

  const questions = useMemo(
    () =>
      buildFiveEasyMediumQuestions(
        article,
        language,
        title,
        abstractText,
        findings,
        philEthical
      ),
    [article, language, title, abstractText, findings, philEthical]
  );

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const isQuizComplete = answeredCount === questions.length;

  useEffect(() => {
    if (isQuizComplete && !notifiedCompletion) {
      setNotifiedCompletion(true);
      onQuizCompleted?.(article.id, correctCount, questions.length);
    }
  }, [isQuizComplete, notifiedCompletion, onQuizCompleted, article.id, correctCount, questions.length]);

  const difficultyLabel = (d: EasyMediumQuizQuestion['difficulty']) => {
    if (d === 'easy') return ui.difficultyEasy;
    if (d === 'easy-medium') return ui.difficultyEasyMedium;
    return ui.difficultyMedium;
  };

  return (
    <section
      aria-label={ui.headerKicker}
      className="no-print bg-[#FBF9F5] border border-stone-300 rounded-xs overflow-hidden"
    >
      {/* Top Archival Progress Bar */}
      <div className="px-4 py-3 bg-[#F2EFE7] border-b border-stone-300 space-y-2.5">
        <div className="text-[10px] font-mono uppercase tracking-wider text-stone-600 font-semibold">
          {ui.headerKicker}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setActiveStage('technical')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-sans font-semibold border rounded-xs transition-colors cursor-pointer ${
              activeStage === 'technical'
                ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                : 'bg-white text-stone-800 border-stone-300 hover:border-[#1E3A8A]'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 shrink-0" />
            <span>{ui.stage1Tab}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveStage('philosophical')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-sans font-semibold border rounded-xs transition-colors cursor-pointer ${
              activeStage === 'philosophical'
                ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                : 'bg-white text-stone-800 border-stone-300 hover:border-[#1E3A8A]'
            }`}
          >
            <Scale className="w-3.5 h-3.5 shrink-0" />
            <span>{ui.stage2Tab}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveStage('quiz')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-sans font-semibold border rounded-xs transition-colors cursor-pointer ${
              activeStage === 'quiz'
                ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                : 'bg-white text-stone-800 border-stone-300 hover:border-[#1E3A8A]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
            <span>
              {ui.stage3Tab}
              {answeredCount > 0 ? ` (${correctCount}/${questions.length})` : ''}
            </span>
          </button>
        </div>
      </div>

      {/* Stage Body */}
      <div className="p-4 sm:p-5 space-y-4">
        {/* STAGE 1: TECHNICAL FOUNDATION */}
        {activeStage === 'technical' && (
          <div className="space-y-4">
            <h4 className="text-base font-editorial font-semibold text-stone-900">
              {ui.stage1Title}
            </h4>

            {article.simulation?.equationLatex && (
              <div className="bg-white border border-stone-200 p-3.5 space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#1E3A8A] font-semibold">
                  {ui.equationHeading}
                </div>
                <div className="overflow-x-auto py-1">
                  <MathFormula tex={article.simulation.equationLatex} />
                </div>
              </div>
            )}

            {article.simulation?.parameters && article.simulation.parameters.length > 0 && (
              <div className="bg-white border border-stone-200 p-3.5 space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-stone-600 font-semibold">
                  {ui.parametersHeading}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {article.simulation.parameters.map((param) => (
                    <div
                      key={param.key}
                      className="bg-[#FBF9F5] border border-stone-200 px-3 py-2 text-xs font-mono"
                    >
                      <div className="font-semibold text-stone-900">
                        {getLocalizedText(param.label, language) || param.key}
                      </div>
                      <div className="text-[11px] text-stone-600 tabular-nums">
                        [{param.min} – {param.max}
                        {param.unit ? ` ${param.unit}` : ''}] · default: {param.defaultValue}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {findings.length > 0 && (
              <div className="bg-white border border-stone-200 p-3.5 space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-stone-600 font-semibold">
                  {ui.findingsHeading}
                </div>
                <ul className="list-disc pl-4 space-y-1.5 text-xs sm:text-sm font-academic-body text-stone-800 leading-relaxed">
                  {findings.map((f, idx) => (
                    <li key={idx}>{f}</li>
                  ))}
                </ul>
              </div>
            )}

            {methodologyNote && (
              <div className="bg-[#F2EFE7]/70 border border-stone-200 p-3.5 space-y-1">
                <div className="text-[11px] font-mono uppercase tracking-wider text-stone-600 font-semibold">
                  {ui.methodologyHeading}
                </div>
                <p className="text-xs sm:text-sm font-academic-body text-stone-700 leading-relaxed">
                  {methodologyNote}
                </p>
              </div>
            )}

            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveStage('philosophical')}
                className="px-3.5 py-2 text-xs font-sans font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-xs transition-colors cursor-pointer"
              >
                {ui.nextStageToPhil}
              </button>
            </div>
          </div>
        )}

        {/* STAGE 2: PHILOSOPHICAL / ETHICAL ANALYSIS */}
        {activeStage === 'philosophical' && (
          <div className="space-y-4">
            <h4 className="text-base font-editorial font-semibold text-stone-900">
              {ui.stage2Title}
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-white border border-stone-200 p-3.5 space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#1E3A8A] font-semibold">
                  {ui.ontologyHeading}
                </div>
                <p className="text-xs sm:text-sm font-academic-body text-stone-800 leading-relaxed">
                  {philEthical.ontology}
                </p>
              </div>

              <div className="bg-white border border-stone-200 p-3.5 space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#1E3A8A] font-semibold">
                  {ui.epistemologyHeading}
                </div>
                <p className="text-xs sm:text-sm font-academic-body text-stone-800 leading-relaxed">
                  {philEthical.epistemology}
                </p>
              </div>

              <div className="bg-white border border-stone-200 p-3.5 space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-800 font-semibold">
                  {ui.ethicsHeading}
                </div>
                <p className="text-xs sm:text-sm font-academic-body text-stone-800 leading-relaxed">
                  {philEthical.ethics}
                </p>
              </div>
            </div>

            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveStage('quiz')}
                className="px-3.5 py-2 text-xs font-sans font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-xs transition-colors cursor-pointer"
              >
                {ui.nextStageToQuiz}
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: 5-QUESTION EASY-MEDIUM TOPIC QUIZ */}
        {activeStage === 'quiz' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-base font-editorial font-semibold text-stone-900">
                  {ui.stage3Title}
                </h4>
                <p className="text-xs font-academic-body text-stone-600 mt-0.5">{ui.quizIntro}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-2.5 py-1 bg-white border border-stone-300 text-xs font-mono font-semibold text-stone-900 tabular-nums">
                  {ui.scoreLabel}: {correctCount} / {questions.length}
                </span>
                {answeredCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setAnswers({});
                      setNotifiedCompletion(false);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-sans font-medium text-stone-700 bg-white hover:bg-stone-100 border border-stone-300 rounded-xs cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{ui.resetQuizBtn}</span>
                  </button>
                )}
              </div>
            </div>

            {isQuizComplete && (
              <div className="bg-emerald-50 border border-emerald-300 px-3.5 py-2.5 text-xs font-sans text-emerald-950 flex items-center justify-between gap-2">
                <span className="font-semibold">
                  {ui.completedBanner} ({correctCount} / {questions.length})
                </span>
              </div>
            )}

            <div className="space-y-3">
              {questions.map((q, qIdx) => {
                const chosen = answers[q.id];
                const isAnswered = typeof chosen === 'number';
                const isCorrect = isAnswered && chosen === q.correctIndex;

                return (
                  <div
                    key={q.id}
                    className="bg-white border border-stone-200 p-3.5 sm:p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="font-semibold text-[#1E3A8A]">
                        {ui.questionPrefix} {qIdx + 1} / {questions.length}
                      </span>
                      <span className="text-stone-600">
                        {difficultyLabel(q.difficulty)}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm font-sans font-semibold text-stone-900 leading-snug">
                      {q.prompt}
                    </p>

                    <div className="grid grid-cols-1 gap-1.5">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = chosen === oIdx;
                        const isRightOpt = oIdx === q.correctIndex;
                        let styleClass =
                          'bg-[#FBF9F5] border-stone-300 text-stone-800 hover:border-[#1E3A8A]';
                        if (isAnswered) {
                          if (isRightOpt) {
                            styleClass =
                              'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium';
                          } else if (isPicked && !isRightOpt) {
                            styleClass = 'bg-rose-50 border-rose-400 text-rose-950';
                          } else {
                            styleClass = 'bg-stone-50 border-stone-200 text-stone-500';
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={isAnswered}
                            onClick={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [q.id]: oIdx,
                              }))
                            }
                            className={`text-left px-3 py-2 text-xs font-academic-body border rounded-xs transition-colors flex items-start gap-2 ${styleClass} ${
                              isAnswered ? 'cursor-default' : 'cursor-pointer'
                            }`}
                          >
                            <span className="font-mono text-[11px] font-bold shrink-0 mt-0.5">
                              {String.fromCharCode(65 + oIdx)}.
                            </span>
                            <span className="leading-relaxed">{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div
                        className={`p-2.5 text-xs font-academic-body border rounded-xs flex items-start gap-2 ${
                          isCorrect
                            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                            : 'bg-amber-50/70 border-amber-200 text-stone-800'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <strong className="font-sans">
                            {isCorrect ? ui.correctFeedback : ui.reviewFeedback}
                          </strong>{' '}
                          <span>{q.explanation}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Quiet KVKK / GDPR Privacy Line */}
        <div className="pt-2.5 border-t border-stone-200 flex items-center gap-1.5 text-[11px] font-sans text-stone-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          <span>{ui.kvkkNote}</span>
        </div>
      </div>
    </section>
  );
};
