import React, { useMemo } from 'react';
import type { Article, LanguageCode } from '../types';
import { getLocalizedText } from '../i18n/translations';

interface ArticleUniqueVisualProps {
  article: Article;
  language: LanguageCode;
  compact?: boolean;
}

const VISUAL_UI_LABELS: Partial<
  Record<
    LanguageCode,
    {
      badge: string;
      uniqueTag: string;
      equationLabel: string;
      captionPrefix: string;
    }
  >
> = {
  tr: {
    badge: 'MAKALEYE ÖZGÜ BİLİMSEL GÖRSEL',
    uniqueTag: 'Özgün Görsel Plaka',
    equationLabel: 'Formal İmza',
    captionPrefix: 'Şekil',
  },
  en: {
    badge: 'ARTICLE-UNIQUE SCIENTIFIC FIGURE',
    uniqueTag: 'Unique Visual Plate',
    equationLabel: 'Formal Signature',
    captionPrefix: 'Figure',
  },
  de: {
    badge: 'ARTIKELSPEZIFISCHE WISSENSCHAFTSGRAFIK',
    uniqueTag: 'Einzigartige Bildtafel',
    equationLabel: 'Formale Signatur',
    captionPrefix: 'Abb.',
  },
  fr: {
    badge: 'ILLUSTRATION SCIENTIFIQUE PROPRE À L’ARTICLE',
    uniqueTag: 'Planche Visuelle Unique',
    equationLabel: 'Signature Formelle',
    captionPrefix: 'Figure',
  },
  es: {
    badge: 'ILUSTRACIÓN CIENTÍFICA ÚNICA DEL ARTÍCULO',
    uniqueTag: 'Lámina Visual Única',
    equationLabel: 'Firma Formal',
    captionPrefix: 'Figura',
  },
  ru: {
    badge: 'УНИКАЛЬНАЯ НАУЧНАЯ ИЛЛЮСТРАЦИЯ СТАТЬИ',
    uniqueTag: 'Уникальная иллюстрация',
    equationLabel: 'Формальная сигнатура',
    captionPrefix: 'Рис.',
  },
  ar: {
    badge: 'شكل علمي فريد خاص بالمقال',
    uniqueTag: 'لوحة بصرية فريدة',
    equationLabel: 'التوقيع الرياضي',
    captionPrefix: 'شكل',
  },
  zh: {
    badge: '文章专属科学图解',
    uniqueTag: '专属视觉图版',
    equationLabel: '数学特征',
    captionPrefix: '图',
  },
  ja: {
    badge: '論文固有の科学図版',
    uniqueTag: '固有ビジュアル図版',
    equationLabel: '数理シグネチャ',
    captionPrefix: '図',
  },
  pt: {
    badge: 'ILUSTRAÇÃO CIENTÍFICA ÚNICA DO ARTIGO',
    uniqueTag: 'Prancha Visual Única',
    equationLabel: 'Assinatura Formal',
    captionPrefix: 'Figura',
  },
  it: {
    badge: 'ILLUSTRAZIONE SCIENTIFICA UNICA DELL’ARTICOLO',
    uniqueTag: 'Tavola Visiva Unica',
    equationLabel: 'Firma Formale',
    captionPrefix: 'Figura',
  },
  ko: {
    badge: '논문 고유 과학 도판',
    uniqueTag: '고유 시각 도판',
    equationLabel: '수리적 서명',
    captionPrefix: '그림',
  },
  no: {
    badge: 'ARTIKKELUNIK VITENSKAPELIG FIGUR',
    uniqueTag: 'Unik visuell plate',
    equationLabel: 'Formell signatur',
    captionPrefix: 'Figur',
  },
  is: {
    badge: 'EINSTÖK VÍSINDAMYND GREINAR',
    uniqueTag: 'Einstök myndplata',
    equationLabel: 'Formleg undirskrift',
    captionPrefix: 'Mynd',
  },
  da: {
    badge: 'ARTIKELUNIK VIDENSKABELIG FIGUR',
    uniqueTag: 'Unik visuel tavle',
    equationLabel: 'Formel signatur',
    captionPrefix: 'Figur',
  },
  sv: {
    badge: 'ARTIKELUNIK VETENSKAPLIG FIGUR',
    uniqueTag: 'Unik visuell plansch',
    equationLabel: 'Formell signatur',
    captionPrefix: 'Figur',
  },
  nl: {
    badge: 'ARTIKELUNIEKE WETENSCHAPPELIJKE FIGUUR',
    uniqueTag: 'Unieke visuele plaat',
    equationLabel: 'Formele signatuur',
    captionPrefix: 'Figuur',
  },
  fi: {
    badge: 'ARTIKKELIKOHTAINEN TIETEELLINEN KUVA',
    uniqueTag: 'Yksilöllinen kuvalaatta',
    equationLabel: 'Muodollinen allekirjoitus',
    captionPrefix: 'Kuva',
  },
  ga: {
    badge: 'LÉARÁID EOLAÍOCH UATHÚIL AN AILT',
    uniqueTag: 'Pláta Amhairc Uathúil',
    equationLabel: 'Síniú Foirmiúil',
    captionPrefix: 'Fíor',
  },
  lb: {
    badge: 'ARTIKELSPEZIFESCH WËSSENSCHAFTSGRAFIK',
    uniqueTag: 'Eenzegaarteg Bildtafel',
    equationLabel: 'Formell Signatur',
    captionPrefix: 'Abb.',
  },
  rm: {
    badge: 'ILLUSTRAZIUN SCIENTIFICA UNICA DA L’ARTITGEL',
    uniqueTag: 'Tavla visuala unica',
    equationLabel: 'Signatura formala',
    captionPrefix: 'Figura',
  },
  ms: {
    badge: 'RAJAH SAINTIFIK UNIK ARTIKEL',
    uniqueTag: 'Plat Visual Unik',
    equationLabel: 'Tandatangan Formal',
    captionPrefix: 'Rajah',
  },
  ta: {
    badge: 'கட்டுரைக்கே உரிய அறிவியல் வரைபடம்',
    uniqueTag: 'தனித்துவ காட்சிப் பலகை',
    equationLabel: 'கணிதக் குறியீடு',
    captionPrefix: 'படம்',
  },
};

/** Deterministic FNV-1a 32-bit hash for unique per-article visual generation */
function fnv1aHash(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Seeded PRNG (Mulberry32) so every article gets an irreproducible, distinct visual geometry */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type VisualArchetype =
  | 'quantum-interference'
  | 'spacetime-curvature'
  | 'holographic-cosmos'
  | 'neural-lattice'
  | 'algorithmic-graph'
  | 'epistemic-constellation'
  | 'harmonic-sacred-geometry';

function resolveArchetype(article: Article, titleLower: string): VisualArchetype {
  const sim = article.simulation?.type;
  if (
    sim === 'quantum' ||
    /kuantum|quantum|qpu|dolanıklık|entangle|teleport|ışınla|qubit|kübit|belirsizlik|heisenberg/.test(
      titleLower
    )
  ) {
    return 'quantum-interference';
  }
  if (
    sim === 'spacetime' ||
    /zaman|time|görelilik|relativit|solucan|wormhole|ışık hızı|uzay|spacetime|kara delik|black hole/.test(
      titleLower
    )
  ) {
    return 'spacetime-curvature';
  }
  if (
    sim === 'holographic' ||
    sim === 'higgs' ||
    /hologra|evren|universe|cosmos|kozmo|big bang|büyük patlama|higgs|entropi|entropy|simülasyon|simulation/.test(
      titleLower
    )
  ) {
    return 'holographic-cosmos';
  }
  if (
    sim === 'consciousness' ||
    /bilinç|conscious|zihin|mind|beyin|brain|kalp|heart|rüya|dream|uyku|sleep|nöro|neuro/.test(
      titleLower
    )
  ) {
    return 'neural-lattice';
  }
  if (
    sim === 'software' ||
    /yapay zeka|artificial intelligence|robot|llm|algoritma|algorithm|bci|yazılım|software|sağlık|health|teknoloji|tech/.test(
      titleLower
    )
  ) {
    return 'algorithmic-graph';
  }
  if (
    /allah|tanrı|god|yaratılış|creation|peygamber|prophet|namaz|ibadet|kuran|quran|din|teoloji|theology|ruh|soul/.test(
      titleLower
    )
  ) {
    return 'harmonic-sacred-geometry';
  }
  return 'epistemic-constellation';
}

export const ArticleUniqueVisual: React.FC<ArticleUniqueVisualProps> = ({
  article,
  language,
  compact = false,
}) => {
  const ui = VISUAL_UI_LABELS[language] || VISUAL_UI_LABELS.en!;
  const title = getLocalizedText(article.title, language) || article.slug;

  const geometry = useMemo(() => {
    const seedStr = `${article.id}|${article.slug}|${article.sha256Signature || ''}|${article.figureNumber || ''}`;
    const seed = fnv1aHash(seedStr);
    const rng = mulberry32(seed);
    const titleLower = `${getLocalizedText(article.title, 'tr')} ${getLocalizedText(article.title, 'en')}`.toLowerCase();
    const archetype = resolveArchetype(article, titleLower);

    // Distinct archival palette variations per article (never breaking institutional #FBF9F5 / #1E3A8A theme)
    const accentPalettes = [
      { primary: '#1E3A8A', secondary: '#B45309', tertiary: '#047857', ink: '#0F172A' },
      { primary: '#1E40AF', secondary: '#0F766E', tertiary: '#92400E', ink: '#1C1917' },
      { primary: '#1D4ED8', secondary: '#7C2D12', tertiary: '#065F46', ink: '#0F172A' },
      { primary: '#172554', secondary: '#A16207', tertiary: '#0369A1', ink: '#1E293B' },
      { primary: '#0F172A', secondary: '#1E3A8A', tertiary: '#B45309', ink: '#1C1917' },
    ];
    const palette = accentPalettes[seed % accentPalettes.length];

    // Unique wave curves
    const freqA = 1.4 + rng() * 3.1;
    const freqB = 2.1 + rng() * 4.2;
    const phaseA = rng() * Math.PI * 2;
    const phaseB = rng() * Math.PI * 2;
    const ampA = 26 + rng() * 28;
    const ampB = 18 + rng() * 24;

    const buildWavePath = (freq: number, phase: number, amp: number, yCenter: number) => {
      const pts: string[] = [];
      for (let x = 32; x <= 608; x += 8) {
        const norm = (x - 32) / 576;
        const envelope = Math.sin(norm * Math.PI);
        const y = yCenter + Math.sin(norm * Math.PI * 2 * freq + phase) * amp * (0.35 + 0.65 * envelope);
        pts.push(`${x === 32 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return pts.join(' ');
    };

    const wave1 = buildWavePath(freqA, phaseA, ampA, 130);
    const wave2 = buildWavePath(freqB, phaseB, ampB, 130);

    // Unique constellation / lattice nodes
    const nodeCount = 9 + Math.floor(rng() * 8);
    const nodes = Array.from({ length: nodeCount }, (_, idx) => {
      const angle = (idx / nodeCount) * Math.PI * 2 + phaseA * 0.4;
      const radiusX = 72 + rng() * 145;
      const radiusY = 38 + rng() * 64;
      return {
        x: 320 + Math.cos(angle) * radiusX,
        y: 130 + Math.sin(angle) * radiusY,
        r: 2.8 + rng() * 4.2,
      };
    });

    // Unique orbital rings
    const ringCount = 3 + Math.floor(rng() * 4);
    const rings = Array.from({ length: ringCount }, (_, idx) => ({
      rx: 56 + idx * (28 + rng() * 14),
      ry: 24 + idx * (15 + rng() * 8),
      rot: -28 + rng() * 56,
      dash: idx % 2 === 0 ? 'none' : `${3 + Math.floor(rng() * 5)} ${3 + Math.floor(rng() * 4)}`,
    }));

    // Unique curvature grid lines (spacetime)
    const warpDepth = 22 + rng() * 38;
    const warpX = 240 + rng() * 160;
    const gridLines = Array.from({ length: 7 }, (_, i) => {
      const yBase = 48 + i * 28;
      const pts: string[] = [];
      for (let x = 40; x <= 600; x += 20) {
        const dx = (x - warpX) / 110;
        const dy = (yBase - 130) / 90;
        const pull = Math.exp(-(dx * dx + dy * dy)) * warpDepth;
        const y = yBase + (yBase >= 130 ? -pull * 0.55 : pull * 0.85);
        pts.push(`${x === 40 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
      }
      return pts.join(' ');
    });

    // Unique harmonic polygon petals (sacred geometry / holography)
    const sides = 5 + (seed % 7);
    const polyPoints = Array.from({ length: sides }, (_, idx) => {
      const ang = (idx / sides) * Math.PI * 2 - Math.PI / 2 + phaseA * 0.15;
      return {
        x: 320 + Math.cos(ang) * 86,
        y: 130 + Math.sin(ang) * 86,
        ix: 320 + Math.cos(ang + Math.PI / sides) * 44,
        iy: 130 + Math.sin(ang + Math.PI / sides) * 44,
      };
    });

    // Unique fingerprint bars
    const fingerprintBars = Array.from({ length: 16 }, () => 8 + Math.floor(rng() * 26));

    return {
      seedHex: seed.toString(16).toUpperCase().padStart(8, '0'),
      archetype,
      palette,
      wave1,
      wave2,
      nodes,
      rings,
      gridLines,
      polyPoints,
      warpX,
      fingerprintBars,
    };
  }, [article]);

  const figNum = article.figureNumber || `FIG-${geometry.seedHex.slice(0, 4)}`;
  const shortEq = (article.simulation?.equationLatex || '').slice(0, 46);

  return (
    <figure className="bg-[#FBF9F5] border border-stone-300 rounded-xs overflow-hidden">
      <div className="px-3.5 py-2 bg-[#F2EFE7] border-b border-stone-300 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
        <span className="font-semibold text-[#1E3A8A] tracking-wide">
          {ui.badge} · {figNum}
        </span>
        <span className="text-stone-600 tabular-nums">
          ID #{geometry.seedHex}
        </span>
      </div>

      <div className={compact ? 'p-2.5 bg-[#FAF8F3]' : 'p-3.5 bg-[#FAF8F3]'}>
        <svg
          viewBox="0 0 640 260"
          role="img"
          aria-label={`${ui.captionPrefix} ${figNum}: ${title}`}
          className="w-full h-auto block border border-stone-200 bg-[#FBF9F5]"
        >
          <defs>
            <pattern
              id={`grid-${geometry.seedHex}`}
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="#E7E2D8"
                strokeWidth="0.7"
              />
            </pattern>
            <radialGradient id={`glow-${geometry.seedHex}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={geometry.palette.primary} stopOpacity="0.16" />
              <stop offset="65%" stopColor={geometry.palette.secondary} stopOpacity="0.05" />
              <stop offset="100%" stopColor="#FBF9F5" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle Archival Graph Paper Background */}
          <rect x="0" y="0" width="640" height="260" fill={`url(#grid-${geometry.seedHex})`} />
          <ellipse cx="320" cy="130" rx="230" ry="105" fill={`url(#glow-${geometry.seedHex})`} />

          {/* Coordinate Axes */}
          <line x1="32" y1="130" x2="608" y2="130" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="320" y1="22" x2="320" y2="238" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />

          {/* Archetype-Specific Scientific Geometry */}
          {geometry.archetype === 'quantum-interference' && (
            <g>
              {geometry.rings.map((r, idx) => (
                <ellipse
                  key={`qr-${idx}`}
                  cx="320"
                  cy="130"
                  rx={r.rx}
                  ry={r.ry}
                  transform={`rotate(${r.rot.toFixed(1)} 320 130)`}
                  fill="none"
                  stroke={idx % 2 === 0 ? geometry.palette.primary : geometry.palette.secondary}
                  strokeOpacity={0.35 + idx * 0.1}
                  strokeWidth="1.2"
                  strokeDasharray={r.dash}
                />
              ))}
              <path
                d={geometry.wave1}
                fill="none"
                stroke={geometry.palette.primary}
                strokeWidth="2.2"
              />
              <path
                d={geometry.wave2}
                fill="none"
                stroke={geometry.palette.secondary}
                strokeWidth="1.6"
                strokeOpacity="0.85"
                strokeDasharray="6 3"
              />
              {geometry.nodes.slice(0, 7).map((n, idx) => (
                <g key={`qn-${idx}`}>
                  <circle cx={n.x} cy={n.y} r={n.r + 3} fill={geometry.palette.primary} fillOpacity="0.12" />
                  <circle cx={n.x} cy={n.y} r={n.r} fill={geometry.palette.primary} />
                </g>
              ))}
            </g>
          )}

          {geometry.archetype === 'spacetime-curvature' && (
            <g>
              {geometry.gridLines.map((d, idx) => (
                <path
                  key={`sg-${idx}`}
                  d={d}
                  fill="none"
                  stroke={idx === 3 ? geometry.palette.primary : '#64748B'}
                  strokeWidth={idx === 3 ? '1.8' : '1'}
                  strokeOpacity={idx === 3 ? '0.9' : '0.45'}
                />
              ))}
              {geometry.rings.map((r, idx) => (
                <ellipse
                  key={`sr-${idx}`}
                  cx={geometry.warpX}
                  cy="130"
                  rx={r.rx * 0.65}
                  ry={r.ry * 0.72}
                  fill="none"
                  stroke={geometry.palette.secondary}
                  strokeWidth="1.3"
                  strokeDasharray={r.dash}
                />
              ))}
              <circle cx={geometry.warpX} cy="130" r="14" fill={geometry.palette.ink} />
              <circle cx={geometry.warpX} cy="130" r="22" fill="none" stroke={geometry.palette.secondary} strokeWidth="1.6" />
            </g>
          )}

          {geometry.archetype === 'holographic-cosmos' && (
            <g>
              <circle cx="320" cy="130" r="94" fill="none" stroke={geometry.palette.primary} strokeWidth="1.6" />
              <circle cx="320" cy="130" r="98" fill="none" stroke={geometry.palette.secondary} strokeWidth="0.8" strokeDasharray="4 4" />
              {geometry.polyPoints.map((pt, idx) => {
                const next = geometry.polyPoints[(idx + 1) % geometry.polyPoints.length];
                return (
                  <g key={`hp-${idx}`}>
                    <line
                      x1={pt.x}
                      y1={pt.y}
                      x2={next.x}
                      y2={next.y}
                      stroke={geometry.palette.primary}
                      strokeWidth="1.3"
                      strokeOpacity="0.7"
                    />
                    <line
                      x1="320"
                      y1="130"
                      x2={pt.x}
                      y2={pt.y}
                      stroke={geometry.palette.tertiary}
                      strokeWidth="0.9"
                      strokeOpacity="0.45"
                    />
                    <circle cx={pt.x} cy={pt.y} r="3.5" fill={geometry.palette.secondary} />
                  </g>
                );
              })}
              <path d={geometry.wave1} fill="none" stroke={geometry.palette.primary} strokeWidth="1.2" strokeOpacity="0.45" />
            </g>
          )}

          {(geometry.archetype === 'neural-lattice' ||
            geometry.archetype === 'algorithmic-graph' ||
            geometry.archetype === 'epistemic-constellation') && (
            <g>
              {geometry.nodes.map((n, i) =>
                geometry.nodes.slice(i + 1, i + 4).map((m, j) => (
                  <line
                    key={`nl-${i}-${j}`}
                    x1={n.x}
                    y1={n.y}
                    x2={m.x}
                    y2={m.y}
                    stroke={j % 2 === 0 ? geometry.palette.primary : geometry.palette.tertiary}
                    strokeWidth="1.1"
                    strokeOpacity="0.38"
                  />
                ))
              )}
              <path
                d={geometry.wave2}
                fill="none"
                stroke={geometry.palette.secondary}
                strokeWidth="1.2"
                strokeOpacity="0.4"
              />
              {geometry.nodes.map((n, idx) => (
                <g key={`nd-${idx}`}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={n.r + 3.5}
                    fill={idx % 2 === 0 ? geometry.palette.primary : geometry.palette.secondary}
                    fillOpacity="0.14"
                  />
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={n.r}
                    fill={idx % 2 === 0 ? geometry.palette.primary : geometry.palette.secondary}
                  />
                </g>
              ))}
            </g>
          )}

          {geometry.archetype === 'harmonic-sacred-geometry' && (
            <g>
              {geometry.rings.map((r, idx) => (
                <circle
                  key={`hr-${idx}`}
                  cx="320"
                  cy="130"
                  r={32 + idx * 22}
                  fill="none"
                  stroke={idx % 2 === 0 ? geometry.palette.primary : geometry.palette.secondary}
                  strokeWidth="1.2"
                  strokeOpacity="0.65"
                  strokeDasharray={r.dash}
                />
              ))}
              {geometry.polyPoints.map((pt, idx) => {
                const opp = geometry.polyPoints[(idx + 2) % geometry.polyPoints.length];
                return (
                  <g key={`hg-${idx}`}>
                    <line
                      x1={pt.x}
                      y1={pt.y}
                      x2={opp.x}
                      y2={opp.y}
                      stroke={geometry.palette.primary}
                      strokeWidth="1.2"
                      strokeOpacity="0.6"
                    />
                    <circle cx={pt.ix} cy={pt.iy} r="2.8" fill={geometry.palette.tertiary} />
                    <circle cx={pt.x} cy={pt.y} r="3.4" fill={geometry.palette.secondary} />
                  </g>
                );
              })}
              <circle cx="320" cy="130" r="6" fill={geometry.palette.primary} />
            </g>
          )}

          {/* Bottom-left Unique Article Spectral Barcode */}
          <g transform="translate(22, 212)">
            {geometry.fingerprintBars.map((h, i) => (
              <rect
                key={`fb-${i}`}
                x={i * 6}
                y={28 - h}
                width="3.2"
                height={h}
                fill={i % 3 === 0 ? geometry.palette.primary : '#94A3B8'}
                fillOpacity="0.7"
              />
            ))}
          </g>

          {/* Top-left Plate Tag & Bottom-right Formal Signature */}
          <text
            x="20"
            y="24"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fontSize="10"
            fontWeight="700"
            fill={geometry.palette.primary}
          >
            {ui.captionPrefix.toUpperCase()} {figNum} · {article.category.toUpperCase()}
          </text>
          {shortEq && (
            <text
              x="620"
              y="242"
              textAnchor="end"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              fontSize="10"
              fill="#475569"
            >
              {ui.equationLabel}: {shortEq}
            </text>
          )}
        </svg>
      </div>

      <figcaption className="px-3.5 py-2.5 bg-white border-t border-stone-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="font-academic-body text-stone-800 leading-snug line-clamp-1">
          <strong className="font-mono text-stone-900">{ui.captionPrefix} {figNum}:</strong> {title}
        </span>
        <span className="font-mono text-[10px] text-stone-500 shrink-0">
          {ui.uniqueTag} · Emre Pelit
        </span>
      </figcaption>
    </figure>
  );
};
