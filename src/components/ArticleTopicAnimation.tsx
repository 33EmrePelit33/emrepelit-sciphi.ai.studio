import React, { useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { Article, LanguageCode } from '../types';
import { getLocalizedText } from '../i18n/translations';

interface ArticleTopicAnimationProps {
  article: Article;
  language: LanguageCode;
  compact?: boolean;
}

type KineticArchetype =
  | 'quantum-wave'
  | 'entanglement-bell'
  | 'holographic-horizon'
  | 'relativity-lightcone'
  | 'entropy-thermo'
  | 'consciousness-qualia'
  | 'neural-synapse'
  | 'epistemic-dialectic'
  | 'ontology-cosmos'
  | 'agency-bifurcation'
  | 'computation-grid'
  | 'biology-helix';

interface ArchetypeMeta {
  id: KineticArchetype;
  code: string;
  labelTr: string;
  labelEn: string;
  primary: string;
  secondary: string;
  accent: string;
  captionTr: string;
  captionEn: string;
  patterns: RegExp[];
}

const ARCHETYPES: ArchetypeMeta[] = [
  {
    id: 'holographic-horizon',
    code: 'HOLO',
    labelTr: 'Holografik Sınır & Kuantum Kütleçekimi',
    labelEn: 'Holographic Horizon & Quantum Gravity',
    primary: '#38BDF8',
    secondary: '#F59E0B',
    accent: '#A78BFA',
    captionTr: 'Sınır yüzeyi kodlaması, jeodezik merceklenme ve hacim projeksiyonu',
    captionEn: 'Boundary horizon encoding, geodesic lensing, and bulk projection',
    patterns: [
      /hologra|ads\/cft|bekenstein|hawking|kara\s*delik|black\s*hole|ufuk|horizon|kütleçekim|gravity|sicim|string|holo[- ]?kapu|uzay[- ]?zaman|spacetime/i,
    ],
  },
  {
    id: 'entanglement-bell',
    code: 'ENTG',
    labelTr: 'Kuantum Dolanıklık & Bell Korelasyonu',
    labelEn: 'Quantum Entanglement & Bell Correlation',
    primary: '#22D3EE',
    secondary: '#818CF8',
    accent: '#34D399',
    captionTr: 'Yerel olmayan eşzamanlı faz köprüsü ve karşıt spin korelasyonu',
    captionEn: 'Non-local synchronized phase bridge and antipodal spin correlation',
    patterns: [
      /dolanık|entangl|bell\s*(teorem|eşitsiz|inequal)|epr|yerel\s*olma|non[- ]?local|dekoherens|decoheren|korelasyon|spin/i,
    ],
  },
  {
    id: 'quantum-wave',
    code: 'QWAV',
    labelTr: 'Kuantum Dalga Girişimi & Ölçüm',
    labelEn: 'Quantum Wave Interference & Measurement',
    primary: '#38BDF8',
    secondary: '#34D399',
    accent: '#FBBF24',
    captionTr: 'Çift yarık faz girişimi, olasılık genliği ve gözlemci ölçüm eşiği',
    captionEn: 'Dual-slit phase interference, probability amplitude, and measurement threshold',
    patterns: [
      /kuantum|quantum|dalga\s*fonk|wave\s*function|çift\s*yarık|double[- ]slit|gözlemci|observer|süperpozisyon|superposition|çökme|collapse|foton|photon|planck/i,
    ],
  },
  {
    id: 'relativity-lightcone',
    code: 'RELT',
    labelTr: 'Görelilik, Işık Konisi & Zaman Oku',
    labelEn: 'Relativity, Light-Cone & Arrow of Time',
    primary: '#F59E0B',
    secondary: '#38BDF8',
    accent: '#F472B6',
    captionTr: 'Minkowski ışık konisi, Lorentz dönüşümü ve nedensel dünya çizgileri',
    captionEn: 'Minkowski light-cone, Lorentz boost, and causal worldlines',
    patterns: [
      /görelilik|relativit|einstein|zaman\s*oku|arrow\s*of\s*time|blok\s*evren|block\s*universe|nedensel|causal|ışık\s*hızı|lorentz|zaman|time/i,
    ],
  },
  {
    id: 'entropy-thermo',
    code: 'ENTR',
    labelTr: 'Termodinamik, Entropi & Bilgi Fiziği',
    labelEn: 'Thermodynamics, Entropy & Information Physics',
    primary: '#FB923C',
    secondary: '#38BDF8',
    accent: '#FDE047',
    captionTr: 'Mikro-durum dağılımı, Boltzmann entropi akışı ve bilgi korunumu',
    captionEn: 'Microstate diffusion, Boltzmann entropy gradient, and information conservation',
    patterns: [
      /entropi|entropy|termodinamik|thermodynamic|landauer|shannon|bilgi\s*teori|information\s*theory|maxwell|boltzmann|ısı\s*ölümü|enerji|energy/i,
    ],
  },
  {
    id: 'neural-synapse',
    code: 'NEUR',
    labelTr: 'Sinirbilim, Korteks & Bilişsel Ağ',
    labelEn: 'Neuroscience, Cortex & Cognitive Network',
    primary: '#34D399',
    secondary: '#60A5FA',
    accent: '#FBBF24',
    captionTr: 'Sinaptik aksiyon potansiyeli akışı ve katmanlı bilişsel senkronizasyon',
    captionEn: 'Synaptic action-potential propagation and layered cognitive synchronization',
    patterns: [
      /beyin|brain|nöron|neuron|sinirbilim|neuroscien|biliş|cogniti|bellek|memory|algı|perception|korteks|cortex|sinaps|synap/i,
    ],
  },
  {
    id: 'consciousness-qualia',
    code: 'QUAL',
    labelTr: 'Bilinç Alanı, Qualia & Zihin Felsefesi',
    labelEn: 'Consciousness Field, Qualia & Philosophy of Mind',
    primary: '#A78BFA',
    secondary: '#38BDF8',
    accent: '#F59E0B',
    captionTr: 'Eşfazlı öznel deneyim rezonansı ve fenomenal bilinç katmanları',
    captionEn: 'Phase-locked subjective resonance and phenomenal consciousness harmonics',
    patterns: [
      /bilinç|conscious|qualia|zihin|mind|farkındalık|awareness|fenomenoloji|phenomenolog|panpsiş|panpsych|zor\s*problem|hard\s*problem|ruh|soul/i,
    ],
  },
  {
    id: 'agency-bifurcation',
    code: 'AGNC',
    labelTr: 'Özgür İrade, Determinizm & Etik Çatallanma',
    labelEn: 'Free Will, Determinism & Ethical Bifurcation',
    primary: '#FBBF24',
    secondary: '#34D399',
    accent: '#60A5FA',
    captionTr: 'Faz uzayı dallanması, karar yörüngeleri ve deterministik sınır',
    captionEn: 'Phase-space bifurcation, volitional trajectories, and deterministic bounds',
    patterns: [
      /özgür\s*irade|free\s*will|determiniz|determinis|belirlenim|irade|agency|seçim|choice|etik|ethic|ahlak|moral|adalet|justice|insan\s*hak/i,
    ],
  },
  {
    id: 'computation-grid',
    code: 'COMP',
    labelTr: 'Yapay Zeka, Algoritma & Simülasyon Fiziği',
    labelEn: 'AI, Computation & Simulation Physics',
    primary: '#2DD4BF',
    secondary: '#818CF8',
    accent: '#F59E0B',
    captionTr: 'Ayrık durum geçiş matrisi, algoritmik tarama dalgası ve hesaplama düğümleri',
    captionEn: 'Discrete state-transition lattice, algorithmic sweep, and compute registers',
    patterns: [
      /yapay\s*zeka|artificial\s*intelligen|turing|algoritm|algorithm|hesaplama|computat|simülasyon|simulation|dijital\s*fizik|digital\s*physics|yazılım|software|kod|code/i,
    ],
  },
  {
    id: 'biology-helix',
    code: 'BIOL',
    labelTr: 'Biyoloji, Evrim & Karmaşık Sistemler',
    labelEn: 'Biology, Evolution & Complex Systems',
    primary: '#34D399',
    secondary: '#F59E0B',
    accent: '#38BDF8',
    captionTr: 'Çift sarmal bilgi kodlaması, adaptif çekici ve biyolojik öz-örgütlenme',
    captionEn: 'Double-helix information encoding, adaptive attractor, and self-organization',
    patterns: [
      /biyoloj|biolog|evrim|evolution|genetik|genetic|dna|yaşam|life|organizma|organism|karmaşık|complex\s*system|kaos|chaos|ekoloji|ecolog/i,
    ],
  },
  {
    id: 'epistemic-dialectic',
    code: 'EPIS',
    labelTr: 'Epistemoloji, Bilim Felsefesi & Mantık',
    labelEn: 'Epistemology, Philosophy of Science & Logic',
    primary: '#60A5FA',
    secondary: '#F59E0B',
    accent: '#34D399',
    captionTr: 'Tez-antitez-sentez kırılım prizması ve yanlışlanabilirlik çerçevesi',
    captionEn: 'Thesis-antithesis-synthesis refractive prism and falsifiability lattice',
    patterns: [
      /epistemoloj|epistemolog|bilgi\s*felsef|yanlışlanabilir|falsifiab|popper|kuhn|gödel|mantık|logic|paradoks|paradox|hakikat|truth|bilim|science|felsefe|philosoph|matematik|mathematic/i,
    ],
  },
  {
    id: 'ontology-cosmos',
    code: 'ONTG',
    labelTr: 'Ontoloji, Kozmoloji & Varlık Sentezi',
    labelEn: 'Ontology, Cosmology & Synthesis of Being',
    primary: '#F59E0B',
    secondary: '#818CF8',
    accent: '#38BDF8',
    captionTr: 'Kozmik varlık katmanları, köken odağı ve harmonik yörünge geometrisi',
    captionEn: 'Cosmological ontological shells, primordial origin, and harmonic orbits',
    patterns: [
      /ontoloj|ontolog|varlık|being|metafizik|metaphysic|gerçeklik|reality|yaratıcı|creator|tanrı|god|kozmoloj|cosmolog|evren|universe|büyük\s*patlama|big\s*bang|çoklu\s*evren|multiverse/i,
    ],
  },
];

function fnv1aHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createPrng(seed: number): () => number {
  let s = seed || 0x9e3779b9;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

function selectTopicArchetype(article: Article, titleText: string, abstractText: string): ArchetypeMeta {
  const combined = `${titleText} ${titleText} ${abstractText} ${article.category || ''} ${article.simulation?.type || ''}`;

  // Score each archetype with weighted title hits + body hits
  let best = ARCHETYPES[ARCHETYPES.length - 1];
  let bestScore = -1;

  for (const arch of ARCHETYPES) {
    let score = 0;
    for (const pattern of arch.patterns) {
      const titleMatches = titleText.match(new RegExp(pattern.source, 'gi')) || [];
      const bodyMatches = combined.match(new RegExp(pattern.source, 'gi')) || [];
      score += titleMatches.length * 4 + bodyMatches.length;
    }
    if (score > bestScore) {
      bestScore = score;
      best = arch;
    }
  }

  if (bestScore > 0) return best;

  // Deterministic domain-aligned fallback based on category
  const cat = (article.category || '').toLowerCase();
  if (cat.includes('kuantum')) return ARCHETYPES[2];
  if (cat.includes('kozmoloji') || cat.includes('holografi')) return ARCHETYPES[0];
  if (cat.includes('zihin') || cat.includes('bilinç')) return ARCHETYPES[6];
  if (cat.includes('epistemoloji') || cat.includes('bilim')) return ARCHETYPES[10];
  if (cat.includes('yazılım') || cat.includes('proje')) return ARCHETYPES[8];
  return ARCHETYPES[11];
}

export const ArticleTopicAnimation: React.FC<ArticleTopicAnimationProps> = ({
  article,
  language,
  compact = false,
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const isTr = language === 'tr';

  const spec = useMemo(() => {
    const titleTr = getLocalizedText(article.title, 'tr');
    const titleEn = getLocalizedText(article.title, 'en');
    const abstractTr = getLocalizedText(article.abstract, 'tr');
    const abstractEn = getLocalizedText(article.abstract, 'en');
    const displayTitle = getLocalizedText(article.title, language) || titleTr || titleEn;

    const archetype = selectTopicArchetype(
      article,
      `${titleTr} ${titleEn}`,
      `${abstractTr} ${abstractEn}`
    );

    const seed = fnv1aHash(
      `sciphi-topic-anim-v1:${article.id}:${article.slug}:${article.sha256Signature || ''}`
    );
    const rand = createPrng(seed);

    const sigHex = (seed >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 6);
    const articleNum =
      article.figureNumber?.replace(/[^0-9]/g, '') ||
      String((seed % 320) + 1);

    // Article-unique parametric motion & geometry constants
    const nodeCount = 5 + Math.floor(rand() * 6); // 5..10 unique nodes
    const orbitDurationSec = Number((12 + rand() * 14).toFixed(1)); // 12.0s..26.0s
    const pulseDurationSec = Number((3.4 + rand() * 3.2).toFixed(1)); // 3.4s..6.6s
    const flowDurationSec = Number((6.2 + rand() * 5.4).toFixed(1)); // 6.2s..11.6s
    const waveFreq = 1.6 + rand() * 1.9;
    const wavePhase = rand() * Math.PI * 2;
    const tiltDeg = Math.round(-22 + rand() * 44);
    const ringCount = 3 + Math.floor(rand() * 3); // 3..5

    // Generate deterministic wave paths for wave-based archetypes
    const buildSinePath = (amp: number, freq: number, phase: number, yCenter: number) => {
      const pts: string[] = [];
      for (let x = 24; x <= 376; x += 8) {
        const t = (x - 24) / 352;
        const envelope = Math.sin(t * Math.PI);
        const y = yCenter + Math.sin(t * Math.PI * 2 * freq + phase) * amp * (0.35 + 0.65 * envelope);
        pts.push(`${x === 24 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return pts.join(' ');
    };

    const primaryWavePath = buildSinePath(24 + rand() * 16, waveFreq, wavePhase, 105);
    const secondaryWavePath = buildSinePath(16 + rand() * 12, waveFreq * 1.45, wavePhase + 1.35, 105);

    // Generate unique particle/node coordinates
    const nodes = Array.from({ length: nodeCount }, (_, idx) => {
      const angle = (idx / nodeCount) * Math.PI * 2 + rand() * 0.45;
      const radius = 32 + rand() * 44;
      return {
        idx,
        x: Number((200 + Math.cos(angle) * radius * 1.55).toFixed(1)),
        y: Number((105 + Math.sin(angle) * radius * 0.88).toFixed(1)),
        r: Number((2.4 + rand() * 2.6).toFixed(1)),
        delay: Number((rand() * 2.8).toFixed(2)),
        angleDeg: Math.round((angle * 180) / Math.PI),
      };
    });

    // Generate deterministic cellular matrix states for computation archetype
    const gridCells = Array.from({ length: 32 }, (_, idx) => ({
      col: idx % 8,
      row: Math.floor(idx / 8),
      active: rand() > 0.44,
      delay: Number((rand() * 3.5).toFixed(2)),
    }));

    return {
      archetype,
      sigCode: `ANM-${articleNum} · ${archetype.code}-${sigHex}`,
      displayTitle,
      nodeCount,
      orbitDurationSec,
      pulseDurationSec,
      flowDurationSec,
      tiltDeg,
      ringCount,
      primaryWavePath,
      secondaryWavePath,
      nodes,
      gridCells,
      seed,
    };
  }, [article, language]);

  const { archetype } = spec;
  const uid = `anm-${article.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const renderKineticScene = () => {
    switch (archetype.id) {
      case 'holographic-horizon':
        return (
          <g>
            {/* Outer holographic boundary encoding ring */}
            <g
              className="sciphi-topic-orbit"
              style={{
                transformOrigin: '200px 105px',
                animationDuration: `${spec.orbitDurationSec}s`,
              }}
            >
              <circle
                cx="200"
                cy="105"
                r="76"
                fill="none"
                stroke={archetype.primary}
                strokeWidth="1.2"
                strokeDasharray="6 4"
                opacity="0.72"
              />
              {spec.nodes.map((n) => (
                <line
                  key={`geo-${n.idx}`}
                  x1={200 + Math.cos((n.angleDeg * Math.PI) / 180) * 76}
                  y1={105 + Math.sin((n.angleDeg * Math.PI) / 180) * 76}
                  x2={200 + Math.cos(((n.angleDeg + 135) * Math.PI) / 180) * 76}
                  y2={105 + Math.sin(((n.angleDeg + 135) * Math.PI) / 180) * 76}
                  stroke={archetype.accent}
                  strokeWidth="0.75"
                  opacity="0.34"
                />
              ))}
            </g>
            {/* Counter-rotating event horizon geodesics */}
            <g
              className="sciphi-topic-orbit-rev"
              style={{
                transformOrigin: '200px 105px',
                animationDuration: `${(spec.orbitDurationSec * 0.72).toFixed(1)}s`,
              }}
            >
              <ellipse
                cx="200"
                cy="105"
                rx="64"
                ry="26"
                transform={`rotate(${spec.tiltDeg} 200 105)`}
                fill="none"
                stroke={archetype.secondary}
                strokeWidth="1.35"
                strokeDasharray="10 5"
                opacity="0.85"
              />
              <circle cx="264" cy="105" r="3.4" fill={archetype.secondary} />
              <circle cx="136" cy="105" r="2.8" fill={archetype.primary} />
            </g>
            {/* Gravitational well core */}
            <circle
              cx="200"
              cy="105"
              r="24"
              fill="#020617"
              stroke={archetype.primary}
              strokeWidth="1.6"
              className="sciphi-topic-breathe"
              style={{ transformOrigin: '200px 105px', animationDuration: `${spec.pulseDurationSec}s` }}
            />
            <circle cx="200" cy="105" r="34" fill="none" stroke={archetype.secondary} strokeWidth="0.8" opacity="0.45" />
          </g>
        );

      case 'entanglement-bell':
        return (
          <g>
            {/* Non-local correlation bridge */}
            <path
              d="M 105 105 C 155 58, 245 152, 295 105"
              fill="none"
              stroke={archetype.primary}
              strokeWidth="1.8"
              strokeDasharray="8 6"
              className="sciphi-topic-dash"
              style={{ animationDuration: `${spec.flowDurationSec}s` }}
            />
            <path
              d="M 105 105 C 155 152, 245 58, 295 105"
              fill="none"
              stroke={archetype.secondary}
              strokeWidth="1.4"
              strokeDasharray="6 8"
              className="sciphi-topic-dash-rev"
              style={{ animationDuration: `${(spec.flowDurationSec * 1.15).toFixed(1)}s` }}
            />
            {/* Particle A spinor */}
            <g
              className="sciphi-topic-orbit"
              style={{ transformOrigin: '105px 105px', animationDuration: `${spec.orbitDurationSec}s` }}
            >
              <circle cx="105" cy="105" r="36" fill="none" stroke={archetype.primary} strokeWidth="1.2" opacity="0.7" />
              <ellipse cx="105" cy="105" rx="36" ry="14" fill="none" stroke={archetype.accent} strokeWidth="1" opacity="0.65" />
              <circle cx="141" cy="105" r="3.5" fill={archetype.primary} />
            </g>
            {/* Particle B antipodal spinor */}
            <g
              className="sciphi-topic-orbit-rev"
              style={{ transformOrigin: '295px 105px', animationDuration: `${spec.orbitDurationSec}s` }}
            >
              <circle cx="295" cy="105" r="36" fill="none" stroke={archetype.secondary} strokeWidth="1.2" opacity="0.7" />
              <ellipse cx="295" cy="105" rx="36" ry="14" fill="none" stroke={archetype.accent} strokeWidth="1" opacity="0.65" />
              <circle cx="259" cy="105" r="3.5" fill={archetype.secondary} />
            </g>
            <circle cx="105" cy="105" r="6" fill={archetype.primary} />
            <circle cx="295" cy="105" r="6" fill={archetype.secondary} />
            <circle
              cx="200"
              cy="105"
              r="5"
              fill={archetype.accent}
              className="sciphi-topic-breathe"
              style={{ transformOrigin: '200px 105px', animationDuration: `${spec.pulseDurationSec}s` }}
            />
          </g>
        );

      case 'quantum-wave':
        return (
          <g>
            {/* Dual-slit aperture barrier */}
            <line x1="112" y1="24" x2="112" y2="74" stroke="#64748B" strokeWidth="2.5" />
            <line x1="112" y1="90" x2="112" y2="120" stroke="#64748B" strokeWidth="2.5" />
            <line x1="112" y1="136" x2="112" y2="186" stroke="#64748B" strokeWidth="2.5" />
            {/* Wavefunction probability amplitude paths */}
            <path
              d={spec.primaryWavePath}
              fill="none"
              stroke={archetype.primary}
              strokeWidth="2"
              strokeDasharray="12 5"
              className="sciphi-topic-dash"
              style={{ animationDuration: `${spec.flowDurationSec}s` }}
            />
            <path
              d={spec.secondaryWavePath}
              fill="none"
              stroke={archetype.secondary}
              strokeWidth="1.4"
              strokeDasharray="7 6"
              opacity="0.82"
              className="sciphi-topic-dash-rev"
              style={{ animationDuration: `${(spec.flowDurationSec * 1.25).toFixed(1)}s` }}
            />
            {/* Expanding interference rings from slits */}
            {[22, 42, 62].map((rad, idx) => (
              <g
                key={`slit-r-${rad}`}
                className="sciphi-topic-breathe"
                style={{
                  transformOrigin: '112px 105px',
                  animationDuration: `${(spec.pulseDurationSec + idx * 0.7).toFixed(1)}s`,
                }}
              >
                <path
                  d={`M 112 ${82 - rad} A ${rad} ${rad} 0 0 1 112 ${82 + rad}`}
                  fill="none"
                  stroke={archetype.primary}
                  strokeWidth="0.9"
                  opacity="0.45"
                />
                <path
                  d={`M 112 ${128 - rad} A ${rad} ${rad} 0 0 1 112 ${128 + rad}`}
                  fill="none"
                  stroke={archetype.accent}
                  strokeWidth="0.9"
                  opacity="0.4"
                />
              </g>
            ))}
          </g>
        );

      case 'relativity-lightcone':
        return (
          <g>
            {/* Future and past Minkowski light cones */}
            <polygon
              points="200,105 128,28 272,28"
              fill={archetype.primary}
              fillOpacity="0.11"
              stroke={archetype.primary}
              strokeWidth="1.2"
            />
            <polygon
              points="200,105 128,182 272,182"
              fill={archetype.secondary}
              fillOpacity="0.1"
              stroke={archetype.secondary}
              strokeWidth="1.2"
            />
            <ellipse cx="200" cy="28" rx="72" ry="11" fill="none" stroke={archetype.primary} strokeWidth="1.2" />
            <ellipse cx="200" cy="182" rx="72" ry="11" fill="none" stroke={archetype.secondary} strokeWidth="1.2" />
            {/* Tilted simultaneity plane */}
            <g
              className="sciphi-topic-sway"
              style={{ transformOrigin: '200px 105px', animationDuration: `${(spec.pulseDurationSec * 1.4).toFixed(1)}s` }}
            >
              <line x1="60" y1="122" x2="340" y2="88" stroke={archetype.accent} strokeWidth="1.3" strokeDasharray="6 4" />
              <line x1="168" y1="184" x2="232" y2="26" stroke="#E2E8F0" strokeWidth="1.4" />
            </g>
            {/* Worldline causal pulse */}
            <path
              d="M 192 182 Q 208 140 200 105 Q 190 65 212 28"
              fill="none"
              stroke={archetype.primary}
              strokeWidth="2"
              strokeDasharray="7 5"
              className="sciphi-topic-dash"
              style={{ animationDuration: `${spec.flowDurationSec}s` }}
            />
            <circle cx="200" cy="105" r="4.5" fill="#FFFFFF" />
          </g>
        );

      case 'entropy-thermo':
        return (
          <g>
            {/* Ordered chamber vs dispersed high-entropy chamber */}
            <rect x="44" y="34" width="136" height="142" fill="none" stroke="#334155" strokeWidth="1" />
            <rect x="220" y="34" width="136" height="142" fill="none" stroke="#334155" strokeWidth="1" />
            <line
              x1="180"
              y1="105"
              x2="220"
              y2="105"
              stroke={archetype.primary}
              strokeWidth="1.8"
              strokeDasharray="5 4"
              className="sciphi-topic-dash"
              style={{ animationDuration: `${spec.flowDurationSec}s` }}
            />
            {/* Ordered low-entropy lattice */}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
              const cx = 74 + (i % 3) * 34;
              const cy = 66 + Math.floor(i / 3) * 38;
              return (
                <circle
                  key={`ord-${i}`}
                  cx={cx}
                  cy={cy}
                  r="4"
                  fill={archetype.secondary}
                  className="sciphi-topic-breathe"
                  style={{
                    transformOrigin: `${cx}px ${cy}px`,
                    animationDuration: `${(spec.pulseDurationSec + (i % 3) * 0.4).toFixed(1)}s`,
                  }}
                />
              );
            })}
            {/* Diffusing high-entropy ensemble */}
            {spec.nodes.map((n) => {
              const px = 234 + ((n.idx * 37 + spec.seed) % 108);
              const py = 46 + ((n.idx * 53 + spec.seed) % 118);
              return (
                <circle
                  key={`ent-${n.idx}`}
                  cx={px}
                  cy={py}
                  r={n.r + 0.8}
                  fill={n.idx % 2 === 0 ? archetype.primary : archetype.accent}
                  className="sciphi-topic-drift"
                  style={{
                    animationDuration: `${(4.2 + (n.idx % 4) * 1.1).toFixed(1)}s`,
                    animationDelay: `${n.delay}s`,
                  }}
                />
              );
            })}
          </g>
        );

      case 'neural-synapse':
        return (
          <g>
            {/* Layered cortical nodes and traveling synaptic pulses */}
            {spec.nodes.map((n, i) => {
              const next = spec.nodes[(i + 1) % spec.nodes.length];
              const skip = spec.nodes[(i + 2) % spec.nodes.length];
              return (
                <g key={`syn-${n.idx}`}>
                  <line
                    x1={n.x}
                    y1={n.y}
                    x2={next.x}
                    y2={next.y}
                    stroke={archetype.primary}
                    strokeWidth="1.2"
                    strokeDasharray="6 6"
                    opacity="0.72"
                    className="sciphi-topic-dash"
                    style={{ animationDuration: `${(spec.flowDurationSec * 0.85).toFixed(1)}s` }}
                  />
                  <line
                    x1={n.x}
                    y1={n.y}
                    x2={skip.x}
                    y2={skip.y}
                    stroke={archetype.secondary}
                    strokeWidth="0.75"
                    opacity="0.35"
                  />
                </g>
              );
            })}
            {spec.nodes.map((n) => (
              <g key={`neu-${n.idx}`}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={n.r + 3.5}
                  fill="none"
                  stroke={archetype.accent}
                  strokeWidth="0.9"
                  opacity="0.55"
                  className="sciphi-topic-breathe"
                  style={{
                    transformOrigin: `${n.x}px ${n.y}px`,
                    animationDuration: `${(spec.pulseDurationSec + (n.idx % 3) * 0.5).toFixed(1)}s`,
                  }}
                />
                <circle cx={n.x} cy={n.y} r={n.r + 1} fill={archetype.primary} />
              </g>
            ))}
          </g>
        );

      case 'consciousness-qualia':
        return (
          <g>
            {Array.from({ length: spec.ringCount }, (_, i) => {
              const r = 20 + i * 16;
              return (
                <circle
                  key={`q-ring-${i}`}
                  cx="200"
                  cy="105"
                  r={r}
                  fill="none"
                  stroke={i % 2 === 0 ? archetype.primary : archetype.secondary}
                  strokeWidth={i === 0 ? 1.8 : 1.1}
                  strokeDasharray={i % 2 === 0 ? 'none' : '8 5'}
                  opacity={0.85 - i * 0.12}
                  className={i % 2 === 0 ? 'sciphi-topic-breathe' : 'sciphi-topic-orbit'}
                  style={{
                    transformOrigin: '200px 105px',
                    animationDuration: `${(spec.pulseDurationSec + i * 1.4).toFixed(1)}s`,
                  }}
                />
              );
            })}
            <path
              d={spec.primaryWavePath}
              fill="none"
              stroke={archetype.accent}
              strokeWidth="1.2"
              opacity="0.65"
              strokeDasharray="6 6"
              className="sciphi-topic-dash"
              style={{ animationDuration: `${spec.flowDurationSec}s` }}
            />
            <circle cx="200" cy="105" r="7" fill={archetype.primary} />
          </g>
        );

      case 'agency-bifurcation':
        return (
          <g>
            {/* Deterministic trunk splitting into volitional branches */}
            <path
              d="M 42 105 L 138 105"
              stroke="#94A3B8"
              strokeWidth="2.2"
              strokeDasharray="8 4"
              className="sciphi-topic-dash"
              style={{ animationDuration: `${spec.flowDurationSec}s` }}
            />
            {[
              { d: 'M 138 105 C 185 105, 200 44, 344 40', color: archetype.primary },
              { d: 'M 138 105 C 190 105, 210 74, 344 82', color: archetype.secondary },
              { d: 'M 138 105 C 190 105, 210 136, 344 128', color: archetype.accent },
              { d: 'M 138 105 C 185 105, 200 166, 344 170', color: archetype.primary },
            ].map((br, idx) => (
              <g key={`br-${idx}`}>
                <path
                  d={br.d}
                  fill="none"
                  stroke={br.color}
                  strokeWidth="1.7"
                  strokeDasharray="9 5"
                  className={idx % 2 === 0 ? 'sciphi-topic-dash' : 'sciphi-topic-dash-rev'}
                  style={{ animationDuration: `${(spec.flowDurationSec + idx * 0.8).toFixed(1)}s` }}
                />
                <circle
                  cx="344"
                  cy={40 + idx * 43}
                  r="4.2"
                  fill={br.color}
                  className="sciphi-topic-breathe"
                  style={{
                    transformOrigin: `344px ${40 + idx * 43}px`,
                    animationDuration: `${(spec.pulseDurationSec + idx * 0.4).toFixed(1)}s`,
                  }}
                />
              </g>
            ))}
            <circle cx="138" cy="105" r="5.5" fill="#FFFFFF" stroke={archetype.primary} strokeWidth="2" />
          </g>
        );

      case 'computation-grid':
        return (
          <g>
            {/* Discrete state-transition cellular matrix */}
            {spec.gridCells.map((cell, idx) => {
              const x = 72 + cell.col * 32;
              const y = 41 + cell.row * 32;
              return (
                <rect
                  key={`cell-${idx}`}
                  x={x}
                  y={y}
                  width="24"
                  height="24"
                  rx="2"
                  fill={cell.active ? archetype.primary : '#1E293B'}
                  fillOpacity={cell.active ? 0.32 : 0.65}
                  stroke={cell.active ? archetype.primary : '#334155'}
                  strokeWidth="1"
                  className={cell.active ? 'sciphi-topic-breathe' : undefined}
                  style={
                    cell.active
                      ? {
                          transformOrigin: `${x + 12}px ${y + 12}px`,
                          animationDuration: `${(spec.pulseDurationSec + (idx % 4) * 0.5).toFixed(1)}s`,
                          animationDelay: `${cell.delay}s`,
                        }
                      : undefined
                  }
                />
              );
            })}
            {/* Sweeping algorithmic register scanline */}
            <line
              x1="64"
              y1="34"
              x2="64"
              y2="174"
              stroke={archetype.accent}
              strokeWidth="1.8"
              opacity="0.85"
              className="sciphi-topic-scan"
              style={{ animationDuration: `${(spec.flowDurationSec * 0.9).toFixed(1)}s` }}
            />
          </g>
        );

      case 'biology-helix':
        return (
          <g>
            <path
              d={spec.primaryWavePath}
              fill="none"
              stroke={archetype.primary}
              strokeWidth="2.1"
              strokeDasharray="10 4"
              className="sciphi-topic-dash"
              style={{ animationDuration: `${spec.flowDurationSec}s` }}
            />
            <path
              d={spec.secondaryWavePath}
              fill="none"
              stroke={archetype.secondary}
              strokeWidth="2.1"
              strokeDasharray="10 4"
              className="sciphi-topic-dash-rev"
              style={{ animationDuration: `${spec.flowDurationSec}s` }}
            />
            {/* Base-pair rungs */}
            {Array.from({ length: 11 }, (_, i) => {
              const x = 52 + i * 29;
              const yOffset = Math.sin(i * 0.72 + spec.tiltDeg * 0.04) * 28;
              return (
                <g key={`rung-${i}`}>
                  <line
                    x1={x}
                    y1={105 - yOffset}
                    x2={x}
                    y2={105 + yOffset}
                    stroke={archetype.accent}
                    strokeWidth="1.1"
                    opacity="0.58"
                  />
                  <circle cx={x} cy={105 - yOffset} r="3" fill={archetype.primary} />
                  <circle cx={x} cy={105 + yOffset} r="3" fill={archetype.secondary} />
                </g>
              );
            })}
          </g>
        );

      case 'epistemic-dialectic':
        return (
          <g>
            {/* Rotating thesis-antithesis-synthesis geometric triad */}
            <g
              className="sciphi-topic-orbit"
              style={{ transformOrigin: '200px 105px', animationDuration: `${spec.orbitDurationSec}s` }}
            >
              <polygon
                points="200,34 268,148 132,148"
                fill={archetype.primary}
                fillOpacity="0.1"
                stroke={archetype.primary}
                strokeWidth="1.5"
              />
              <circle cx="200" cy="34" r="4.2" fill={archetype.primary} />
              <circle cx="268" cy="148" r="4.2" fill={archetype.secondary} />
              <circle cx="132" cy="148" r="4.2" fill={archetype.accent} />
            </g>
            <g
              className="sciphi-topic-orbit-rev"
              style={{ transformOrigin: '200px 105px', animationDuration: `${(spec.orbitDurationSec * 0.8).toFixed(1)}s` }}
            >
              <polygon
                points="200,164 252,74 148,74"
                fill="none"
                stroke={archetype.secondary}
                strokeWidth="1.2"
                strokeDasharray="6 4"
                opacity="0.78"
              />
            </g>
            <circle
              cx="200"
              cy="105"
              r="6"
              fill={archetype.accent}
              className="sciphi-topic-breathe"
              style={{ transformOrigin: '200px 105px', animationDuration: `${spec.pulseDurationSec}s` }}
            />
          </g>
        );

      case 'ontology-cosmos':
      default:
        return (
          <g>
            <g
              className="sciphi-topic-orbit"
              style={{ transformOrigin: '200px 105px', animationDuration: `${spec.orbitDurationSec}s` }}
            >
              <ellipse
                cx="200"
                cy="105"
                rx="98"
                ry="44"
                transform={`rotate(${spec.tiltDeg} 200 105)`}
                fill="none"
                stroke={archetype.primary}
                strokeWidth="1.2"
                strokeDasharray="7 4"
                opacity="0.75"
              />
              <circle cx="298" cy="105" r="3.8" fill={archetype.primary} />
            </g>
            <g
              className="sciphi-topic-orbit-rev"
              style={{ transformOrigin: '200px 105px', animationDuration: `${(spec.orbitDurationSec * 0.72).toFixed(1)}s` }}
            >
              <ellipse
                cx="200"
                cy="105"
                rx="74"
                ry="58"
                transform={`rotate(${-spec.tiltDeg} 200 105)`}
                fill="none"
                stroke={archetype.secondary}
                strokeWidth="1.1"
                opacity="0.7"
              />
              <circle cx="126" cy="105" r="3.2" fill={archetype.accent} />
            </g>
            <circle
              cx="200"
              cy="105"
              r="18"
              fill={archetype.primary}
              fillOpacity="0.2"
              stroke={archetype.primary}
              strokeWidth="1.6"
              className="sciphi-topic-breathe"
              style={{ transformOrigin: '200px 105px', animationDuration: `${spec.pulseDurationSec}s` }}
            />
            <circle cx="200" cy="105" r="5" fill="#FFFFFF" />
          </g>
        );
    }
  };

  return (
    <figure
      aria-label={`${isTr ? 'Makaleye Özel Konu Uyumlu Animasyon' : 'Article-Unique Topic-Aligned Animation'}: ${spec.displayTitle}`}
      className={`bg-[#FBF9F5] border border-stone-300 rounded-xs overflow-hidden ${
        isPaused ? 'sciphi-anim-paused' : ''
      }`}
    >
      {/* Clean unboxed typographic header bar */}
      <div className="px-3.5 py-2 border-b border-stone-200 flex items-center justify-between gap-2 bg-[#F5F2EB]">
        <div className="min-w-0 flex items-center gap-2 text-[11px] font-mono text-stone-700 truncate">
          <span className="font-semibold text-[#1E3A8A] shrink-0">
            {isTr ? 'Makale Animasyonu' : 'Article Animation'}
          </span>
          <span aria-hidden="true" className="text-stone-400">
            ·
          </span>
          <span className="truncate text-stone-800 font-medium">
            {isTr ? archetype.labelTr : archetype.labelEn}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsPaused((prev) => !prev)}
          aria-pressed={isPaused}
          aria-label={isPaused ? (isTr ? 'Animasyonu Oynat' : 'Play Animation') : (isTr ? 'Animasyonu Duraklat' : 'Pause Animation')}
          className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono font-semibold text-stone-800 bg-white hover:bg-stone-100 border border-stone-300 rounded-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
          <span>{isPaused ? (isTr ? 'Oynat' : 'Play') : (isTr ? 'Duraklat' : 'Pause')}</span>
        </button>
      </div>

      {/* Calibrated Dark Scientific Instrument SVG Viewport */}
      <div className={`relative bg-[#0B1120] ${compact ? 'px-2 py-1.5' : 'px-3 py-2'}`}>
        <svg
          id={uid}
          viewBox="0 0 400 210"
          role="img"
          aria-label={`${isTr ? archetype.labelTr : archetype.labelEn} — ${spec.displayTitle}`}
          className={`w-full block ${compact ? 'h-40 sm:h-44' : 'h-48 sm:h-52'}`}
        >
          <defs>
            <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={archetype.primary} stopOpacity="0.16" />
              <stop offset="100%" stopColor="#0B1120" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle calibrated coordinate grid */}
          <rect x="0" y="0" width="400" height="210" fill="#0B1120" />
          <rect x="0" y="0" width="400" height="210" fill={`url(#${uid}-glow)`} />
          <g stroke="#1E293B" strokeWidth="0.6" opacity="0.7">
            <line x1="20" y1="105" x2="380" y2="105" />
            <line x1="200" y1="16" x2="200" y2="194" />
            <line x1="110" y1="16" x2="110" y2="194" strokeDasharray="3 5" />
            <line x1="290" y1="16" x2="290" y2="194" strokeDasharray="3 5" />
            <line x1="20" y1="55" x2="380" y2="55" strokeDasharray="3 5" />
            <line x1="20" y1="155" x2="380" y2="155" strokeDasharray="3 5" />
          </g>

          {/* Topic-matched, per-article uniquely parameterized kinetic artwork */}
          {renderKineticScene()}

          {/* Quiet corner accession coordinate label */}
          <text
            x="14"
            y="198"
            fill="#94A3B8"
            fontSize="9"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
          >
            {spec.sigCode}
          </text>
          <text
            x="386"
            y="198"
            textAnchor="end"
            fill="#94A3B8"
            fontSize="9"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
          >
            T={spec.orbitDurationSec}s · N={spec.nodeCount}
          </text>
        </svg>
      </div>

      {/* Editorial figure caption */}
      <figcaption className="px-3.5 py-2 border-t border-stone-200 text-[11px] font-serif italic text-stone-600 flex flex-wrap items-center justify-between gap-2">
        <span>{isTr ? archetype.captionTr : archetype.captionEn}</span>
        <span className="font-mono not-italic text-[10px] text-stone-500 tabular-nums">
          {spec.sigCode}
        </span>
      </figcaption>
    </figure>
  );
};
