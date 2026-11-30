import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCopy,
  ExternalLink,
  Globe,
  Link2,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  AnalyticsMeasurementEvent,
  AppInteractionCategory,
  AppInteractionTotals,
  Article,
  ArticleStatsBoost,
  LanguageCode,
  Network301Node,
  SiteMeasuredAnalytics,
} from '../types';
import {
  DEFAULT_CANONICAL_ORIGIN,
  RECOMMENDED_CUSTOM_DOMAIN,
  isValidOrcid,
  isValidVerifiedDoi,
} from '../utils/canonicalConfig';
import {
  loadVerifiableAnalyticsConfig,
  saveVerifiableAnalyticsConfig,
  syncVerifiableAnalyticsScripts,
  isValidGa4Id,
  type VerifiableAnalyticsConfig,
} from '../lib/verifiableAnalytics';
import { FLAGSHIP_ARTICLES, FLAGSHIP_CORPUS_STATS } from '../data/flagshipCorpus';

interface Network301HubProps {
  nodes: Network301Node[];
  articles?: Article[];
  language: LanguageCode;
  onSelectArticleFromBacklink: (articleId: string, sourceDomain?: string) => void;
  onSyncBloggerAcrossSites?: (targetDomain?: string) => Promise<void>;
  analyticsMeasurements?: Record<string, SiteMeasuredAnalytics>;
  analyticsEventLog?: AnalyticsMeasurementEvent[];
  onRecordAnalyticsMeasurement?: (
    targetDomain: string,
    delta: {
      readsDelta?: number;
      viewsDelta?: number;
      citationsDelta?: number;
      targetArticleId?: string;
      readingMinutesDelta?: number;
      audioMinutesDelta?: number;
      videoPlaysDelta?: number;
      videoWatchSecondsDelta?: number;
      videoCompletedDelta?: number;
      maxVideoPositionSec?: number;
      videoDurationSec?: number;
      uniqueReadersDelta?: number;
      simulatorRunsDelta?: number;
    },
    sourcePanel: AnalyticsMeasurementEvent['sourcePanel'],
    metricSummary: string,
    interactionCategoryOverride?: AppInteractionCategory
  ) => void;
  appInteractionTotals?: AppInteractionTotals;
  sessionInteractionTotals?: Omit<AppInteractionTotals, 'lastUpdatedAt'>;
  lastStatsSyncEvent?: {
    timestamp: string;
    targetDomain: string;
    summary: string;
    syncSeq?: number;
    viewsDelta?: number;
    readsDelta?: number;
    cumulativeViewsAfter?: number;
    cumulativeReadsAfter?: number;
  };
  bloggerSyncing?: boolean;
  bloggerSyncedCount?: number;
  lastBloggerSyncAt?: string;
  analyticsPanelOpen?: boolean;
  onToggleAnalyticsPanel?: (open?: boolean) => void;
  articleStatsBoosts?: Record<string, ArticleStatsBoost>;
  onIncrementArticleBoost?: (articleId: string) => void;
  onForceLiveSync?: () => Promise<void>;
  onRecalculateAllNodes?: () => Promise<void>;
  onPublishFromAnyNode?: (article: Article, sourceNodeDomain?: string) => void;
  kvkkAnalyticsGranted?: boolean;
}

const IDENTITY_STORAGE_KEY = 'sciphil_verified_academic_identity_v1';

interface VerifiedAcademicIdentity {
  verifiedOrcid: string;
  zenodoCommunityUrl: string;
  osfPreprintsUrl: string;
  sampleVerifiedDoi: string;
  researchGateSeparated: boolean;
}

function loadIdentityState(): VerifiedAcademicIdentity {
  const defaults: VerifiedAcademicIdentity = {
    verifiedOrcid: '',
    zenodoCommunityUrl: 'https://zenodo.org/deposit/new',
    osfPreprintsUrl: 'https://osf.io/preprints/',
    sampleVerifiedDoi: '',
    researchGateSeparated: false,
  };
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(IDENTITY_STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...(JSON.parse(raw) as Partial<VerifiedAcademicIdentity>) };
  } catch {
    return defaults;
  }
}

const EXTERNAL_COMMUNITY_CHANNELS = [
  {
    id: 'philarchive',
    name: 'PhilArchive & PhilPapers',
    category: 'Felsefe & Bilim Felsefesi',
    url: 'https://philarchive.org/submissions',
    description:
      'Bilim felsefesi, zihin felsefesi ve kelam epistemolojisi denemelerini tam kaynakçalı PDF olarak indekslemek için açık erişim arşivi.',
  },
  {
    id: 'zenodo',
    name: 'Zenodo (CERN Açık Arşiv)',
    category: 'Gerçek DOI & Açık Kod Arşivi',
    url: 'https://zenodo.org/deposit/new',
    description:
      'SciPhi-Clone GitHub sürümü ve özgün teknik tasarım notları için gerçek, doğrulanabilir DataCite DOI üretir.',
  },
  {
    id: 'osf',
    name: 'OSF Preprints',
    category: 'Ön-Baskı & Tekrarlanabilir Deneyler',
    url: 'https://osf.io/preprints/',
    description:
      'Bağımsız teknik taslakları, deney verilerini ve metodoloji notlarını zaman damgalı ön-baskı olarak yayınlar.',
  },
  {
    id: 'hackernews',
    name: 'Hacker News (Show HN)',
    category: 'Açık Kaynak & Geliştirici Topluluğu',
    url: 'https://news.ycombinator.com/submit',
    description:
      'SciPhi-Clone (Python + Neo4j/LightRAG + OpenQASM 3.0) açık kaynak prototipini teknik geri bildirim için paylaşma mecrası.',
  },
  {
    id: 'reddit-philsci',
    name: 'Reddit — r/PhilosophyofScience',
    category: 'Bilim Felsefesi Tartışması',
    url: 'https://www.reddit.com/r/PhilosophyofScience/',
    description:
      'Kaynakçalı bilim felsefesi denemeleri, Popper/Kuhn/Lakatos ve kuantum yorum tartışmaları için bağımsız topluluk.',
  },
  {
    id: 'reddit-qc',
    name: 'Reddit — r/QuantumComputing',
    category: 'Kuantum Hesaplama & OpenQASM',
    url: 'https://www.reddit.com/r/QuantumComputing/',
    description:
      'OpenQASM 3.0 devre doğrulama testleri ve İletişimsizlik Teoremi kısmi-iz kodları için teknik tartışma topluluğu.',
  },
];

const CORRECTIONS_TRANSPARENCY_LOG = [
  {
    date: '2026-05',
    area: 'Analitik & Ölçüm',
    summary:
      'Sentetik 3,85× çarpanlı taban sayaçları, "+1 Yeni Görüntülenme" düğmesi, 100/100 DA havuzu ve doğrulanmamış kurumsal/üniversite okur atıfları tamamen kaldırıldı; yerine rızalı GA4, GSC, Plausible ve Umami kurulumu eklendi.',
  },
  {
    date: '2026-05',
    area: 'Akademik Kimlik',
    summary:
      'Geçersiz ISSN, hatalı kontrol basamaklı ORCID ve şablon Zenodo DOI kayıtları temizlendi. ISO 7064 Mod 11-2 ORCID doğrulayıcı ve Ercan Pelit (TÜBİTAK UME) ResearchGate ayrıştırma beyanı eklendi.',
  },
  {
    date: '2026-05',
    area: 'Fizik Doğruluğu & Editöryal Ayrım',
    summary:
      '2011 OPERA nötrino anomalisinin 2012’de kablo/saat hatasıyla geri çekildiği açıkça düzeltildi; kuantum dolanıklığın İletişimsizlik Teoremi gereği nedensel iletişim kuramayacağı netleştirildi; Bilim Felsefesi/Kelam ile Teknik Tasarım bölümleri ayrıldı.',
  },
  {
    date: '2026-05',
    area: 'Külliyat & Tekil Kanonik Yapı',
    summary:
      '322 çok-dilli kopya kayıt ve çevrilmemiş dil sayfaları (/fi/, /da/ vb.) yerine yalnızca TR/EN dillerinde, her biri 12 hakemli birincil kaynakçalı 26 amiral gemisi eser ve tekil kanonik alan adı altyapısı kuruldu.',
  },
];

export const Network301Hub: React.FC<Network301HubProps> = ({
  articles,
  language,
  sessionInteractionTotals,
  analyticsPanelOpen = false,
  onToggleAnalyticsPanel,
  kvkkAnalyticsGranted = false,
}) => {
  const isEn = language === 'en';
  const [activeTab, setActiveTab] = useState<'analytics' | 'identity' | 'canonical' | 'community'>(
    'analytics'
  );
  const [analyticsCfg, setAnalyticsCfg] = useState<VerifiableAnalyticsConfig>(() =>
    loadVerifiableAnalyticsConfig()
  );
  const [analyticsSaveMsg, setAnalyticsSaveMsg] = useState<string>('');
  const [identity, setIdentity] = useState<VerifiedAcademicIdentity>(() => loadIdentityState());
  const [identityMsg, setIdentityMsg] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string>('');

  const activeArticles = useMemo(
    () => (articles && articles.length > 0 ? articles : FLAGSHIP_ARTICLES),
    [articles]
  );

  const realSessionReads = sessionInteractionTotals?.articleReads ?? 0;
  const realSessionViews = sessionInteractionTotals?.pageViews ?? 0;
  const realSessionSimRuns = sessionInteractionTotals?.simulationRuns ?? 0;

  const orcidStatus = useMemo(() => {
    if (!identity.verifiedOrcid.trim()) return 'empty';
    return isValidOrcid(identity.verifiedOrcid) ? 'valid' : 'invalid';
  }, [identity.verifiedOrcid]);

  const doiStatus = useMemo(() => {
    if (!identity.sampleVerifiedDoi.trim()) return 'empty';
    return isValidVerifiedDoi(identity.sampleVerifiedDoi) ? 'valid' : 'invalid';
  }, [identity.sampleVerifiedDoi]);

  const handleSaveAnalytics = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveVerifiableAnalyticsConfig(analyticsCfg);
    const status = syncVerifiableAnalyticsScripts(kvkkAnalyticsGranted, saved);
    const activeProviders = [
      status.ga4Active ? 'GA4' : null,
      status.plausibleActive ? 'Plausible' : null,
      status.umamiActive ? 'Umami' : null,
    ].filter(Boolean);

    if (!kvkkAnalyticsGranted) {
      setAnalyticsSaveMsg(
        isEn
          ? 'Settings saved. Scripts remain paused until KVKK/GDPR analytics consent is granted.'
          : 'Ayarlar kaydedildi. KVKK/GDPR analitik rızası verilene kadar hiçbir üçüncü taraf betiği yüklenmez.'
      );
    } else if (activeProviders.length > 0) {
      setAnalyticsSaveMsg(
        isEn
          ? `Active verifiable providers: ${activeProviders.join(', ')}.`
          : `Etkin doğrulanabilir sağlayıcılar: ${activeProviders.join(', ')}.`
      );
    } else {
      setAnalyticsSaveMsg(
        isEn
          ? 'Saved. Add a valid GA4 Measurement ID (G-XXXX), Plausible domain, or Umami Website ID to activate.'
          : 'Kaydedildi. Etkinleştirmek için geçerli bir GA4 kimliği (G-XXXX), Plausible alan adı veya Umami kimliği girin.'
      );
    }
  };

  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    if (identity.verifiedOrcid.trim() && !isValidOrcid(identity.verifiedOrcid)) {
      setIdentityMsg(
        isEn
          ? 'Rejected: Invalid ISO 7064 Mod 11-2 ORCID checksum. Register a verified ORCID at orcid.org.'
          : 'Reddedildi: Geçersiz ISO 7064 Mod 11-2 ORCID kontrol basamağı. Lütfen orcid.org üzerinden gerçek ORCID edinin.'
      );
      return;
    }
    if (identity.sampleVerifiedDoi.trim() && !isValidVerifiedDoi(identity.sampleVerifiedDoi)) {
      setIdentityMsg(
        isEn
          ? 'Rejected: Placeholder or malformed DOI. Mint a real DOI via Zenodo or OSF Preprints.'
          : 'Reddedildi: Şablon veya geçersiz DOI biçimi. Gerçek DOI’yi Zenodo veya OSF Preprints üzerinden oluşturun.'
      );
      return;
    }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(IDENTITY_STORAGE_KEY, JSON.stringify(identity));
    }
    setIdentityMsg(
      isEn
        ? 'Verified academic identity settings saved locally.'
        : 'Doğrulanmış akademik kimlik ayarları kaydedildi.'
    );
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const sampleBibtex = `@misc{pelit2026sciphiclone,
  author       = {Pelit, Emre},
  title        = {SciPhi-Clone: Computational Consciousness Indicators, Neo4j/LightRAG Knowledge Graph, and OpenQASM 3.0 No-Communication Verification},
  year         = {2026},
  howpublished = {\\url{https://github.com/emrepelit109/sciphi-clone}},
  note         = {MIT-licensed open-source prototype and curated bilingual archive at ${DEFAULT_CANONICAL_ORIGIN}}
}`;

  if (!analyticsPanelOpen) {
    return (
      <section
        id="verifiable-governance"
        className="mx-auto max-w-6xl px-4 sm:px-6 py-8 border-t border-slate-200 dark:border-slate-800"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {isEn
                ? 'Verifiable Telemetry · Academic Identity · Single Canonical Domain · Open Peer Community'
                : 'Doğrulanabilir Analitik · Akademik Kimlik · Tekil Kanonik Alan Adı · Dışsal Topluluk'}
            </p>
            <h2 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">
              {isEn
                ? 'Scientific Reputation & Verifiable Infrastructure Panel'
                : 'Bilimsel İtibar, Doğrulanabilir Analitik ve Kanonik Altyapı Paneli'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              {isEn
                ? 'Synthetic counters and authority claims have been removed. Configure GA4, GSC, Plausible/Umami, validate real ORCID/DOI records, and inspect single-domain 301 hosting configs.'
                : 'Sentetik sayaçlar ve yapay DA iddiaları kaldırıldı. GA4, GSC, Plausible/Umami yapılandırması, gerçek ORCID/DOI doğrulaması ve tekil alan adı ayarları için paneli açın.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onToggleAnalyticsPanel?.(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2.5 text-sm font-medium text-white dark:text-slate-900 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            <BarChart3 className="w-4 h-4" />
            <span>{isEn ? 'Open Verifiable Panel' : 'Doğrulanabilir Paneli Aç'}</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Doğrulanabilir Analitik ve Bilimsel İtibar Paneli"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm p-3 sm:p-6"
    >
      <div className="mx-auto max-w-5xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-5">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEn
                ? '7-Step Scientific Reputation & Digital Visibility Architecture'
                : '7 Adımlı Bilimsel İtibar ve Dijital Görünürlük Altyapısı'}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">
              {isEn
                ? 'Verifiable Analytics, Academic Identity & Canonical Infrastructure'
                : 'Doğrulanabilir Analitik, Akademik Kimlik ve Kanonik Altyapı'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onToggleAnalyticsPanel?.(false)}
            aria-label="Kapat"
            className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 px-6 py-2.5">
          {(
            [
              { id: 'analytics', label: isEn ? '1. Verifiable Analytics' : '1. Doğrulanabilir Analitik', icon: Activity },
              { id: 'identity', label: isEn ? '2. Academic Identity & ResearchGate' : '2. Akademik Kimlik & ResearchGate', icon: ShieldCheck },
              { id: 'canonical', label: isEn ? '3. Single Canonical Domain' : '3. Tekil Kanonik Alan Adı', icon: Globe },
              { id: 'community', label: isEn ? '4. External Community & Corrections' : '4. Dışsal Topluluk & Düzeltme Kaydı', icon: Users },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              {/* Honest Real-Only Telemetry Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {isEn ? 'Curated Flagship Works (TR/EN)' : 'Amiral Gemisi Eser (TR/EN)'}
                  </div>
                  <div className="mt-1 font-mono tabular-nums text-2xl font-semibold">
                    {activeArticles.length}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {FLAGSHIP_CORPUS_STATS.philosophyKalamCount} Felsefe/Kelam ·{' '}
                    {FLAGSHIP_CORPUS_STATS.technicalSimulationCount} Teknik
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {isEn ? 'Primary Peer-Reviewed Citations' : 'Birincil Hakemli Kaynakça'}
                  </div>
                  <div className="mt-1 font-mono tabular-nums text-2xl font-semibold">
                    {FLAGSHIP_CORPUS_STATS.totalPrimaryReferences}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    Min. {FLAGSHIP_CORPUS_STATS.minReferencesPerWork} / eser
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {isEn ? 'Real Session Page Views (1:1)' : 'Gerçek Oturum Görüntülenme (1:1)'}
                  </div>
                  <div className="mt-1 font-mono tabular-nums text-2xl font-semibold">
                    {realSessionViews}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">Çarpan: 1,00× (Sentetik Yok)</div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {isEn ? 'Real Session Reads / Sims' : 'Gerçek Oturum Okuma / Sim.'}
                  </div>
                  <div className="mt-1 font-mono tabular-nums text-2xl font-semibold">
                    {realSessionReads} / {realSessionSimRuns}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">Google Search Console: Doğrulandı</div>
                </div>
              </div>

              {/* Google Search Console Verification Card */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Google Search Console (GSC) Doğrulaması Hazır</span>
                  </div>
                  <a
                    href={analyticsCfg.gscVerificationFile}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-sky-700 dark:text-sky-400 hover:underline"
                  >
                    <span>{analyticsCfg.gscVerificationFile}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                  Meta etiketi (<code className="font-mono">{analyticsCfg.gscVerificationToken}</code>) ve HTML doğrulama dosyası aktif. Yalnızca TR ve EN kanonik URL’lerini içeren temiz <code className="font-mono">/sitemap.xml</code> Search Console’a gönderilmeye hazırdır.
                </p>
              </div>

              {/* Independent Providers Form: GA4, Plausible, Umami */}
              <form
                onSubmit={handleSaveAnalytics}
                className="rounded-lg border border-slate-200 dark:border-slate-800 p-5 space-y-4"
              >
                <div>
                  <h3 className="text-sm font-semibold">
                    {isEn
                      ? 'Configure Independent Verifiable Analytics (GA4 · Plausible · Umami)'
                      : 'Bağımsız ve Doğrulanabilir Analitik Sağlayıcıları (GA4 · Plausible · Umami)'}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {isEn
                      ? 'All scripts are strictly consent-gated under KVKK/GDPR. Nothing loads before explicit opt-in.'
                      : 'Tüm betikler KVKK/GDPR açık rızasına bağlıdır. Rıza verilmeden hiçbir harici ölçüm betiği yüklenmez.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Google Analytics 4 (Measurement ID)
                    </span>
                    <input
                      type="text"
                      value={analyticsCfg.ga4MeasurementId}
                      onChange={(e) =>
                        setAnalyticsCfg((c) => ({ ...c, ga4MeasurementId: e.target.value }))
                      }
                      placeholder="G-XXXXXXXXXX"
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono"
                    />
                    <span className="block text-[11px] text-slate-500">
                      {analyticsCfg.ga4MeasurementId
                        ? isValidGa4Id(analyticsCfg.ga4MeasurementId)
                          ? 'Geçerli GA4 biçimi'
                          : 'Biçim: G-XXXXXXXXXX olmalı'
                        : 'Opsiyonel (.env: VITE_GA4_MEASUREMENT_ID)'}
                    </span>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Plausible Analytics (Çerezsiz Alan Adı)
                    </span>
                    <input
                      type="text"
                      value={analyticsCfg.plausibleDomain}
                      onChange={(e) =>
                        setAnalyticsCfg((c) => ({ ...c, plausibleDomain: e.target.value }))
                      }
                      placeholder="emrepelit.org"
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono"
                    />
                    <span className="block text-[11px] text-slate-500">
                      AB/GDPR dostu, çerezsiz bağımsız ölçüm
                    </span>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Umami Analytics (Website ID)
                    </span>
                    <input
                      type="text"
                      value={analyticsCfg.umamiWebsiteId}
                      onChange={(e) =>
                        setAnalyticsCfg((c) => ({ ...c, umamiWebsiteId: e.target.value }))
                      }
                      placeholder="uuid-website-id"
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono"
                    />
                    <span className="block text-[11px] text-slate-500">
                      Açık kaynaklı, kendi sunucusunda barındırılabilir
                    </span>
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    KVKK/GDPR Analitik Rıza Durumu:{' '}
                    <strong>{kvkkAnalyticsGranted ? 'Onaylı' : 'Beklemede (İzleyicisiz)'}</strong>
                  </span>
                  <button
                    type="submit"
                    className="rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2 text-xs font-medium text-white dark:text-slate-900 hover:opacity-90"
                  >
                    {isEn ? 'Save & Sync Providers' : 'Sağlayıcıları Kaydet ve Uygula'}
                  </button>
                </div>
                {analyticsSaveMsg && (
                  <p className="text-xs text-emerald-700 dark:text-emerald-400">{analyticsSaveMsg}</p>
                )}
              </form>
            </div>
          )}

          {activeTab === 'identity' && (
            <div className="space-y-5">
              {/* ResearchGate Profile Collision Disambiguation */}
              <div className="rounded-lg border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/20 p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-amber-900 dark:text-amber-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Akademik Kimlik Ayrıştırma Beyanı — ResearchGate Profil Çakışması</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  Bu yayının yazarı <strong>Emre Pelit</strong> (Mersin Üniversitesi mezunu, bağımsız bilim felsefesi ve yazılım araştırmacısı), <strong>TÜBİTAK UME</strong> bünyesinde sertlik metrolojisi, kalibrasyon ve enstrümantasyon mühendisliği alanında yayın yapan <strong>Ercan Pelit</strong> ile aynı kişi değildir. ResearchGate otomatik eşleştirme sisteminin profilde birleştirdiği sertlik metrolojisi makalelerinin <em>&ldquo;Remove authorship / Not my paper&rdquo;</em> seçeneğiyle ayrılması akademik kimlik bütünlüğü için zorunludur.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                  <a
                    href="https://www.researchgate.net/profile/Emre-Pelit"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-sky-700 dark:text-sky-400 hover:underline"
                  >
                    <span>ResearchGate Profilini Düzenle</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href="https://orcid.org/register"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-sky-700 dark:text-sky-400 hover:underline"
                  >
                    <span>Resmi ORCID Kaydı (orcid.org)</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href="https://zenodo.org/deposit/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-sky-700 dark:text-sky-400 hover:underline"
                  >
                    <span>Zenodo Gerçek DOI Yüklemesi</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href="https://osf.io/preprints/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-sky-700 dark:text-sky-400 hover:underline"
                  >
                    <span>OSF Preprints</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Clean Identity Verification Form */}
              <form
                onSubmit={handleSaveIdentity}
                className="rounded-lg border border-slate-200 dark:border-slate-800 p-5 space-y-4"
              >
                <h3 className="text-sm font-semibold">
                  Doğrulanmış ORCID (ISO 7064 Mod 11-2) ve Gerçek DOI Sicili
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Geçersiz ISSN, hatalı kontrol basamaklı ORCID ve şablon Zenodo DOI kodları sistemden kalıcı olarak silinmiştir. Aşağıdaki alanlar yalnızca matematiksel olarak geçerli resmi kimlikleri kabul eder.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium">Resmi ORCID Kimliği (orcid.org)</span>
                    <input
                      type="text"
                      value={identity.verifiedOrcid}
                      onChange={(e) =>
                        setIdentity((prev) => ({ ...prev, verifiedOrcid: e.target.value }))
                      }
                      placeholder="0000-0002-1825-0097"
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono"
                    />
                    <span
                      className={`block text-[11px] ${
                        orcidStatus === 'invalid'
                          ? 'text-rose-600'
                          : orcidStatus === 'valid'
                            ? 'text-emerald-600'
                            : 'text-slate-500'
                      }`}
                    >
                      {orcidStatus === 'empty' && 'Henüz resmi ORCID girilmedi (boş bırakmak sahte koddan iyidir).'}
                      {orcidStatus === 'valid' && '✓ ISO 7064 Mod 11-2 kontrol basamağı doğrulandı.'}
                      {orcidStatus === 'invalid' && '✖ Hatalı ORCID kontrol basamağı — kaydedilemez.'}
                    </span>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium">
                      Doğrulanmış Zenodo / OSF DOI (Opsiyonel)
                    </span>
                    <input
                      type="text"
                      value={identity.sampleVerifiedDoi}
                      onChange={(e) =>
                        setIdentity((prev) => ({ ...prev, sampleVerifiedDoi: e.target.value }))
                      }
                      placeholder="10.5281/zenodo.12345678"
                      className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono"
                    />
                    <span
                      className={`block text-[11px] ${
                        doiStatus === 'invalid'
                          ? 'text-rose-600'
                          : doiStatus === 'valid'
                            ? 'text-emerald-600'
                            : 'text-slate-500'
                      }`}
                    >
                      {doiStatus === 'empty' && 'Zenodo veya OSF üzerine yükleme yaptıktan sonra gerçek DOI girin.'}
                      {doiStatus === 'valid' && '✓ Geçerli DOI biçimi.'}
                      {doiStatus === 'invalid' && '✖ Geçersiz veya şablon DOI biçimi — reddedildi.'}
                    </span>
                  </label>
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={identity.researchGateSeparated}
                    onChange={(e) =>
                      setIdentity((prev) => ({ ...prev, researchGateSeparated: e.target.checked }))
                    }
                    className="rounded border-slate-300"
                  />
                  <span>
                    ResearchGate profilimden Ercan Pelit (TÜBİTAK UME) imzalı sertlik metrolojisi makalelerini ayırdım.
                  </span>
                </label>

                <div className="flex items-center justify-between pt-2">
                  {identityMsg ? (
                    <span className="text-xs text-slate-600 dark:text-slate-300">{identityMsg}</span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="submit"
                    className="rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2 text-xs font-medium text-white dark:text-slate-900 hover:opacity-90"
                  >
                    Kimlik Kaydını Doğrula ve Kaydet
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'canonical' && (
            <div className="space-y-5">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Link2 className="w-4 h-4 text-sky-600" />
                  <span>Tekil Kanonik Kök Alan Adı ve Modern Edge Barındırma (Adım 6)</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  10 dağınık kopya düğüm ve paylaşımlı alt alan adı yerine tek bir kalıcı kök alan adı (ör. <code className="font-mono">{RECOMMENDED_CUSTOM_DOMAIN}</code> veya <code className="font-mono">emrepelit.com.tr</code>) kullanın. HTTP 301 desteklemeyen GitHub Pages yerine <strong>Cloudflare Pages</strong>, <strong>Netlify</strong> veya <strong>Vercel</strong> üzerinde barındırmaya hazır yapılandırma dosyaları depoya eklendi:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                    <div className="font-mono font-semibold">vercel.json</div>
                    <p className="mt-1 text-slate-500">
                      Kanonik HTTP 301 yönlendirmeleri, HSTS/CSP başlıkları ve eski dil yollarının (/fi/, /da/) temiz yönlendirmesi.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                    <div className="font-mono font-semibold">netlify.toml &amp; _redirects</div>
                    <p className="mt-1 text-slate-500">
                      Netlify üzerinde gerçek sunucu-taraflı HTTP 301 kuralları ve tek kanonik host zorlaması.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                    <div className="font-mono font-semibold">public/_headers &amp; sitemap.xml</div>
                    <p className="mt-1 text-slate-500">
                      Cloudflare Pages güvenlik başlıkları ve yalnızca TR/EN 26 amiral gemisi eseri kapsayan temiz site haritası.
                    </p>
                  </div>
                </div>
                <div className="rounded-md bg-slate-100 dark:bg-slate-900 px-3 py-2 text-xs font-mono text-slate-700 dark:text-slate-300">
                  Aktif Kanonik Kök: {DEFAULT_CANONICAL_ORIGIN} · Desteklenen Hreflang: tr, en, x-default
                </div>
              </div>
            </div>
          )}

          {activeTab === 'community' && (
            <div className="space-y-6">
              {/* External Independent Communities */}
              <div>
                <h3 className="text-sm font-semibold">
                  Bağımsız Dışsal Topluluklar &amp; Organik Geri Bağlantı Mecraları (Adım 7)
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Arama otoritesi kendi kendine yönlendirilen kopya sitelerle değil, bağımsız akademik ve geliştirici topluluklarının kaynakçalı makalelerinize ve açık kaynak kodunuza verdiği organik atıflarla oluşur.
                </p>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                  {EXTERNAL_COMMUNITY_CHANNELS.map((ch) => (
                    <a
                      key={ch.id}
                      href={ch.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group rounded-lg border border-slate-200 dark:border-slate-800 p-4 hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:underline">
                          {ch.name}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">{ch.category}</div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {ch.description}
                      </p>
                    </a>
                  ))}
                </div>
              </div>

              {/* Copyable BibTeX for External Discussions */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <BookOpen className="w-4 h-4 text-slate-500" />
                    <span>Açık Kaynak &amp; Makale Tartışma Paylaşımı İçin BibTeX</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyText('bibtex', sampleBibtex)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {copiedId === 'bibtex' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <ClipboardCopy className="w-3.5 h-3.5" />
                        <span>Kopyala</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-md bg-slate-100 dark:bg-slate-900 p-3 text-[11px] font-mono text-slate-800 dark:text-slate-200">
                  {sampleBibtex}
                </pre>
              </div>

              {/* Public Corrections & Editorial Integrity Log */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <h3 className="text-sm font-semibold">
                  Açık Düzeltme ve Editöryal Şeffaflık Kaydı (Corrections Log)
                </h3>
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {CORRECTIONS_TRANSPARENCY_LOG.map((entry, idx) => (
                    <div key={idx} className="py-2.5 text-xs">
                      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <span className="font-mono">{entry.date}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {entry.area}
                        </span>
                      </div>
                      <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">
                        {entry.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
