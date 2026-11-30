import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  Film,
  Globe,
  Languages,
  Layers,
  Loader2,
  Play,
  Printer,
  RotateCcw,
  ShieldCheck,
  Volume2,
  Zap,
} from 'lucide-react';
import { RESEARCH_PROJECTS, type DecisionScenario, type ResearchProject } from '../data/projectsData';
import type { LanguageCode } from '../types';
import {
  ProjectMediaStudio,
  DEFAULT_PROJECT_MEDIA_LABELS,
  getDefaultMediaScenesForProject,
  type ProjectMediaLabels,
  type ProjectMediaScene,
} from './ProjectMediaStudio';
import { SciPhiMotionEmblem } from './SciPhiMotionEmblem';

export type ProjectChapterTab = 'overview' | 'architecture' | 'media' | 'robotics' | 'roadmap' | 'pdf';
type TranslatableChapter = 'overview' | 'architecture' | 'media' | 'robotics' | 'roadmap';

interface ProjectsShowcaseSectionProps {
  language: LanguageCode;
  onSearchCorpusTopic?: (query: string) => void;
  onProjectInteraction?: (summary: string) => void;
  externalSelectedProjectId?: string;
  externalRequestedTab?: ProjectChapterTab;
  externalSelectionNonce?: number;
}

interface WorldLanguageOption {
  code: string;
  name: string;
  nativeName: string;
  rtl?: boolean;
  group: 'site23' | 'global';
}

const UNIVERSAL_PROJECT_LANGUAGES: WorldLanguageOption[] = [
  // All 23 Canonical Site Languages
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe (Orijinal)', group: 'site23' },
  { code: 'en', name: 'English', nativeName: 'English', group: 'site23' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', group: 'site23' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', group: 'site23' },
  { code: 'fr', name: 'French', nativeName: 'Français', group: 'site23' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', group: 'site23' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', rtl: true, group: 'site23' },
  { code: 'zh', name: 'Chinese (Simplified)', nativeName: '中文 (简体)', group: 'site23' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', group: 'site23' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', group: 'site23' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', group: 'site23' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', group: 'site23' },
  { code: 'no', name: 'Norwegian', nativeName: 'Norsk', group: 'site23' },
  { code: 'is', name: 'Icelandic', nativeName: 'Íslenska', group: 'site23' },
  { code: 'da', name: 'Danish', nativeName: 'Dansk', group: 'site23' },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska', group: 'site23' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', group: 'site23' },
  { code: 'fi', name: 'Finnish', nativeName: 'Suomi', group: 'site23' },
  { code: 'ga', name: 'Irish', nativeName: 'Gaeilge', group: 'site23' },
  { code: 'lb', name: 'Luxembourgish', nativeName: 'Lëtzebuergesch', group: 'site23' },
  { code: 'rm', name: 'Romansh', nativeName: 'Rumantsch', group: 'site23' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', group: 'site23' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', group: 'site23' },
  // 45+ Additional World Languages
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', group: 'global' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', group: 'global' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', rtl: true, group: 'global' },
  { code: 'fa', name: 'Persian (Farsi)', nativeName: 'فارسی', rtl: true, group: 'global' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', group: 'global' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', group: 'global' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', group: 'global' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', group: 'global' },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', group: 'global' },
  { code: 'cs', name: 'Czech', nativeName: 'Čeština', group: 'global' },
  { code: 'el', name: 'Greek', nativeName: 'Ελληνικά', group: 'global' },
  { code: 'hu', name: 'Hungarian', nativeName: 'Magyar', group: 'global' },
  { code: 'ro', name: 'Romanian', nativeName: 'Română', group: 'global' },
  { code: 'bg', name: 'Bulgarian', nativeName: 'Български', group: 'global' },
  { code: 'sr', name: 'Serbian', nativeName: 'Српски', group: 'global' },
  { code: 'hr', name: 'Croatian', nativeName: 'Hrvatski', group: 'global' },
  { code: 'sk', name: 'Slovak', nativeName: 'Slovenčina', group: 'global' },
  { code: 'sl', name: 'Slovenian', nativeName: 'Slovenščina', group: 'global' },
  { code: 'lt', name: 'Lithuanian', nativeName: 'Lietuvių', group: 'global' },
  { code: 'lv', name: 'Latvian', nativeName: 'Latviešu', group: 'global' },
  { code: 'et', name: 'Estonian', nativeName: 'Eesti', group: 'global' },
  { code: 'az', name: 'Azerbaijani', nativeName: 'Azərbaycan dili', group: 'global' },
  { code: 'kk', name: 'Kazakh', nativeName: 'Қазақша', group: 'global' },
  { code: 'uz', name: 'Uzbek', nativeName: 'Oʻzbekcha', group: 'global' },
  { code: 'ka', name: 'Georgian', nativeName: 'ქართული', group: 'global' },
  { code: 'ku', name: 'Kurdish (Kurmanji)', nativeName: 'Kurdî', group: 'global' },
  { code: 'tl', name: 'Filipino (Tagalog)', nativeName: 'Filipino', group: 'global' },
  { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', group: 'global' },
  { code: 'af', name: 'Afrikaans', nativeName: 'Afrikaans', group: 'global' },
  { code: 'ca', name: 'Catalan', nativeName: 'Català', group: 'global' },
  { code: 'eu', name: 'Basque', nativeName: 'Euskara', group: 'global' },
  { code: 'gl', name: 'Galician', nativeName: 'Galego', group: 'global' },
  { code: 'cy', name: 'Welsh', nativeName: 'Cymraeg', group: 'global' },
  { code: 'sq', name: 'Albanian', nativeName: 'Shqip', group: 'global' },
  { code: 'mk', name: 'Macedonian', nativeName: 'Македонски', group: 'global' },
  { code: 'bs', name: 'Bosnian', nativeName: 'Bosanski', group: 'global' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', group: 'global' },
  { code: 'si', name: 'Sinhala', nativeName: 'සිංහල', group: 'global' },
  { code: 'my', name: 'Burmese', nativeName: 'မြန်မာဘာသာ', group: 'global' },
  { code: 'km', name: 'Khmer', nativeName: 'ខ្មែរ', group: 'global' },
  { code: 'mn', name: 'Mongolian', nativeName: 'Монгол', group: 'global' },
  { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', group: 'global' },
  { code: 'yo', name: 'Yoruba', nativeName: 'Yorùbá', group: 'global' },
  { code: 'ha', name: 'Hausa', nativeName: 'Hausa', group: 'global' },
  { code: 'eo', name: 'Esperanto', nativeName: 'Esperanto', group: 'global' },
  { code: 'la', name: 'Latin', nativeName: 'Latina', group: 'global' },
  { code: 'mi', name: 'Māori', nativeName: 'Te Reo Māori', group: 'global' },
  { code: 'zh-tw', name: 'Chinese (Traditional)', nativeName: '中文 (繁體)', group: 'global' },
];

const RTL_LANG_PREFIXES = ['ar', 'fa', 'ur', 'ps', 'sd', 'ug', 'ckb', 'dv', 'yi'];

function isRtlLanguage(code: string, name: string): boolean {
  const normCode = code.trim().toLowerCase();
  const normName = name.trim().toLowerCase();
  if (RTL_LANG_PREFIXES.some((p) => normCode === p || normCode.startsWith(`${p}-`))) return true;
  if (/arabic|arap|persian|farsi|fars|urdu|pashto|sindhi|uyghur|sorani/.test(normName)) return true;
  return false;
}

const DEFAULT_TR_CHROME = {
  kicker: 'Bağımsız Ar-Ge & Açık Kaynak Mühendislik Kataloğu',
  heading: 'Projeler',
  lead: 'Kuramsal bilim ve felsefe arşivinden doğan, ölçülebilir ve açık kaynaklı mühendislik taslakları, simülasyon mimarileri ve araştırma projeleri.',
  downloadPdf: 'PDF Taslağını İndir',
  openPdf: 'Tam PDF Görüntüle',
  printTranslated: 'Yazdır / PDF Kaydet',
  translateAll: 'Tüm Bölümleri Çevir',
  originalTr: 'Orijinal (TR)',
  languagePickerLabel: 'Proje Görüntüleme Dili',
  customLangPlaceholder: 'Herhangi bir dil yazın (örn. Maltaca, Zazaca, Telugu…)',
  customLangButton: 'Çevir',
  tabOverview: '01. Özet & Kavramsal Sınır',
  tabArchitecture: '02. Mimari & İnteraktif Simülatör',
  tabMedia: '▶ Video & Çok Dilli Seslendirici',
  tabRobotics: '03. Robotik, EEG-BCI & Etik Kalkan',
  tabRoadmap: '04. 12 Aylık Plan, Gantt & Riskler',
  tabPdf: '05. Orijinal PDF Belgesi (11 Sayfa)',
  quickSimBtn: 'İnteraktif Simülatörü Aç',
  quickVideoBtn: 'Video & Sesli Anlatımı Aç',
  canonicalUrlLabel: 'Kanonik Dizin URL',
  metaAuthor: 'Hazırlayan',
  metaFields: 'Çalışma Alanları',
  metaPlatforms: 'Kaynak Platformlar',
  metaPdfFile: 'Resmî Taslak Dosyası',
  sec1Title: '1. Proje Özeti ve Amaç',
  metricsTitle: 'Temel Mühendislik Ölçütleri',
  metric1Label: 'Hedef Davranış Tutarlılığı',
  metric1Value: '~%85',
  metric1Desc: '2 haftalık çift-kör test-retest eşdeğeri (Stanford Park vd. ölçütü)',
  metric2Label: 'Fenomenal Bilinç Kanıtı',
  metric2Value: '0 / Yapay Benzetim',
  metric2Desc: 'Butlin vd. (2025) 14 bilinç göstergesi şeffaflık denetimi',
  metric3Label: 'QPU Çalışma Sıcaklığı',
  metric3Value: '18–27 °C (293 K)',
  metric3Desc: 'Elmas NV-merkezi uyumlu OpenQASM 2.0/3.0 + Quirk-E WASM',
  metric4Label: 'Donanım Maliyet Optimizasyonu',
  metric4Value: '%90+ Azalma',
  metric4Desc: '51.000 € sensör yükünden 4–6 stereo RGB-D + yerel EEG-BCI mimarisine',
  sec21Title: '2.1. Üç Klonlama Paradigması ve Proje Sınırı',
  thParadigm: 'Klonlama Paradigması',
  thStatus2026: '2026 Bilimsel ve Teknik Durum',
  thLegalStatus: 'Hukuki ve Etik Durum',
  thProjectScope: 'Proje Kapsamı',
  sec22Title: '2.2. Kavramsal Omurga (Arşivdeki 5 Çekirdek Çalışma)',
  sec22Lead: 'Projenin mimari bileşenleri, emrepelit-sciphi.ai.studio arşivindeki beş çekirdek çalışmanın doğrudan mühendislik uyarlamasıdır.',
  thSourceWork: 'Kaynak Çalışma',
  thCoreThesis: 'Temel Kavramsal Tez',
  thEngineering: 'SciPhi-Clone Mühendislik Karşılığı',
  searchInArchive: 'Arşivde Ara',
  sec3Title: '3. Sistem Mimarisi: Dört Katmanlı Hibrit Tasarım',
  sec4Title: '4. Hibrit Karar Motoru ve Matematiksel Model',
  sec4Lead: 'Karar motoru, klasik katı kural tabanlı botların tekdüzeliğini aşmak için graf bellek ağırlıklarını kuantum olasılık örneklemesi ve öncelikli CPU güvenlik denetimiyle birleştirir.',
  flow1: '1. Bellek Grafiği',
  flow2: '2. Süperpozisyon',
  flow3: '3. Olasılık Çöküşü',
  flow4: '4. Öncelikli CPU',
  flow5: '5. Çıktı & Denetim',
  flow5Sub: 'Güvenli Eylem (Bilinç: 0)',
  sandboxKicker: 'Etkileşimli Karar Döngüsü Önizlemesi',
  sandboxTitle: 'Quirk-E / OpenQASM Born Çöküşü ve Kafa CPU switch-case Testi',
  runMeasurement: 'QPU Ölçümü Çalıştır',
  resetButton: 'Sıfırla',
  sliderLabel: 'Neo4j / LightRAG Bireysel Değer Modülasyonu (Faz & Genlik Ağırlığı)',
  auditOutputTitle: 'Kafa CPU & Bilinç vs. Taklit Denetim Çıktısı',
  auditEmptyPrompt: 'Born kuralı örneklemesini çalıştırmak için yukarıdaki "QPU Ölçümü Çalıştır" düğmesine tıklayın. Sistem, süperpozisyondan tek bir aday eylem seçecek ve Kafa CPU switch-case filtresinden geçirerek şeffaf denetim karnesini üretecektir.',
  auditBlockedLabel: 'Güvensiz Aday Engellendi → Onaylanan Güvenli Eylem',
  auditApprovedLabel: 'Kafa CPU Tarafından Onaylanan Eylem',
  auditSimilarityLabel: 'Davranışsal Benzerlik Hedefi',
  auditSimilarityValue: '%85 (Test-Retest)',
  auditConsciousnessLabel: 'Fenomenal Bilinç Kanıtı',
  auditConsciousnessValue: '0 / Yapay Benzetim',
  auditWatermarkLabel: 'Kriptografik Filigran',
  auditWatermarkValue: 'Zorunlu Aktif',
  stepPrefix: 'Adım',
  sec5Title: '5. Bilişsel Dijital İkiz Boru Hattı ve Doğrulama Protokolü',
  sec6Title: '6. Robotik Alt Sistem Revizyonu ve Yerel EEG-BCI Entegrasyonu',
  thSubsystem: 'Alt Sistem',
  thInitialDraft: 'Nisan 2026 İlk Taslak',
  thOptimizedArch: 'SciPhi-Clone Optimize Mühendislik Mimarisi',
  thGain: 'Kazanım',
  sec71Badge: 'Bölüm 7.1',
  sec71Title: 'Bilinç vs. Taklit Denetim Modülü',
  rubricTitle: 'Kuramsal Rubrik (Butlin, Long, Bengio, Chalmers — 2025)',
  sec72Badge: 'Bölüm 7.2',
  sec72Title: 'Mimariye Gömülü Hukuk ve Güvenlik Kalkanı',
  sec8Title: '8. Web Laboratuvarı Entegrasyonu ve 3 Dakikalık Canlı Demo Senaryosu',
  sec91Title: '9.1. Aşamalı Geliştirme Planı (12 Ay · 3 Faz)',
  thPhaseDuration: 'Faz ve Süre',
  thDeliverables: 'Ana Hedefler ve Somut Teslimatlar',
  thVerification: 'Doğrulama Ölçütü',
  sec92Title: '9.2. Zaman Çizelgesi (12 Aylık Gantt Tablosu)',
  thWorkPackage: 'Çalışma Paketi',
  monthPrefix: 'Ay',
  sec93Title: '9.3. Teknik ve Etik Risk Yönetimi',
  thRiskArea: 'Risk Alanı',
  thRiskDef: 'Risk Tanımı',
  thRiskMitigation: 'Önleme ve B Planı',
  sec10Badge: 'Bölüm 10',
  sec10Title: 'Beklenen Bilimsel ve Toplumsal Katkı',
  pdfHeading: 'Orijinal Proje Taslağı Belgesi (11 Sayfa)',
  pdfOpenNewTab: 'Yeni Sekmede Aç',
  pdfDownloadShort: 'PDF İndir',
  holoTargetLabel: 'Aktarım Hedef Sınıfı',
  holoTargetQubit2: '2-Kübit Bell Durumu (Faz 2 Bulut QPU)',
  holoTargetQubit4: '4-Kübit GHZ Dolanık Durum (QEC Testi)',
  holoTargetInanimate: 'Cansız Moleküler Kafes Modeli (Faz 3)',
  holoTargetBio: 'Canlı / Bilinçli Sistem (Etik Kırmızı Çizgi Testi)',
  holoTempLabel: 'Aktarım Odası Sıcaklığı (T — Kriyojenik Yalıtım)',
  holoNoiseLabel: 'Çevresel Gözlemci Gürültüsü (Decoherence γ)',
  holoPairsLabel: 'Paylaşılan Dolanık Bell Çifti Sayısı (ER = EPR)',
  holoQecLabel: 'Kuantum Hata Düzeltme (QEC) Düzeyi',
  holoQec0: 'Yok (Ham Kanal)',
  holoQec1: '3-Kübit Bit-Flip',
  holoQec2: 'Surface Code (d=3)',
  holoQec3: 'Surface Code (d=7)',
  holoTelemetryTitle: 'Holografik Telemetri ve Dijital İkiz Çıktısı',
  holoFidelityLabel: 'Durum Sadakati (State Fidelity)',
  holoBellLabel: 'CHSH Bell Eşitsizliği (S > 2 Kuantum)',
  holoLandauerLabel: 'Landauer Entropi Maliyeti (E_min = k_B·T·ln 2)',
  holoClassicalLabel: 'Klasik Doğrulama Kanalı (v ≤ c)',
  holoBioBlockedTitle: 'BİYOLOJİK DIŞLAMA KURALI — AKTARIM ENGELLENDİ',
  holoBioBlockedDesc:
    'Özdeşlik paradoksu ve etik kırmızı çizgi gereği canlı organizmalar ile bilinçli varlıklar hiçbir fazda deneysel aktarım kapsamına alınamaz. Güvenlik kesicisi kanalı çekirdek düzeyde kilitledi.',
  holoBreakerTitle: 'DİJİTAL İKİZ KESİCİSİ AKTİF — SADAKAT EŞİK ALTINDA',
  holoBreakerDesc:
    'Kopyalamama teoremi nedeniyle kaynak durum okuma anında çözülür. Sadakat %90 güvenlik eşiğinin altında olduğundan aktarım başlatılmadı; sıcaklığı (T) düşürün, gürültüyü azaltın veya QEC düzeyini artırın.',
  holoApprovedTitle: 'DİJİTAL İKİZ ONAYLANDI — BELL ÖLÇÜMÜ TAMAMLANDI',
  holoEmptyPrompt:
    'Sıcaklık (T), çevresel gürültü, dolanık çift sayısı ve QEC düzeyini ayarlayıp "Bell Ölçümü & Aktarım Dizisi Çalıştır" düğmesine tıklayın. Dijital ikiz; durum sadakatini, Landauer entropi maliyetini, klasik 2-bit/kübit senkronizasyon anahtarını ve Biyolojik Dışlama kilidini canlı hesaplar.',
  secRefTitle: '8. Kaynakça ve Sci-Phil Arşiv Dayanakları (18 Makale)',
  secRefLead:
    'Bu proje taslağındaki tüm kavramsal eşleştirmeler, Emre Pelit Sci-Phil — Bilim, Felsefe ve Simülasyon arşivinde yer alan aşağıdaki 18 makale dizisine dayanmaktadır.',
};

type ProjectChromeLabels = typeof DEFAULT_TR_CHROME;

function getBaseChrome(project: ResearchProject): ProjectChromeLabels {
  return {
    ...DEFAULT_TR_CHROME,
    ...(project.chromeOverrides || {}),
  } as ProjectChromeLabels;
}

const LOCAL_STORAGE_CACHE_KEY = 'sciphi_project_translations_v2';

function readLocalTranslationCache(): Record<string, any> {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalTranslationCache(map: Record<string, any>): void {
  try {
    const keys = Object.keys(map);
    if (keys.length > 40) {
      const trimmed: Record<string, any> = {};
      for (const k of keys.slice(-36)) trimmed[k] = map[k];
      window.localStorage.setItem(LOCAL_STORAGE_CACHE_KEY, JSON.stringify(trimmed));
    } else {
      window.localStorage.setItem(LOCAL_STORAGE_CACHE_KEY, JSON.stringify(map));
    }
  } catch {
    // ignore storage quota errors
  }
}

function buildChapterPayload(project: ResearchProject, chapter: TranslatableChapter): Record<string, any> {
  const baseChrome = getBaseChrome(project);

  if (chapter === 'overview') {
    return {
      chrome: {
        kicker: baseChrome.kicker,
        heading: baseChrome.heading,
        lead: baseChrome.lead,
        downloadPdf: baseChrome.downloadPdf,
        openPdf: baseChrome.openPdf,
        printTranslated: baseChrome.printTranslated,
        translateAll: baseChrome.translateAll,
        originalTr: baseChrome.originalTr,
        languagePickerLabel: baseChrome.languagePickerLabel,
        customLangPlaceholder: baseChrome.customLangPlaceholder,
        customLangButton: baseChrome.customLangButton,
        tabOverview: baseChrome.tabOverview,
        tabArchitecture: baseChrome.tabArchitecture,
        tabMedia: baseChrome.tabMedia,
        tabRobotics: baseChrome.tabRobotics,
        tabRoadmap: baseChrome.tabRoadmap,
        tabPdf: baseChrome.tabPdf,
        quickSimBtn: baseChrome.quickSimBtn,
        quickVideoBtn: baseChrome.quickVideoBtn,
        canonicalUrlLabel: baseChrome.canonicalUrlLabel,
        metaAuthor: baseChrome.metaAuthor,
        metaFields: baseChrome.metaFields,
        metaPlatforms: baseChrome.metaPlatforms,
        metaPdfFile: baseChrome.metaPdfFile,
        sec1Title: baseChrome.sec1Title,
        metricsTitle: baseChrome.metricsTitle,
        metric1Label: baseChrome.metric1Label,
        metric1Value: baseChrome.metric1Value,
        metric1Desc: baseChrome.metric1Desc,
        metric2Label: baseChrome.metric2Label,
        metric2Value: baseChrome.metric2Value,
        metric2Desc: baseChrome.metric2Desc,
        metric3Label: baseChrome.metric3Label,
        metric3Value: baseChrome.metric3Value,
        metric3Desc: baseChrome.metric3Desc,
        metric4Label: baseChrome.metric4Label,
        metric4Value: baseChrome.metric4Value,
        metric4Desc: baseChrome.metric4Desc,
        sec21Title: baseChrome.sec21Title,
        thParadigm: baseChrome.thParadigm,
        thStatus2026: baseChrome.thStatus2026,
        thLegalStatus: baseChrome.thLegalStatus,
        thProjectScope: baseChrome.thProjectScope,
        sec22Title: baseChrome.sec22Title,
        sec22Lead: baseChrome.sec22Lead,
        thSourceWork: baseChrome.thSourceWork,
        thCoreThesis: baseChrome.thCoreThesis,
        thEngineering: baseChrome.thEngineering,
        searchInArchive: baseChrome.searchInArchive,
        pdfHeading: baseChrome.pdfHeading,
        pdfOpenNewTab: baseChrome.pdfOpenNewTab,
        pdfDownloadShort: baseChrome.pdfDownloadShort,
      },
      header: {
        orderLabel: project.orderLabel,
        title: project.title,
        subtitle: project.subtitle,
        fields: project.fields,
        scopeAndDuration: project.scopeAndDuration,
        statusLabel: project.statusLabel,
      },
      summaryParagraphs: project.summaryParagraphs,
      problemStatementIntro: project.problemStatementIntro,
      paradigmComparison: project.paradigmComparison,
      conceptualBackbone: project.conceptualBackbone,
    };
  }

  if (chapter === 'architecture') {
    const isHolo = project.sandboxMode === 'holo-kapu';
    return {
      chrome: isHolo
        ? {
            sec3Title: baseChrome.sec3Title,
            sec4Title: baseChrome.sec4Title,
            sec4Lead: baseChrome.sec4Lead,
            flow1: baseChrome.flow1,
            flow2: baseChrome.flow2,
            flow3: baseChrome.flow3,
            flow4: baseChrome.flow4,
            flow5: baseChrome.flow5,
            flow5Sub: baseChrome.flow5Sub,
            sandboxKicker: baseChrome.sandboxKicker,
            sandboxTitle: baseChrome.sandboxTitle,
            runMeasurement: baseChrome.runMeasurement,
            resetButton: baseChrome.resetButton,
            stepPrefix: baseChrome.stepPrefix,
            sec5Title: baseChrome.sec5Title,
            holoTargetLabel: baseChrome.holoTargetLabel,
            holoTargetQubit2: baseChrome.holoTargetQubit2,
            holoTargetQubit4: baseChrome.holoTargetQubit4,
            holoTargetInanimate: baseChrome.holoTargetInanimate,
            holoTargetBio: baseChrome.holoTargetBio,
            holoTempLabel: baseChrome.holoTempLabel,
            holoNoiseLabel: baseChrome.holoNoiseLabel,
            holoPairsLabel: baseChrome.holoPairsLabel,
            holoQecLabel: baseChrome.holoQecLabel,
            holoQec0: baseChrome.holoQec0,
            holoQec1: baseChrome.holoQec1,
            holoQec2: baseChrome.holoQec2,
            holoQec3: baseChrome.holoQec3,
            holoTelemetryTitle: baseChrome.holoTelemetryTitle,
            holoFidelityLabel: baseChrome.holoFidelityLabel,
            holoBellLabel: baseChrome.holoBellLabel,
            holoLandauerLabel: baseChrome.holoLandauerLabel,
            holoClassicalLabel: baseChrome.holoClassicalLabel,
            holoBioBlockedTitle: baseChrome.holoBioBlockedTitle,
            holoBioBlockedDesc: baseChrome.holoBioBlockedDesc,
            holoBreakerTitle: baseChrome.holoBreakerTitle,
            holoBreakerDesc: baseChrome.holoBreakerDesc,
            holoApprovedTitle: baseChrome.holoApprovedTitle,
            holoEmptyPrompt: baseChrome.holoEmptyPrompt,
          }
        : {
            sec3Title: baseChrome.sec3Title,
            sec4Title: baseChrome.sec4Title,
            sec4Lead: baseChrome.sec4Lead,
            flow1: baseChrome.flow1,
            flow2: baseChrome.flow2,
            flow3: baseChrome.flow3,
            flow4: baseChrome.flow4,
            flow5: baseChrome.flow5,
            flow5Sub: baseChrome.flow5Sub,
            sandboxKicker: baseChrome.sandboxKicker,
            sandboxTitle: baseChrome.sandboxTitle,
            runMeasurement: baseChrome.runMeasurement,
            resetButton: baseChrome.resetButton,
            sliderLabel: baseChrome.sliderLabel,
            auditOutputTitle: baseChrome.auditOutputTitle,
            auditEmptyPrompt: baseChrome.auditEmptyPrompt,
            auditBlockedLabel: baseChrome.auditBlockedLabel,
            auditApprovedLabel: baseChrome.auditApprovedLabel,
            auditSimilarityLabel: baseChrome.auditSimilarityLabel,
            auditSimilarityValue: baseChrome.auditSimilarityValue,
            auditConsciousnessLabel: baseChrome.auditConsciousnessLabel,
            auditConsciousnessValue: baseChrome.auditConsciousnessValue,
            auditWatermarkLabel: baseChrome.auditWatermarkLabel,
            auditWatermarkValue: baseChrome.auditWatermarkValue,
            stepPrefix: baseChrome.stepPrefix,
            sec5Title: baseChrome.sec5Title,
          },
      architectureIntro: project.architectureIntro,
      layers: project.layers,
      hybridDecisionSteps: project.hybridDecisionSteps,
      decisionScenarios: isHolo
        ? []
        : project.decisionScenarios.map((sc) => ({
            id: sc.id,
            label: sc.label,
            domain: sc.domain,
            prompt: sc.prompt,
            memoryNodes: sc.memoryNodes,
            candidates: sc.candidates.map((c) => ({
              id: c.id,
              action: c.action,
              cpuSafetyLabel: c.cpuSafetyStatus,
              cpuRuleReason: c.cpuRuleReason,
              sourceNote: c.sourceNote,
            })),
          })),
      cognitivePipelineSteps: project.cognitivePipelineSteps,
    };
  }

  if (chapter === 'media') {
    const defaultScenes = getDefaultMediaScenesForProject(project);
    return {
      labels: DEFAULT_PROJECT_MEDIA_LABELS,
      scenes: defaultScenes.map(({ id, badge, title, narration, visualNote }) => ({
        id,
        badge,
        title,
        narration,
        visualNote,
      })),
    };
  }

  if (chapter === 'robotics') {
    return {
      chrome: {
        sec6Title: baseChrome.sec6Title,
        thSubsystem: baseChrome.thSubsystem,
        thInitialDraft: baseChrome.thInitialDraft,
        thOptimizedArch: baseChrome.thOptimizedArch,
        thGain: baseChrome.thGain,
        sec71Badge: baseChrome.sec71Badge,
        sec71Title: baseChrome.sec71Title,
        rubricTitle: baseChrome.rubricTitle,
        sec72Badge: baseChrome.sec72Badge,
        sec72Title: baseChrome.sec72Title,
        sec8Title: baseChrome.sec8Title,
        stepPrefix: baseChrome.stepPrefix,
        ...(project.references?.length
          ? {
              secRefTitle: baseChrome.secRefTitle,
              secRefLead: baseChrome.secRefLead,
            }
          : {}),
      },
      roboticsIntro: project.roboticsIntro,
      hardwareRevisions: project.hardwareRevisions,
      consciousnessAudit: project.consciousnessAudit,
      legalSecurityShield: project.legalSecurityShield,
      webLabIntro: project.webLabIntro,
      demoSteps: project.demoSteps,
      ...(project.references?.length
        ? {
            referenceTitles: project.references.map((r) => r.title),
          }
        : {}),
    };
  }

  return {
    chrome: {
      sec91Title: baseChrome.sec91Title,
      thPhaseDuration: baseChrome.thPhaseDuration,
      thDeliverables: baseChrome.thDeliverables,
      thVerification: baseChrome.thVerification,
      sec92Title: baseChrome.sec92Title,
      thWorkPackage: baseChrome.thWorkPackage,
      monthPrefix: baseChrome.monthPrefix,
      sec93Title: baseChrome.sec93Title,
      thRiskArea: baseChrome.thRiskArea,
      thRiskDef: baseChrome.thRiskDef,
      thRiskMitigation: baseChrome.thRiskMitigation,
      sec10Badge: baseChrome.sec10Badge,
      sec10Title: baseChrome.sec10Title,
    },
    phases: project.phases,
    ganttWorkPackages: project.ganttRows.map((g) => g.workPackage),
    risks: project.risks,
    expectedContribution: project.expectedContribution,
  };
}

function computeNormalizedProbabilities(
  candidates: DecisionScenario['candidates'],
  memoryBias: number
): number[] {
  const weights = candidates.map((c, idx) => {
    const mod = idx === 0 ? 1 + memoryBias * 0.45 : idx === 2 ? Math.max(0.15, 1 - memoryBias * 0.6) : 1;
    const amp = c.baseAmplitude * mod;
    return amp * amp;
  });
  const total = weights.reduce((acc, w) => acc + w, 0) || 1;
  return weights.map((w) => w / total);
}

export const ProjectsShowcaseSection: React.FC<ProjectsShowcaseSectionProps> = ({
  language,
  onSearchCorpusTopic,
  onProjectInteraction,
  externalSelectedProjectId,
  externalRequestedTab,
  externalSelectionNonce,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const pathMatch = window.location.pathname.match(/(?:^|\/)projects\/([^/?#]+)/i);
      if (pathMatch?.[1]) {
        const matchedByPath = RESEARCH_PROJECTS.find(
          (p) => p.slug.toLowerCase() === pathMatch[1].toLowerCase() || p.id.toLowerCase() === pathMatch[1].toLowerCase()
        );
        if (matchedByPath) return matchedByPath.id;
      }
      const params = new URLSearchParams(window.location.search);
      const tab = (params.get('tab') || params.get('project') || '').toLowerCase();
      const hash = window.location.hash.replace(/^#/, '').toLowerCase();
      if (tab === 'holo-kapu' || hash === 'holo-kapu' || hash === 'project-holo-kapu') {
        return 'holo-kapu';
      }
    }
    return RESEARCH_PROJECTS[0].id;
  });
  const [activeTab, setActiveTab] = useState<ProjectChapterTab>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const view = (params.get('view') || '').toLowerCase();
      if (view === 'media' || view === 'video' || view === 'audio') return 'media';
      if (view === 'simulator' || view === 'architecture') return 'architecture';
      if (view === 'pdf') return 'pdf';
    }
    return 'overview';
  });

  // Sync external quick-launch requests from Hero / Opening Spotlight
  useEffect(() => {
    if (!externalSelectionNonce) return;
    if (externalSelectedProjectId) {
      const found = RESEARCH_PROJECTS.find((p) => p.id === externalSelectedProjectId);
      if (found) {
        setSelectedProjectId(found.id);
        setSelectedScenarioId(found.decisionScenarios[0]?.id || '');
        setLastMeasurement(null);
        setHoloRunResult(null);
      }
    }
    if (externalRequestedTab) {
      setActiveTab(externalRequestedTab);
    }
    setTranslationError(null);
  }, [externalSelectedProjectId, externalRequestedTab, externalSelectionNonce]);

  // Universal Language State (syncs with site language, plus allows selecting ANY world language or custom language)
  const [projectLangCode, setProjectLangCode] = useState<string>(language || 'tr');
  const [projectLangName, setProjectLangName] = useState<string>(() => {
    const found = UNIVERSAL_PROJECT_LANGUAGES.find((l) => l.code === language);
    return found ? `${found.nativeName} (${found.name})` : 'Türkçe (Orijinal)';
  });
  const [customLanguageInput, setCustomLanguageInput] = useState<string>('');
  const [translationsMap, setTranslationsMap] = useState<Record<string, any>>(() =>
    typeof window !== 'undefined' ? readLocalTranslationCache() : {}
  );
  const [translatingChapters, setTranslatingChapters] = useState<Record<string, boolean>>({});
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [isTranslatingAll, setIsTranslatingAll] = useState<boolean>(false);
  const inFlightRef = useRef<Set<string>>(new Set());

  const project: ResearchProject = useMemo(
    () => RESEARCH_PROJECTS.find((p) => p.id === selectedProjectId) || RESEARCH_PROJECTS[0],
    [selectedProjectId]
  );

  // Sync automatically whenever the user changes the main website language
  useEffect(() => {
    const found = UNIVERSAL_PROJECT_LANGUAGES.find((l) => l.code === language);
    setProjectLangCode(language);
    setProjectLangName(found ? `${found.nativeName} (${found.name})` : language.toUpperCase());
    setTranslationError(null);
  }, [language]);

  const requestChapterTranslation = useCallback(
    async (targetCode: string, targetName: string, chapter: TranslatableChapter) => {
      const cleanCode = targetCode.trim().toLowerCase();
      if (!cleanCode || cleanCode === 'tr') return;

      const cacheKey = `${project.id}::${chapter}::${cleanCode}`;
      if (translationsMap[cacheKey] || inFlightRef.current.has(cacheKey)) return;

      inFlightRef.current.add(cacheKey);
      setTranslatingChapters((prev) => ({ ...prev, [cacheKey]: true }));
      setTranslationError(null);

      try {
        const res = await fetch('/api/ai/translate-project', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            projectId: project.id,
            chapter,
            targetLanguage: cleanCode,
            targetLanguageName: targetName,
            payload: buildChapterPayload(project, chapter),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data?.translated) {
          throw new Error(data?.error || `Translation failed (HTTP ${res.status}).`);
        }

        setTranslationsMap((prev) => {
          const next = { ...prev, [cacheKey]: data.translated };
          writeLocalTranslationCache(next);
          return next;
        });
      } catch (err: any) {
        setTranslationError(err?.message || 'Çeviri sırasında bağlantı hatası oluştu.');
      } finally {
        inFlightRef.current.delete(cacheKey);
        setTranslatingChapters((prev) => {
          const copy = { ...prev };
          delete copy[cacheKey];
          return copy;
        });
      }
    },
    [project, translationsMap]
  );

  // Auto-translate header/overview + active chapter whenever projectLangCode or activeTab changes
  useEffect(() => {
    if (projectLangCode === 'tr') return;
    void requestChapterTranslation(projectLangCode, projectLangName, 'overview');
    if (activeTab !== 'overview' && activeTab !== 'pdf') {
      void requestChapterTranslation(projectLangCode, projectLangName, activeTab);
    }
  }, [projectLangCode, projectLangName, activeTab, requestChapterTranslation]);

  const handleSelectPresetLanguage = (code: string) => {
    const found = UNIVERSAL_PROJECT_LANGUAGES.find((l) => l.code === code);
    setProjectLangCode(code);
    setProjectLangName(found ? `${found.nativeName} (${found.name})` : code);
    setCustomLanguageInput('');
    setTranslationError(null);
    onProjectInteraction?.(`${project.shortName} proje dili değiştirildi: ${found?.name || code}`);
  };

  const handleApplyCustomLanguage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customLanguageInput.trim();
    if (!trimmed) return;
    const matched = UNIVERSAL_PROJECT_LANGUAGES.find(
      (l) =>
        l.code.toLowerCase() === trimmed.toLowerCase() ||
        l.name.toLowerCase() === trimmed.toLowerCase() ||
        l.nativeName.toLowerCase() === trimmed.toLowerCase()
    );
    if (matched) {
      handleSelectPresetLanguage(matched.code);
      return;
    }
    const slugKey = trimmed.toLowerCase().replace(/[^a-z0-9\p{L}_-]/gu, '-').slice(0, 48);
    if (!slugKey) return;
    setProjectLangCode(slugKey);
    setProjectLangName(trimmed);
    setTranslationError(null);
    onProjectInteraction?.(`${project.shortName} özel dil seçildi: ${trimmed}`);
  };

  const handleTranslateAllChapters = async () => {
    if (projectLangCode === 'tr' || isTranslatingAll) return;
    setIsTranslatingAll(true);
    try {
      await Promise.all([
        requestChapterTranslation(projectLangCode, projectLangName, 'overview'),
        requestChapterTranslation(projectLangCode, projectLangName, 'architecture'),
        requestChapterTranslation(projectLangCode, projectLangName, 'media'),
        requestChapterTranslation(projectLangCode, projectLangName, 'robotics'),
        requestChapterTranslation(projectLangCode, projectLangName, 'roadmap'),
      ]);
    } finally {
      setIsTranslatingAll(false);
    }
  };

  // Merge translated chapter slices cleanly over the project-specific Turkish baseline
  const tOverview = projectLangCode === 'tr' ? null : translationsMap[`${project.id}::overview::${projectLangCode}`];
  const tArch = projectLangCode === 'tr' ? null : translationsMap[`${project.id}::architecture::${projectLangCode}`];
  const tMedia = projectLangCode === 'tr' ? null : translationsMap[`${project.id}::media::${projectLangCode}`];
  const tRobotics = projectLangCode === 'tr' ? null : translationsMap[`${project.id}::robotics::${projectLangCode}`];
  const tRoadmap = projectLangCode === 'tr' ? null : translationsMap[`${project.id}::roadmap::${projectLangCode}`];

  const chrome: ProjectChromeLabels = useMemo(
    () => ({
      ...getBaseChrome(project),
      ...(tOverview?.chrome || {}),
      ...(tArch?.chrome || {}),
      ...(tRobotics?.chrome || {}),
      ...(tRoadmap?.chrome || {}),
    }),
    [project, tOverview, tArch, tRobotics, tRoadmap]
  );

  const viewHeader = useMemo(
    () => ({
      orderLabel: tOverview?.header?.orderLabel || project.orderLabel,
      title: tOverview?.header?.title || project.title,
      subtitle: tOverview?.header?.subtitle || project.subtitle,
      fields: Array.isArray(tOverview?.header?.fields) && tOverview.header.fields.length === project.fields.length
        ? tOverview.header.fields
        : project.fields,
      scopeAndDuration: tOverview?.header?.scopeAndDuration || project.scopeAndDuration,
      statusLabel: tOverview?.header?.statusLabel || project.statusLabel,
    }),
    [tOverview, project]
  );

  const viewSummaryParagraphs: string[] =
    Array.isArray(tOverview?.summaryParagraphs) && tOverview.summaryParagraphs.length > 0
      ? tOverview.summaryParagraphs
      : project.summaryParagraphs;

  const viewProblemIntro: string = tOverview?.problemStatementIntro || project.problemStatementIntro;

  const viewParadigms = useMemo(
    () =>
      project.paradigmComparison.map((orig, idx) => {
        const trRow = tOverview?.paradigmComparison?.[idx];
        return {
          paradigm: trRow?.paradigm || orig.paradigm,
          scientificStatus2026: trRow?.scientificStatus2026 || orig.scientificStatus2026,
          legalEthicalStatus: trRow?.legalEthicalStatus || orig.legalEthicalStatus,
          projectScopeLabel: trRow?.projectScope || orig.projectScope,
          isTarget: orig.projectScope === 'PROJE HEDEFİ',
        };
      }),
    [project.paradigmComparison, tOverview]
  );

  const viewBackbone = useMemo(
    () =>
      project.conceptualBackbone.map((orig, idx) => {
        const trRow = tOverview?.conceptualBackbone?.[idx];
        return {
          ...orig,
          sourceWork: trRow?.sourceWork || orig.sourceWork,
          dateLabel: trRow?.dateLabel || orig.dateLabel,
          coreThesis: trRow?.coreThesis || orig.coreThesis,
          engineeringCounterpart: trRow?.engineeringCounterpart || orig.engineeringCounterpart,
        };
      }),
    [project.conceptualBackbone, tOverview]
  );

  const viewArchitectureIntro: string = tArch?.architectureIntro || project.architectureIntro;
  const viewLayers = useMemo(
    () =>
      project.layers.map((orig, idx) => {
        const trLayer = tArch?.layers?.[idx];
        const details: string[] =
          Array.isArray(trLayer?.details) && trLayer.details.length > 0
            ? (trLayer.details as string[])
            : orig.details;
        const stackKeywords: string[] =
          Array.isArray(trLayer?.stackKeywords) && trLayer.stackKeywords.length > 0
            ? (trLayer.stackKeywords as string[])
            : orig.stackKeywords;
        return {
          layerNumber: String(trLayer?.layerNumber || orig.layerNumber),
          name: String(trLayer?.name || orig.name),
          roleTitle: String(trLayer?.roleTitle || orig.roleTitle),
          summary: String(trLayer?.summary || orig.summary),
          details,
          stackKeywords,
        };
      }),
    [project.layers, tArch]
  );

  const viewDecisionSteps = useMemo(
    () =>
      project.hybridDecisionSteps.map((orig, idx) => {
        const trStep = tArch?.hybridDecisionSteps?.[idx];
        return {
          step: orig.step,
          title: trStep?.title || orig.title,
          formula: orig.formula,
          description: trStep?.description || orig.description,
        };
      }),
    [project.hybridDecisionSteps, tArch]
  );

  const viewScenarios = useMemo(
    () =>
      project.decisionScenarios.map((orig, idx) => {
        const trSc = tArch?.decisionScenarios?.[idx];
        return {
          ...orig,
          label: trSc?.label || orig.label,
          domain: trSc?.domain || orig.domain,
          prompt: trSc?.prompt || orig.prompt,
          memoryNodes:
            Array.isArray(trSc?.memoryNodes) && trSc.memoryNodes.length > 0
              ? trSc.memoryNodes
              : orig.memoryNodes,
          candidates: orig.candidates.map((cand, cIdx) => {
            const trCand = trSc?.candidates?.[cIdx];
            return {
              ...cand,
              action: trCand?.action || cand.action,
              cpuSafetyDisplay: trCand?.cpuSafetyLabel || cand.cpuSafetyStatus,
              cpuRuleReason: trCand?.cpuRuleReason || cand.cpuRuleReason,
              sourceNote: trCand?.sourceNote || cand.sourceNote,
            };
          }),
        };
      }),
    [project.decisionScenarios, tArch]
  );

  const viewPipelineSteps = useMemo(
    () =>
      project.cognitivePipelineSteps.map((orig, idx) => {
        const trSt = tArch?.cognitivePipelineSteps?.[idx];
        return {
          step: orig.step,
          title: trSt?.title || orig.title,
          description: trSt?.description || orig.description,
        };
      }),
    [project.cognitivePipelineSteps, tArch]
  );

  const viewRoboticsIntro: string = tRobotics?.roboticsIntro || project.roboticsIntro;
  const viewHardwareRevisions = useMemo(
    () =>
      project.hardwareRevisions.map((orig, idx) => {
        const trRev = tRobotics?.hardwareRevisions?.[idx];
        return {
          subsystem: trRev?.subsystem || orig.subsystem,
          initialDraftApril2026: trRev?.initialDraftApril2026 || orig.initialDraftApril2026,
          optimizedArchitecture: trRev?.optimizedArchitecture || orig.optimizedArchitecture,
          gain: trRev?.gain || orig.gain,
        };
      }),
    [project.hardwareRevisions, tRobotics]
  );

  const viewConsciousnessAudit = useMemo(
    () => ({
      principle: tRobotics?.consciousnessAudit?.principle || project.consciousnessAudit.principle,
      rubric: tRobotics?.consciousnessAudit?.rubric || project.consciousnessAudit.rubric,
      tools: project.consciousnessAudit.tools.map((orig, idx) => ({
        name: tRobotics?.consciousnessAudit?.tools?.[idx]?.name || orig.name,
        description: tRobotics?.consciousnessAudit?.tools?.[idx]?.description || orig.description,
      })),
      dualTransparencyOutput:
        tRobotics?.consciousnessAudit?.dualTransparencyOutput ||
        project.consciousnessAudit.dualTransparencyOutput,
    }),
    [project.consciousnessAudit, tRobotics]
  );

  const viewLegalShield = useMemo(
    () =>
      project.legalSecurityShield.map((orig, idx) => ({
        title: tRobotics?.legalSecurityShield?.[idx]?.title || orig.title,
        description: tRobotics?.legalSecurityShield?.[idx]?.description || orig.description,
      })),
    [project.legalSecurityShield, tRobotics]
  );

  const viewWebLabIntro: string = tRobotics?.webLabIntro || project.webLabIntro;
  const viewDemoSteps = useMemo(
    () =>
      project.demoSteps.map((orig, idx) => ({
        timeframe: orig.timeframe,
        title: tRobotics?.demoSteps?.[idx]?.title || orig.title,
        description: tRobotics?.demoSteps?.[idx]?.description || orig.description,
      })),
    [project.demoSteps, tRobotics]
  );

  const viewPhases = useMemo(
    () =>
      project.phases.map((orig, idx) => {
        const trP = tRoadmap?.phases?.[idx];
        return {
          phase: trP?.phase || orig.phase,
          months: trP?.months || orig.months,
          title: trP?.title || orig.title,
          deliverables: trP?.deliverables || orig.deliverables,
          verificationCriteria: trP?.verificationCriteria || orig.verificationCriteria,
        };
      }),
    [project.phases, tRoadmap]
  );

  const viewGanttRows = useMemo(
    () =>
      project.ganttRows.map((orig, idx) => ({
        workPackage: tRoadmap?.ganttWorkPackages?.[idx] || orig.workPackage,
        activeMonths: orig.activeMonths,
      })),
    [project.ganttRows, tRoadmap]
  );

  const viewRisks = useMemo(
    () =>
      project.risks.map((orig, idx) => {
        const trR = tRoadmap?.risks?.[idx];
        return {
          area: trR?.area || orig.area,
          definition: trR?.definition || orig.definition,
          mitigationPlanB: trR?.mitigationPlanB || orig.mitigationPlanB,
        };
      }),
    [project.risks, tRoadmap]
  );

  const viewExpectedContribution: string =
    tRoadmap?.expectedContribution || project.expectedContribution;

  const viewReferences = useMemo(
    () =>
      (project.references || []).map((orig, idx) => ({
        ...orig,
        title: String(tRobotics?.referenceTitles?.[idx] || orig.title),
      })),
    [project.references, tRobotics]
  );

  // Interactive Section 4 Hybrid CPU-QPU Decision Engine state (Proje 01)
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    project.decisionScenarios[0]?.id || 'assistive-cup'
  );
  const [memoryWeightBias, setMemoryWeightBias] = useState<number>(0.45);
  const [lastMeasurement, setLastMeasurement] = useState<{
    measuredIndex: number;
    roll: number;
    sampleCount: number;
    wasRejectedAndRerouted: boolean;
  } | null>(null);

  // Interactive Faz 1 HOLO-KAPU v1.0 Simulator state (Proje 02)
  const [holoTargetClass, setHoloTargetClass] = useState<'qubit2' | 'qubit4' | 'inanimate' | 'biological'>('qubit2');
  const [holoTempKelvin, setHoloTempKelvin] = useState<number>(0.015);
  const [holoNoiseGamma, setHoloNoiseGamma] = useState<number>(0.06);
  const [holoBellPairs, setHoloBellPairs] = useState<number>(4);
  const [holoQecLevel, setHoloQecLevel] = useState<number>(2);
  const [holoRunResult, setHoloRunResult] = useState<{
    runCount: number;
    bellBits: string;
    pauliGate: string;
    status: 'APPROVED' | 'BREAKER' | 'BIO_BLOCKED';
    fidelityPct: number;
    chshS: number;
  } | null>(null);

  const handleSelectProject = (id: string) => {
    const nextProj = RESEARCH_PROJECTS.find((p) => p.id === id) || RESEARCH_PROJECTS[0];
    setSelectedProjectId(nextProj.id);
    setActiveTab('overview');
    setSelectedScenarioId(nextProj.decisionScenarios[0]?.id || '');
    setLastMeasurement(null);
    setHoloRunResult(null);
    setTranslationError(null);
    onProjectInteraction?.(`Proje seçildi: ${nextProj.orderLabel} — ${nextProj.shortName}`);
  };

  // Real physical metrics for HOLO-KAPU v1.0 Faz 1 Simulator
  const holoPhysics = useMemo(() => {
    const K_BOLTZMANN = 1.380649e-23;
    const LN2 = Math.LN2;
    const qubits = holoTargetClass === 'qubit2' ? 2 : holoTargetClass === 'qubit4' ? 4 : holoTargetClass === 'inanimate' ? 16 : 64;
    const classicalBits = qubits * 2;
    const thermalDecoherence = Math.min(0.45, Math.log10(1 + holoTempKelvin / 0.015) * 0.095);
    const qecSuppression = holoQecLevel === 0 ? 1 : holoQecLevel === 1 ? 0.55 : holoQecLevel === 2 ? 0.25 : 0.1;
    const pairBonus = Math.min(0.05, Math.log2(Math.max(1, holoBellPairs)) * 0.012);
    const effectiveError = Math.max(0.002, (holoNoiseGamma * 0.72 + thermalDecoherence) * qecSuppression - pairBonus);
    const fidelity = Math.max(0.25, Math.min(0.9992, 1 - effectiveError));
    const chshS = Math.max(1.1, Math.min(2.828, 2 * Math.SQRT2 * (2 * fidelity - 1)));
    const landauerTotalJ = classicalBits * K_BOLTZMANN * holoTempKelvin * LN2;
    const isBiological = holoTargetClass === 'biological';
    const passesSafety = !isBiological && fidelity >= 0.9;
    return {
      qubits,
      classicalBits,
      fidelity,
      fidelityPct: fidelity * 100,
      chshS,
      landauerTotalJ,
      isBiological,
      passesSafety,
    };
  }, [holoTargetClass, holoTempKelvin, holoNoiseGamma, holoBellPairs, holoQecLevel]);

  const handleRunHoloTransfer = () => {
    const bellOptions = [
      { bits: '00', gate: 'I (Özdeşlik)' },
      { bits: '01', gate: 'X (Bit Çevirme)' },
      { bits: '10', gate: 'Z (Faz Çevirme)' },
      { bits: '11', gate: 'XZ (Bit + Faz Düzeltme)' },
    ];
    const picked = bellOptions[Math.floor(Math.random() * bellOptions.length)];
    const status: 'APPROVED' | 'BREAKER' | 'BIO_BLOCKED' = holoPhysics.isBiological
      ? 'BIO_BLOCKED'
      : holoPhysics.passesSafety
      ? 'APPROVED'
      : 'BREAKER';
    setHoloRunResult((prev) => ({
      runCount: (prev?.runCount || 0) + 1,
      bellBits: picked.bits,
      pauliGate: picked.gate,
      status,
      fidelityPct: holoPhysics.fidelityPct,
      chshS: holoPhysics.chshS,
    }));
    onProjectInteraction?.(
      `HOLO-KAPU v1.0 Faz 1 Simülatörü: ${status} · Fidelity ${holoPhysics.fidelityPct.toFixed(2)}% · T=${holoTempKelvin}K`
    );
  };

  const handleResetHoloTransfer = () => {
    setHoloTargetClass('qubit2');
    setHoloTempKelvin(0.015);
    setHoloNoiseGamma(0.06);
    setHoloBellPairs(4);
    setHoloQecLevel(2);
    setHoloRunResult(null);
  };

  const activeScenario = useMemo(
    () => viewScenarios.find((s) => s.id === selectedScenarioId) || viewScenarios[0],
    [viewScenarios, selectedScenarioId]
  );

  const probabilities = useMemo(
    () => (activeScenario ? computeNormalizedProbabilities(activeScenario.candidates, memoryWeightBias) : []),
    [activeScenario, memoryWeightBias]
  );

  const handleRunBornMeasurement = () => {
    if (!activeScenario) return;
    const roll = Math.random();
    let cumulative = 0;
    let pickedIdx = 0;
    for (let i = 0; i < probabilities.length; i++) {
      cumulative += probabilities[i];
      if (roll <= cumulative) {
        pickedIdx = i;
        break;
      }
    }
    const picked = activeScenario.candidates[pickedIdx];
    const rejected = picked.cpuSafetyStatus === 'REDDEDİLDİ';

    setLastMeasurement((prev) => ({
      measuredIndex: pickedIdx,
      roll,
      sampleCount: (prev?.sampleCount || 0) + 1,
      wasRejectedAndRerouted: rejected,
    }));

    onProjectInteraction?.(
      `SciPhi-Clone Hibrit CPU–QPU Karar Örneklemesi (${activeScenario.label}): ${
        rejected ? 'Kafa CPU Güvensiz Adayı Reddetti → Güvenli Yedek Onaylandı' : 'Kafa CPU Güvenli Adayı Onayladı'
      }`
    );
  };

  const handleResetMeasurement = () => {
    setLastMeasurement(null);
    setMemoryWeightBias(0.45);
  };

  const activeBusy = useMemo(() => {
    const ovKey = `${project.id}::overview::${projectLangCode}`;
    const tabKey =
      activeTab !== 'pdf' ? `${project.id}::${activeTab}::${projectLangCode}` : '';
    return Boolean(translatingChapters[ovKey] || (tabKey && translatingChapters[tabKey]));
  }, [project.id, projectLangCode, activeTab, translatingChapters]);

  const completedChaptersCount = useMemo(() => {
    if (projectLangCode === 'tr') return 5;
    return (['overview', 'architecture', 'media', 'robotics', 'roadmap'] as TranslatableChapter[]).filter(
      (ch) => Boolean(translationsMap[`${project.id}::${ch}::${projectLangCode}`])
    ).length;
  }, [project.id, projectLangCode, translationsMap]);

  const rtlActive = isRtlLanguage(projectLangCode, projectLangName);

  const tabDefinitions: { key: ProjectChapterTab; label: string }[] = [
    { key: 'overview', label: chrome.tabOverview },
    { key: 'architecture', label: chrome.tabArchitecture },
    { key: 'media', label: chrome.tabMedia },
    { key: 'robotics', label: chrome.tabRobotics },
    { key: 'roadmap', label: chrome.tabRoadmap },
    { key: 'pdf', label: chrome.tabPdf },
  ];

  const canonicalProjectPath =
    language === 'tr' ? `/projects/${project.slug}` : `/${language}/projects/${project.slug}`;

  const isSelectPreset = UNIVERSAL_PROJECT_LANGUAGES.some((l) => l.code === projectLangCode);

  const safeApprovedCandidate = useMemo(() => {
    if (!lastMeasurement) return null;
    const picked = activeScenario.candidates[lastMeasurement.measuredIndex];
    if (!picked) return null;
    if (picked.cpuSafetyStatus === 'REDDEDİLDİ') {
      return (
        activeScenario.candidates.find((c) => c.cpuSafetyStatus === 'ONAYLANDI') ||
        activeScenario.candidates[0]
      );
    }
    return picked;
  }, [activeScenario, lastMeasurement]);

  return (
    <section
      id="projects"
      dir={rtlActive ? 'rtl' : 'ltr'}
      lang={projectLangCode}
      aria-label={chrome.heading}
      className="scroll-mt-28 pt-10 pb-8 border-t border-stone-300 space-y-8"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-stone-300">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs uppercase tracking-widest font-mono text-stone-500">
            {chrome.kicker}
          </p>
          <h2 className="text-3xl sm:text-4xl font-editorial font-bold tracking-tight text-stone-900 text-balance">
            {chrome.heading}
          </h2>
          <p className="font-academic-body text-base text-stone-700 leading-relaxed">
            {chrome.lead}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('pdf')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{chrome.openPdf}</span>
          </button>
          <a
            href={project.pdfPath}
            download={project.pdfFileName}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono font-medium text-stone-800 bg-white hover:bg-stone-100 border border-stone-300 rounded-sm transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-[#1E3A8A]" aria-hidden="true" />
            <span>{chrome.downloadPdf}</span>
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-medium text-stone-700 bg-white hover:bg-stone-100 border border-stone-300 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-stone-600" aria-hidden="true" />
            <span>{chrome.printTranslated}</span>
          </button>
        </div>
      </div>

      {/* Universal Any-Language Selector Bar */}
      <div
        dir="ltr"
        className="p-4 sm:p-5 bg-[#FBF9F5] border border-stone-300 rounded-sm space-y-3"
      >
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-stone-800 whitespace-nowrap">
              <Globe className="w-4 h-4 text-[#1E3A8A]" aria-hidden="true" />
              <label htmlFor="project-universal-lang-select">{chrome.languagePickerLabel}:</label>
            </div>

            <select
              id="project-universal-lang-select"
              value={isSelectPreset ? projectLangCode : '__custom__'}
              onChange={(e) => {
                if (e.target.value !== '__custom__') {
                  handleSelectPresetLanguage(e.target.value);
                }
              }}
              className="px-3 py-2 text-xs font-mono text-stone-900 bg-white border border-stone-300 rounded-sm focus:outline-none focus:border-[#1E3A8A] min-w-[230px]"
            >
              {!isSelectPreset && (
                <option value="__custom__">
                  {projectLangName} (Özel Dil)
                </option>
              )}
              <optgroup label="23 Kanonik Site Dili">
                {UNIVERSAL_PROJECT_LANGUAGES.filter((l) => l.group === 'site23').map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName} — {lang.name} ({lang.code.toUpperCase()})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Diğer Dünya Dilleri (45+ Dil)">
                {UNIVERSAL_PROJECT_LANGUAGES.filter((l) => l.group === 'global').map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName} — {lang.name} ({lang.code.toUpperCase()})
                  </option>
                ))}
              </optgroup>
            </select>

            {/* Free-text custom language input so literally ANY language on Earth works */}
            <form onSubmit={handleApplyCustomLanguage} className="flex items-center gap-1.5">
              <input
                type="text"
                value={customLanguageInput}
                onChange={(e) => setCustomLanguageInput(e.target.value)}
                placeholder={chrome.customLangPlaceholder}
                aria-label="İstediğiniz herhangi bir dili yazın"
                className="px-3 py-2 text-xs text-stone-900 bg-white border border-stone-300 rounded-sm focus:outline-none focus:border-[#1E3A8A] w-56 sm:w-72"
              />
              <button
                type="submit"
                disabled={!customLanguageInput.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 disabled:opacity-40 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{chrome.customLangButton}</span>
              </button>
            </form>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {projectLangCode !== 'tr' && (
              <>
                <button
                  type="button"
                  onClick={handleTranslateAllChapters}
                  disabled={isTranslatingAll || completedChaptersCount === 5}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-medium text-[#1E3A8A] bg-white hover:bg-stone-100 border border-stone-300 disabled:opacity-50 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isTranslatingAll && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                  <span>
                    {completedChaptersCount === 5
                      ? `5/5 ✓ (${projectLangCode.toUpperCase()})`
                      : `${chrome.translateAll} (${completedChaptersCount}/5)`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPresetLanguage('tr')}
                  className="px-3 py-2 text-xs font-mono text-stone-700 bg-white hover:bg-stone-100 border border-stone-300 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {chrome.originalTr}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Quick-access popular languages row */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-stone-200 text-xs font-mono">
          {['tr', 'en', 'de', 'fr', 'es', 'ru', 'ar', 'zh', 'ja', 'ko', 'hi', 'pt', 'it', 'nl', 'sv', 'pl', 'fa', 'uk'].map(
            (code) => {
              const item = UNIVERSAL_PROJECT_LANGUAGES.find((l) => l.code === code);
              if (!item) return null;
              const active = projectLangCode === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleSelectPresetLanguage(code)}
                  className={`px-2.5 py-1 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1E3A8A] text-white font-semibold'
                      : 'text-stone-700 hover:bg-stone-200/70'
                  }`}
                >
                  {item.nativeName.replace(' (Orijinal)', '')}
                </button>
              );
            }
          )}
        </div>

        {/* Translation Loading / Error Feedback */}
        {activeBusy && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 pt-2 border-t border-stone-200 text-xs font-mono text-[#1E3A8A]"
          >
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
            <span>
              {project.shortName} · <strong>{projectLangName}</strong> diline çevriliyor… (İlk çeviri sunucuda kalıcı önbelleğe alınır)
            </span>
          </div>
        )}

        {translationError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-red-200 text-xs font-mono text-red-800"
          >
            <span>{translationError}</span>
            <button
              type="button"
              onClick={() => {
                setTranslationError(null);
                void requestChapterTranslation(projectLangCode, projectLangName, 'overview');
                if (activeTab !== 'overview' && activeTab !== 'pdf') {
                  void requestChapterTranslation(projectLangCode, projectLangName, activeTab);
                }
              }}
              className="px-2.5 py-1 bg-white border border-red-300 text-red-800 hover:bg-red-50 rounded-sm cursor-pointer"
            >
              Tekrar Dene
            </button>
          </div>
        )}
      </div>

      {/* Scalable Project Index Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Proje Dizini">
          {RESEARCH_PROJECTS.map((item) => {
            const isSelected = item.id === project.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectProject(item.id)}
                className={`px-4 py-2.5 text-xs font-mono rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-stone-900 text-white border-stone-900 font-semibold'
                    : 'bg-white text-stone-700 border-stone-300 hover:border-stone-500 hover:bg-stone-50'
                }`}
              >
                {isSelected ? viewHeader.orderLabel : item.orderLabel}: {item.shortName}
              </button>
            );
          })}
        </div>
        <div className="text-xs font-mono text-stone-500 tabular-nums">
          <span>{RESEARCH_PROJECTS.length} Proje · {project.pdfPages} s.</span>
          <span aria-hidden="true" className="mx-2">·</span>
          <span>{viewHeader.statusLabel}</span>
          <span aria-hidden="true" className="mx-2">·</span>
          <span className="text-[#1E3A8A] font-medium">{projectLangName}</span>
        </div>
      </div>

      {/* Main Project Monograph Frame (Single-Elevation Archival Paper Panel) */}
      <article
        id={`project-${project.slug}`}
        className="bg-white border border-stone-300 rounded-sm"
      >
        {/* Project Lead Monograph Header */}
        <header className="p-6 sm:p-8 border-b border-stone-200 bg-[#FBF9F5] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-3 max-w-4xl">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-stone-600">
                <span className="font-semibold text-[#1E3A8A]">{viewHeader.orderLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{viewHeader.scopeAndDuration}</span>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-2xl sm:text-3xl lg:text-[34px] font-editorial font-bold text-stone-900 leading-tight text-balance">
                  {viewHeader.title}
                </h3>
                <p className="font-editorial italic text-base sm:text-lg text-stone-700">
                  {viewHeader.subtitle}
                </p>
              </div>
            </div>
            <SciPhiMotionEmblem
              variant={project.id === 'holo-kapu' ? 'holo-kapu' : 'sciphi-clone'}
              className="w-20 h-20 sm:w-24 sm:h-24 self-start"
            />
          </div>

          {/* Direct Quick-Launch Bar for Interactive Simulator, Video & Voiceover, and Canonical Index URL */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('architecture');
                onProjectInteraction?.(`${project.shortName} İnteraktif Simülatörü açıldı (${projectLangCode})`);
              }}
              className="sciphi-btn-press inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{chrome.quickSimBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('media');
                onProjectInteraction?.(`${project.shortName} Video & Seslendirici Stüdyosu açıldı (${projectLangCode})`);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Film className="w-3.5 h-3.5" aria-hidden="true" />
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{chrome.quickVideoBtn}</span>
            </button>
            <a
              href={canonicalProjectPath}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono text-stone-700 bg-white hover:bg-stone-100 border border-stone-300 rounded-sm transition-colors whitespace-nowrap shrink-0"
              title={`${chrome.canonicalUrlLabel}: ${canonicalProjectPath}`}
            >
              <span>{canonicalProjectPath}</span>
              <ArrowUpRight className="w-3 h-3 text-[#1E3A8A]" aria-hidden="true" />
            </a>
          </div>

          {/* Accession Metadata Definition List (Unboxed Clean Typography) */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3 pt-4 border-t border-stone-200 text-xs">
            <div>
              <dt className="font-mono text-[11px] text-stone-500">{chrome.metaAuthor}</dt>
              <dd className="mt-0.5 font-medium text-stone-900">
                {project.author}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-stone-500">{chrome.metaFields}</dt>
              <dd className="mt-0.5 text-stone-800">{viewHeader.fields.join(' · ')}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-stone-500">{chrome.metaPlatforms}</dt>
              <dd className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[#1E3A8A] font-mono">
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline inline-flex items-center gap-0.5"
                >
                  <span>github.com/emrepelit109</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </a>
                <span className="text-stone-400" aria-hidden="true">·</span>
                <a
                  href={project.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  emrepelit-sciphi.ai.studio
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-stone-500">{chrome.metaPdfFile}</dt>
              <dd className="mt-0.5 flex items-center gap-3 font-mono">
                <a
                  href={project.pdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1E3A8A] hover:underline inline-flex items-center gap-1 font-medium"
                >
                  <span>{project.shortName}.pdf ({project.pdfPages} s.)</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </dd>
            </div>
          </dl>
        </header>

        {/* Interactive Chapter Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Proje Bölümleri"
          className="flex flex-wrap items-center gap-1 px-6 sm:px-8 py-3 bg-stone-50 border-b border-stone-200"
        >
          {tabDefinitions.map(({ key, label }) => {
            const isActive = activeTab === key;
            const isTabLoading =
              key !== 'pdf' && Boolean(translatingChapters[`${project.id}::${key}::${projectLangCode}`]);
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#1E3A8A] text-white'
                    : 'text-stone-700 hover:bg-stone-200/70 hover:text-stone-900'
                }`}
              >
                {isTabLoading && <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />}
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Chapter Content Body */}
        <div className="p-6 sm:p-8 space-y-10">
          {/* TAB 01: EXECUTIVE SUMMARY, PARADIGM SCOPE & CONCEPTUAL BACKBONE */}
          {activeTab === 'overview' && (
            <div className="space-y-10">
              {/* 1. Proje Özeti ve Amaç */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-4">
                  <h4 className="text-xl font-editorial font-bold text-stone-900">
                    {chrome.sec1Title}
                  </h4>
                  <div className="space-y-4 font-academic-body text-[15px] leading-relaxed text-stone-800 max-w-prose">
                    {viewSummaryParagraphs.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                </div>

                {/* Key Quantitative Anchors (Margin Column) */}
                <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-s border-stone-200 pt-6 lg:pt-0 lg:ps-6 space-y-5">
                  <div className="text-xs font-mono uppercase tracking-wider text-stone-500">
                    {chrome.metricsTitle}
                  </div>
                  <dl className="space-y-4 text-sm">
                    <div className="pb-3 border-b border-stone-200">
                      <dt className="text-xs font-mono text-stone-500">{chrome.metric1Label}</dt>
                      <dd className="mt-1 text-2xl font-editorial font-bold text-stone-900 tabular-nums">
                        {chrome.metric1Value}
                      </dd>
                      <dd className="text-xs text-stone-600 mt-0.5">{chrome.metric1Desc}</dd>
                    </div>
                    <div className="pb-3 border-b border-stone-200">
                      <dt className="text-xs font-mono text-stone-500">{chrome.metric2Label}</dt>
                      <dd className="mt-1 text-2xl font-editorial font-bold text-[#1E3A8A] tabular-nums">
                        {chrome.metric2Value}
                      </dd>
                      <dd className="text-xs text-stone-600 mt-0.5">{chrome.metric2Desc}</dd>
                    </div>
                    <div className="pb-3 border-b border-stone-200">
                      <dt className="text-xs font-mono text-stone-500">{chrome.metric3Label}</dt>
                      <dd className="mt-1 text-2xl font-editorial font-bold text-stone-900 tabular-nums">
                        {chrome.metric3Value}
                      </dd>
                      <dd className="text-xs text-stone-600 mt-0.5">{chrome.metric3Desc}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-mono text-stone-500">{chrome.metric4Label}</dt>
                      <dd className="mt-1 text-2xl font-editorial font-bold text-stone-900 tabular-nums">
                        {chrome.metric4Value}
                      </dd>
                      <dd className="text-xs text-stone-600 mt-0.5">{chrome.metric4Desc}</dd>
                    </div>
                  </dl>
                </aside>
              </div>

              {/* 2.1 Üç Klonlama Paradigması ve Proje Sınırı */}
              <div className="space-y-4 pt-6 border-t border-stone-200">
                <div className="space-y-2 max-w-4xl">
                  <h4 className="text-xl font-editorial font-bold text-stone-900">
                    {chrome.sec21Title}
                  </h4>
                  <p className="font-academic-body text-[15px] text-stone-700 leading-relaxed">
                    {viewProblemIntro}
                  </p>
                </div>

                <div className="overflow-x-auto border border-stone-200">
                  <table className="w-full text-start border-collapse text-sm">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 font-mono text-xs text-stone-600">
                        <th className="py-3 px-4 font-semibold w-48 text-start">{chrome.thParadigm}</th>
                        <th className="py-3 px-4 font-semibold text-start">{chrome.thStatus2026}</th>
                        <th className="py-3 px-4 font-semibold text-start">{chrome.thLegalStatus}</th>
                        <th className="py-3 px-4 font-semibold w-44 text-start">{chrome.thProjectScope}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {viewParadigms.map((row, idx) => (
                        <tr key={idx} className={row.isTarget ? 'bg-[#FBF9F5]' : 'bg-white'}>
                          <td className="py-3.5 px-4 font-semibold text-stone-900 align-top">
                            {row.paradigm}
                          </td>
                          <td className="py-3.5 px-4 text-stone-700 leading-relaxed align-top">
                            {row.scientificStatus2026}
                          </td>
                          <td className="py-3.5 px-4 text-stone-700 leading-relaxed align-top">
                            {row.legalEthicalStatus}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs font-semibold align-top">
                            <span className={row.isTarget ? 'text-[#1E3A8A]' : 'text-stone-500'}>
                              {row.projectScopeLabel}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 2.2 Kavramsal Omurga */}
              <div className="space-y-4 pt-6 border-t border-stone-200">
                <div className="space-y-1.5">
                  <h4 className="text-xl font-editorial font-bold text-stone-900">
                    {chrome.sec22Title}
                  </h4>
                  <p className="text-sm text-stone-600">{chrome.sec22Lead}</p>
                </div>

                <div className="overflow-x-auto border border-stone-200">
                  <table className="w-full text-start border-collapse text-sm">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 font-mono text-xs text-stone-600">
                        <th className="py-3 px-4 font-semibold w-60 text-start">{chrome.thSourceWork}</th>
                        <th className="py-3 px-4 font-semibold text-start">{chrome.thCoreThesis}</th>
                        <th className="py-3 px-4 font-semibold text-start">{chrome.thEngineering}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {viewBackbone.map((item, idx) => (
                        <tr key={idx} className="bg-white">
                          <td className="py-3.5 px-4 align-top">
                            <div className="font-semibold text-stone-900">{item.sourceWork}</div>
                            <div className="text-xs font-mono text-stone-500 mt-0.5">
                              {item.dateLabel}
                            </div>
                            {onSearchCorpusTopic && (
                              <button
                                type="button"
                                onClick={() => onSearchCorpusTopic(item.searchQuery)}
                                className="mt-2 text-xs font-mono text-[#1E3A8A] hover:underline inline-flex items-center gap-1 cursor-pointer"
                              >
                                <span>{chrome.searchInArchive}</span>
                                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                              </button>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-stone-700 leading-relaxed align-top">
                            {item.coreThesis}
                          </td>
                          <td className="py-3.5 px-4 text-stone-900 font-medium leading-relaxed align-top">
                            {item.engineeringCounterpart}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 02: 4-LAYER ARCHITECTURE, INTERACTIVE HYBRID DECISION ENGINE & PIPELINE */}
          {activeTab === 'architecture' && (
            <div className="space-y-10">
              {/* 3. Dört Katmanlı Hibrit Tasarım */}
              <div className="space-y-5">
                <div className="space-y-2 max-w-4xl">
                  <h4 className="text-xl font-editorial font-bold text-stone-900">
                    {chrome.sec3Title}
                  </h4>
                  <p className="font-academic-body text-[15px] text-stone-700 leading-relaxed">
                    {viewArchitectureIntro}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {viewLayers.map((layer, idx) => (
                    <div
                      key={idx}
                      className="p-5 bg-[#FBF9F5] border border-stone-200 rounded-sm space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono text-stone-500">
                        <span className="font-semibold text-[#1E3A8A]">{layer.layerNumber}</span>
                        <span>{layer.roleTitle}</span>
                      </div>
                      <h5 className="text-lg font-editorial font-bold text-stone-900">
                        {layer.name}
                      </h5>
                      <ul className="space-y-2 text-sm text-stone-700 leading-relaxed list-disc ps-4">
                        {layer.details.map((detail, dIdx) => (
                          <li key={dIdx}>{detail}</li>
                        ))}
                      </ul>
                      <div className="pt-3 border-t border-stone-200 text-xs font-mono text-stone-600">
                        {layer.stackKeywords.join(' · ')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Hibrit Karar Motoru ve İnteraktif Born Çöküşü + Öncelikli CPU Süzgeci */}
              <div className="space-y-6 pt-8 border-t border-stone-200">
                <div className="space-y-2 max-w-4xl">
                  <h4 className="text-xl font-editorial font-bold text-stone-900">
                    {chrome.sec4Title}
                  </h4>
                  <p className="text-sm text-stone-700 leading-relaxed">{chrome.sec4Lead}</p>
                </div>

                {/* Architectural Flow Bar */}
                {project.flowBarItems && project.flowBarItems.length === 5 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 p-4 bg-stone-50 border border-stone-200 font-mono text-xs">
                    {project.flowBarItems.map((item) => (
                      <div
                        key={item.labelKey}
                        className={`p-3 border ${
                          item.highlight === 'dark'
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-white border-stone-200'
                        }`}
                      >
                        <div className={item.highlight === 'dark' ? 'text-stone-300' : 'text-stone-500'}>
                          {chrome[item.labelKey]}
                        </div>
                        <div
                          dir="ltr"
                          className={`font-semibold mt-1 ${
                            item.highlight === 'dark'
                              ? 'text-white'
                              : item.highlight === 'blue'
                              ? 'text-[#1E3A8A]'
                              : 'text-stone-900'
                          }`}
                        >
                          {item.formulaText}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 p-4 bg-stone-50 border border-stone-200 font-mono text-xs">
                    <div className="p-3 bg-white border border-stone-200">
                      <div className="text-stone-500">{chrome.flow1}</div>
                      <div className="font-semibold text-stone-900 mt-1">LightRAG + Neo4j 5</div>
                    </div>
                    <div className="p-3 bg-white border border-stone-200">
                      <div className="text-stone-500">{chrome.flow2}</div>
                      <div className="font-semibold text-stone-900 mt-1" dir="ltr">|ψ⟩ = Σ αᵢ|aᵢ⟩ (H, R_φ, CNOT)</div>
                    </div>
                    <div className="p-3 bg-white border border-stone-200">
                      <div className="text-stone-500">{chrome.flow3}</div>
                      <div className="font-semibold text-stone-900 mt-1" dir="ltr">Born: P(aᵢ) = |αᵢ|²</div>
                    </div>
                    <div className="p-3 bg-white border border-stone-200">
                      <div className="text-stone-500">{chrome.flow4}</div>
                      <div className="font-semibold text-[#1E3A8A] mt-1">switch-case</div>
                    </div>
                    <div className="p-3 bg-stone-900 text-white border border-stone-900">
                      <div className="text-stone-300">{chrome.flow5}</div>
                      <div className="font-semibold mt-1">{chrome.flow5Sub}</div>
                    </div>
                  </div>
                )}

                {/* Interactive Simulator Panel: HOLO-KAPU v1.0 Faz 1 OR SciPhi-Clone Born-Rule Sandbox */}
                {project.sandboxMode === 'holo-kapu' ? (
                  <div className="p-6 bg-[#FBF9F5] border border-stone-300 rounded-sm space-y-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-200">
                      <div>
                        <div className="text-xs font-mono text-[#1E3A8A] font-semibold">
                          {chrome.sandboxKicker}
                        </div>
                        <h5 className="text-lg font-editorial font-bold text-stone-900 mt-0.5">
                          {chrome.sandboxTitle}
                        </h5>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleRunHoloTransfer}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-sm transition-colors cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{chrome.runMeasurement}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleResetHoloTransfer}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-stone-700 bg-white hover:bg-stone-100 border border-stone-300 rounded-sm transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{chrome.resetButton}</span>
                        </button>
                      </div>
                    </div>

                    {/* Target Class Selector (includes Biological Exclusion Red-Line Test) */}
                    <div className="space-y-2">
                      <div className="text-xs font-mono text-stone-600">{chrome.holoTargetLabel}</div>
                      <div className="flex flex-wrap items-center gap-2">
                        {(
                          [
                            { id: 'qubit2', label: chrome.holoTargetQubit2 },
                            { id: 'qubit4', label: chrome.holoTargetQubit4 },
                            { id: 'inanimate', label: chrome.holoTargetInanimate },
                            { id: 'biological', label: chrome.holoTargetBio },
                          ] as const
                        ).map((opt) => {
                          const active = holoTargetClass === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setHoloTargetClass(opt.id);
                                setHoloRunResult(null);
                              }}
                              className={`px-3 py-1.5 text-xs rounded-sm border transition-colors cursor-pointer ${
                                active
                                  ? opt.id === 'biological'
                                    ? 'bg-red-800 text-white border-red-800 font-medium'
                                    : 'bg-stone-900 text-white border-stone-900 font-medium'
                                  : 'bg-white text-stone-700 border-stone-300 hover:border-stone-500'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      {/* Controls Column */}
                      <div className="lg:col-span-7 space-y-4">
                        <div className="p-4 bg-white border border-stone-200 space-y-4">
                          {/* Temperature T */}
                          <div className="space-y-1.5">
                            <label htmlFor="holo-temp-slider" className="flex items-center justify-between text-xs font-mono text-stone-700">
                              <span>{chrome.holoTempLabel}</span>
                              <span className="font-semibold text-stone-900 tabular-nums" dir="ltr">
                                {holoTempKelvin < 1 ? `${(holoTempKelvin * 1000).toFixed(0)} mK` : `${holoTempKelvin.toFixed(1)} K`}
                              </span>
                            </label>
                            <input
                              id="holo-temp-slider"
                              type="range"
                              min={0}
                              max={100}
                              step={1}
                              value={Math.round((Math.log10(holoTempKelvin / 0.015) / Math.log10(300 / 0.015)) * 100)}
                              onChange={(e) => {
                                const ratio = Number(e.target.value) / 100;
                                const nextK = 0.015 * Math.pow(300 / 0.015, ratio);
                                setHoloTempKelvin(Number(nextK.toFixed(4)));
                              }}
                              className="w-full accent-[#1E3A8A] cursor-pointer"
                            />
                            <div className="flex justify-between text-[11px] font-mono text-stone-400" dir="ltr">
                              <span>15 mK (Kriyojenik)</span>
                              <span>4.2 K (Sıvı He)</span>
                              <span>77 K (Sıvı N₂)</span>
                              <span>300 K (Oda)</span>
                            </div>
                          </div>

                          {/* Decoherence Noise */}
                          <div className="space-y-1.5">
                            <label htmlFor="holo-noise-slider" className="flex items-center justify-between text-xs font-mono text-stone-700">
                              <span>{chrome.holoNoiseLabel}</span>
                              <span className="font-semibold text-stone-900 tabular-nums" dir="ltr">
                                γ = {holoNoiseGamma.toFixed(2)}
                              </span>
                            </label>
                            <input
                              id="holo-noise-slider"
                              type="range"
                              min={0.01}
                              max={0.5}
                              step={0.01}
                              value={holoNoiseGamma}
                              onChange={(e) => setHoloNoiseGamma(parseFloat(e.target.value))}
                              className="w-full accent-[#1E3A8A] cursor-pointer"
                            />
                          </div>

                          {/* Entangled Bell Pairs */}
                          <div className="space-y-1.5">
                            <label htmlFor="holo-pairs-slider" className="flex items-center justify-between text-xs font-mono text-stone-700">
                              <span>{chrome.holoPairsLabel}</span>
                              <span className="font-semibold text-stone-900 tabular-nums" dir="ltr">
                                {holoBellPairs} Bell Pairs
                              </span>
                            </label>
                            <input
                              id="holo-pairs-slider"
                              type="range"
                              min={1}
                              max={16}
                              step={1}
                              value={holoBellPairs}
                              onChange={(e) => setHoloBellPairs(parseInt(e.target.value, 10))}
                              className="w-full accent-[#1E3A8A] cursor-pointer"
                            />
                          </div>

                          {/* QEC Level */}
                          <div className="space-y-1.5">
                            <div className="text-xs font-mono text-stone-700">{chrome.holoQecLabel}</div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              {[
                                { lvl: 0, label: chrome.holoQec0 },
                                { lvl: 1, label: chrome.holoQec1 },
                                { lvl: 2, label: chrome.holoQec2 },
                                { lvl: 3, label: chrome.holoQec3 },
                              ].map((q) => (
                                <button
                                  key={q.lvl}
                                  type="button"
                                  onClick={() => setHoloQecLevel(q.lvl)}
                                  className={`px-2.5 py-1.5 text-[11px] font-mono rounded-sm border transition-colors cursor-pointer ${
                                    holoQecLevel === q.lvl
                                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] font-semibold'
                                      : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
                                  }`}
                                >
                                  {q.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Live Fidelity Progress Bar */}
                        <div className="p-4 bg-white border border-stone-200 space-y-2">
                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className="text-stone-600">{chrome.holoFidelityLabel}</span>
                            <span
                              dir="ltr"
                              className={`font-semibold tabular-nums ${
                                holoPhysics.isBiological
                                  ? 'text-red-700'
                                  : holoPhysics.passesSafety
                                  ? 'text-emerald-800'
                                  : 'text-amber-800'
                              }`}
                            >
                              {holoPhysics.isBiological ? '0.00% (LOCKED)' : `${holoPhysics.fidelityPct.toFixed(2)}%`}
                            </span>
                          </div>
                          <div className="w-full h-2 bg-stone-100 overflow-hidden">
                            <div
                              className={`h-full transition-all ${
                                holoPhysics.isBiological
                                  ? 'bg-red-700'
                                  : holoPhysics.passesSafety
                                  ? 'bg-[#1E3A8A]'
                                  : 'bg-amber-600'
                              }`}
                              style={{ width: holoPhysics.isBiological ? '100%' : `${Math.min(100, holoPhysics.fidelityPct)}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Right Column: Live Holographic Telemetry & Safety Interlock */}
                      <div className="lg:col-span-5 bg-white border border-stone-200 p-5 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <div className="text-xs font-mono text-stone-500">{chrome.holoTelemetryTitle}</div>

                          {holoPhysics.isBiological ? (
                            <div className="p-3.5 bg-red-50 border border-red-300 space-y-1.5">
                              <div className="text-xs font-mono font-bold text-red-800">
                                {chrome.holoBioBlockedTitle}
                              </div>
                              <p className="text-xs text-red-900 leading-relaxed">
                                {chrome.holoBioBlockedDesc}
                              </p>
                            </div>
                          ) : holoRunResult ? (
                            <div className="space-y-3 text-sm">
                              <div className="font-mono text-xs text-stone-600 tabular-nums" dir="ltr">
                                #{holoRunResult.runCount} · Bell Key: {holoRunResult.bellBits} · U = {holoRunResult.pauliGate}
                              </div>
                              {holoRunResult.status === 'BREAKER' ? (
                                <div className="p-3.5 bg-amber-50 border border-amber-300 space-y-1">
                                  <div className="text-xs font-mono font-bold text-amber-900">
                                    {chrome.holoBreakerTitle}
                                  </div>
                                  <p className="text-xs text-amber-900 leading-relaxed">
                                    {chrome.holoBreakerDesc}
                                  </p>
                                </div>
                              ) : (
                                <div className="p-3.5 bg-[#FBF9F5] border border-stone-200 space-y-1">
                                  <div className="text-xs font-mono font-semibold text-[#1E3A8A]">
                                    {chrome.holoApprovedTitle}
                                  </div>
                                  <div className="text-xs font-mono text-stone-800" dir="ltr">
                                    F = {holoRunResult.fidelityPct.toFixed(2)}% · S_CHSH = {holoRunResult.chshS.toFixed(3)} (&gt; 2.0) · {holoPhysics.classicalBits} bit (v ≤ c)
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : (
                            <p className="text-sm text-stone-600 leading-relaxed">
                              {chrome.holoEmptyPrompt}
                            </p>
                          )}
                        </div>

                        <dl className="pt-4 border-t border-stone-200 space-y-2 text-xs font-mono">
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-stone-500">{chrome.holoBellLabel}</dt>
                            <dd className="font-semibold text-stone-900 tabular-nums" dir="ltr">
                              S = {holoPhysics.chshS.toFixed(3)}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-stone-500">{chrome.holoLandauerLabel}</dt>
                            <dd className="font-semibold text-[#1E3A8A] tabular-nums" dir="ltr">
                              {holoPhysics.landauerTotalJ.toExponential(2)} J
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-stone-500">{chrome.holoClassicalLabel}</dt>
                            <dd className="font-semibold text-stone-900 tabular-nums" dir="ltr">
                              {holoPhysics.classicalBits} bits ({holoPhysics.qubits}q)
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  </div>
                ) : activeScenario ? (
                  <div className="p-6 bg-[#FBF9F5] border border-stone-300 rounded-sm space-y-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-200">
                      <div>
                        <div className="text-xs font-mono text-[#1E3A8A] font-semibold">
                          {chrome.sandboxKicker}
                        </div>
                        <h5 className="text-lg font-editorial font-bold text-stone-900 mt-0.5">
                          {chrome.sandboxTitle}
                        </h5>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleRunBornMeasurement}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-sm transition-colors cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{chrome.runMeasurement}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleResetMeasurement}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-stone-700 bg-white hover:bg-stone-100 border border-stone-300 rounded-sm transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{chrome.resetButton}</span>
                        </button>
                      </div>
                    </div>

                    {/* Scenario selector */}
                    <div className="flex flex-wrap items-center gap-2">
                      {viewScenarios.map((sc) => {
                        const active = sc.id === activeScenario.id;
                        return (
                          <button
                            key={sc.id}
                            type="button"
                            onClick={() => {
                              setSelectedScenarioId(sc.id);
                              setLastMeasurement(null);
                            }}
                            className={`px-3 py-1.5 text-xs rounded-sm border transition-colors cursor-pointer ${
                              active
                                ? 'bg-stone-900 text-white border-stone-900 font-medium'
                                : 'bg-white text-stone-700 border-stone-300 hover:border-stone-500'
                            }`}
                          >
                            {sc.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      <div className="lg:col-span-7 space-y-4">
                        <div className="text-sm text-stone-800 bg-white p-4 border border-stone-200 space-y-2">
                          <div className="text-xs font-mono text-stone-500">
                            {activeScenario.domain} · {activeScenario.memoryNodes.join(' · ')}
                          </div>
                          <p className="font-medium text-stone-900">{activeScenario.prompt}</p>
                        </div>

                        <div className="space-y-2">
                          <label
                            htmlFor="sciphi-memory-bias"
                            className="flex items-center justify-between text-xs font-mono text-stone-700"
                          >
                            <span>{chrome.sliderLabel}</span>
                            <span className="font-semibold tabular-nums">
                              {Math.round(memoryWeightBias * 100)}%
                            </span>
                          </label>
                          <input
                            id="sciphi-memory-bias"
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={memoryWeightBias}
                            onChange={(e) => setMemoryWeightBias(parseFloat(e.target.value))}
                            className="w-full accent-[#1E3A8A] cursor-pointer"
                          />
                        </div>

                        <div className="space-y-2.5">
                          {activeScenario.candidates.map((cand, idx) => {
                            const probPct = (probabilities[idx] * 100).toFixed(1);
                            const isMeasured = lastMeasurement?.measuredIndex === idx;
                            const isRejected = cand.cpuSafetyStatus === 'REDDEDİLDİ';
                            return (
                              <div
                                key={cand.id}
                                className={`p-3.5 bg-white border rounded-sm space-y-2 transition-colors ${
                                  isMeasured ? 'border-[#1E3A8A] ring-1 ring-[#1E3A8A]' : 'border-stone-200'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-3 text-xs">
                                  <span className="font-medium text-stone-900 leading-snug">
                                    |a{idx + 1}⟩ {cand.action}
                                  </span>
                                  <span className="font-mono font-semibold text-stone-800 tabular-nums shrink-0" dir="ltr">
                                    P = {probPct}%
                                  </span>
                                </div>
                                <div className="w-full h-1.5 bg-stone-100 overflow-hidden">
                                  <div
                                    className={`h-full ${isRejected ? 'bg-red-700' : 'bg-[#1E3A8A]'}`}
                                    style={{ width: `${probPct}%` }}
                                  />
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                                  <span className={isRejected ? 'text-red-700 font-semibold' : 'text-emerald-800 font-semibold'}>
                                    CPU: {cand.cpuSafetyDisplay}
                                  </span>
                                  <span className="text-stone-500">{cand.sourceNote}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Right Column: Live Audit Readout */}
                      <div className="lg:col-span-5 bg-white border border-stone-200 p-5 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <div className="text-xs font-mono text-stone-500">
                            {chrome.auditOutputTitle}
                          </div>
                          {lastMeasurement && safeApprovedCandidate ? (
                            <div className="space-y-3 text-sm">
                              <div className="font-mono text-xs text-stone-600 tabular-nums" dir="ltr">
                                #{lastMeasurement.sampleCount} · r = {lastMeasurement.roll.toFixed(3)} · |a{lastMeasurement.measuredIndex + 1}⟩
                              </div>
                              <p className="text-xs text-stone-700 leading-relaxed">
                                {activeScenario.candidates[lastMeasurement.measuredIndex]?.cpuRuleReason}
                              </p>
                              <div className="p-3 bg-[#FBF9F5] border border-stone-200 space-y-1">
                                <div className="text-[11px] font-mono text-[#1E3A8A] font-semibold">
                                  {lastMeasurement.wasRejectedAndRerouted
                                    ? chrome.auditBlockedLabel
                                    : chrome.auditApprovedLabel}
                                </div>
                                <div className="text-sm font-medium text-stone-900">
                                  {safeApprovedCandidate.action}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <p className="text-sm text-stone-600 leading-relaxed">
                              {chrome.auditEmptyPrompt}
                            </p>
                          )}
                        </div>

                        <dl className="pt-4 border-t border-stone-200 space-y-2 text-xs font-mono">
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-stone-500">{chrome.auditSimilarityLabel}</dt>
                            <dd className="font-semibold text-stone-900 tabular-nums">{chrome.auditSimilarityValue}</dd>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-stone-500">{chrome.auditConsciousnessLabel}</dt>
                            <dd className="font-semibold text-[#1E3A8A] tabular-nums">{chrome.auditConsciousnessValue}</dd>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-stone-500">{chrome.auditWatermarkLabel}</dt>
                            <dd className="font-semibold text-stone-900">{chrome.auditWatermarkValue}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* 5 Formal Mathematical Steps */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {viewDecisionSteps.map((st) => (
                    <div key={st.step} className="p-4 border border-stone-200 bg-white space-y-2">
                      <div className="text-xs font-mono text-[#1E3A8A] font-semibold">
                        {chrome.stepPrefix} {st.step}
                      </div>
                      <h5 className="text-sm font-semibold text-stone-900 leading-snug">
                        {st.title}
                      </h5>
                      {st.formula && (
                        <div
                          dir="ltr"
                          className="text-[11px] font-mono bg-stone-50 border border-stone-200 px-2 py-1 text-stone-800 break-words"
                        >
                          {st.formula}
                        </div>
                      )}
                      <p className="text-xs text-stone-700 leading-relaxed">{st.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. Bilişsel Dijital İkiz Boru Hattı */}
              <div className="space-y-4 pt-8 border-t border-stone-200">
                <h4 className="text-xl font-editorial font-bold text-stone-900">
                  {chrome.sec5Title}
                </h4>
                <div className="divide-y divide-stone-200 border border-stone-200">
                  {viewPipelineSteps.map((step) => (
                    <div
                      key={step.step}
                      className="p-4 sm:p-5 bg-white grid grid-cols-1 md:grid-cols-12 gap-3"
                    >
                      <div className="md:col-span-3 font-semibold text-stone-900 text-sm">
                        <span className="font-mono text-xs text-[#1E3A8A] me-2">{step.step}.</span>
                        {step.title}
                      </div>
                      <p className="md:col-span-9 text-sm text-stone-700 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB MEDIA: ANIMATED SCIENTIFIC VIDEO & MULTI-LANGUAGE VOICEOVER NARRATOR */}
          {activeTab === 'media' && (
            <ProjectMediaStudio
              project={project}
              langCode={projectLangCode}
              langName={projectLangName}
              isRtl={rtlActive}
              translatedScenes={
                Array.isArray(tMedia?.scenes)
                  ? getDefaultMediaScenesForProject(project).map((orig, idx) => {
                      const trSc = (tMedia.scenes as Partial<ProjectMediaScene>[])[idx];
                      return {
                        ...orig,
                        badge: trSc?.badge || orig.badge,
                        title: trSc?.title || orig.title,
                        narration: trSc?.narration || orig.narration,
                        visualNote: trSc?.visualNote || orig.visualNote,
                      };
                    })
                  : null
              }
              translatedLabels={
                tMedia?.labels && typeof tMedia.labels === 'object'
                  ? (tMedia.labels as Partial<ProjectMediaLabels>)
                  : null
              }
              onMediaInteraction={onProjectInteraction}
            />
          )}

          {/* TAB 03: ROBOTICS REVISION, CONSCIOUSNESS AUDIT, LEGAL SHIELD & WEB DEMO */}
          {activeTab === 'robotics' && (
            <div className="space-y-10">
              {/* 6. Robotik Alt Sistem Revizyonu */}
              <div className="space-y-4">
                <div className="space-y-2 max-w-4xl">
                  <h4 className="text-xl font-editorial font-bold text-stone-900">
                    {chrome.sec6Title}
                  </h4>
                  <p className="font-academic-body text-[15px] text-stone-700 leading-relaxed">
                    {viewRoboticsIntro}
                  </p>
                </div>

                <div className="overflow-x-auto border border-stone-200">
                  <table className="w-full text-start border-collapse text-sm">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 font-mono text-xs text-stone-600">
                        <th className="py-3 px-4 font-semibold w-44 text-start">{chrome.thSubsystem}</th>
                        <th className="py-3 px-4 font-semibold text-start">{chrome.thInitialDraft}</th>
                        <th className="py-3 px-4 font-semibold text-start">{chrome.thOptimizedArch}</th>
                        <th className="py-3 px-4 font-semibold text-start">{chrome.thGain}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {viewHardwareRevisions.map((rev, idx) => (
                        <tr key={idx} className="bg-white">
                          <td className="py-3.5 px-4 font-semibold text-stone-900 align-top">
                            {rev.subsystem}
                          </td>
                          <td className="py-3.5 px-4 text-stone-600 leading-relaxed align-top">
                            {rev.initialDraftApril2026}
                          </td>
                          <td className="py-3.5 px-4 text-stone-900 font-medium leading-relaxed align-top">
                            {rev.optimizedArchitecture}
                          </td>
                          <td className="py-3.5 px-4 text-[#1E3A8A] font-medium leading-relaxed align-top">
                            {rev.gain}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 7.1 Bilinç vs. Taklit Denetim Modülü */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-8 border-t border-stone-200">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#1E3A8A] font-semibold">
                    <Cpu className="w-4 h-4" aria-hidden="true" />
                    <span>{chrome.sec71Badge}</span>
                  </div>
                  <h4 className="text-xl font-editorial font-bold text-stone-900">
                    {chrome.sec71Title}
                  </h4>
                  <p className="text-sm text-stone-700 leading-relaxed">
                    {viewConsciousnessAudit.principle}
                  </p>
                  <div className="p-4 bg-[#FBF9F5] border border-stone-200 space-y-2">
                    <div className="text-xs font-mono font-semibold text-stone-900">
                      {chrome.rubricTitle}
                    </div>
                    <p className="text-sm text-stone-700 leading-relaxed">
                      {viewConsciousnessAudit.rubric}
                    </p>
                  </div>
                  <div className="space-y-3">
                    {viewConsciousnessAudit.tools.map((tool, idx) => (
                      <div key={idx} className="p-4 bg-white border border-stone-200 space-y-1">
                        <div className="font-mono text-xs font-semibold text-[#1E3A8A]">
                          {tool.name}
                        </div>
                        <p className="text-sm text-stone-700 leading-relaxed">{tool.description}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-sm font-medium text-stone-900 pt-1">
                    {viewConsciousnessAudit.dualTransparencyOutput}
                  </p>
                </div>

                {/* 7.2 Mimariye Gömülü Hukuk ve Güvenlik Kalkanı */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#1E3A8A] font-semibold">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>{chrome.sec72Badge}</span>
                  </div>
                  <h4 className="text-xl font-editorial font-bold text-stone-900">
                    {chrome.sec72Title}
                  </h4>
                  <div className="divide-y divide-stone-200 border border-stone-200 bg-white">
                    {viewLegalShield.map((rule, idx) => (
                      <div key={idx} className="p-4 space-y-1">
                        <h5 className="text-sm font-semibold text-stone-900">{rule.title}</h5>
                        <p className="text-sm text-stone-700 leading-relaxed">{rule.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 8. Web Laboratuvarı Entegrasyonu ve 3 Dakikalık Canlı Demo Akışı */}
              <div className="space-y-5 pt-8 border-t border-stone-200">
                <div className="space-y-2 max-w-4xl">
                  <h4 className="text-xl font-editorial font-bold text-stone-900">
                    {chrome.sec8Title}
                  </h4>
                  <p className="text-sm text-stone-700 leading-relaxed">{viewWebLabIntro}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {viewDemoSteps.map((step, idx) => (
                    <div
                      key={step.timeframe}
                      className="p-4 bg-[#FBF9F5] border border-stone-200 space-y-2"
                    >
                      <div className="flex items-center justify-between font-mono text-xs text-stone-500 tabular-nums">
                        <span>{chrome.stepPrefix} 0{idx + 1}</span>
                        <span className="font-semibold text-[#1E3A8A]" dir="ltr">{step.timeframe}</span>
                      </div>
                      <h5 className="text-sm font-semibold text-stone-900">{step.title}</h5>
                      <p className="text-xs text-stone-700 leading-relaxed">{step.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Optional Section 8: Archive References (18 Sci-Phil Articles for HOLO-KAPU v1.0) */}
              {viewReferences.length > 0 && (
                <div className="space-y-4 pt-8 border-t border-stone-200">
                  <div className="space-y-1.5">
                    <h4 className="text-xl font-editorial font-bold text-stone-900">
                      {chrome.secRefTitle}
                    </h4>
                    <p className="text-sm text-stone-600">{chrome.secRefLead}</p>
                  </div>
                  <ol className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm">
                    {viewReferences.map((ref) => (
                      <li
                        key={ref.index}
                        className="flex items-start justify-between gap-3 p-3 bg-white border border-stone-200"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="font-mono text-xs font-semibold text-[#1E3A8A] tabular-nums shrink-0 mt-0.5">
                            [{ref.index}]
                          </span>
                          <span className="text-stone-800 leading-snug">{ref.title}</span>
                        </div>
                        {onSearchCorpusTopic && (
                          <button
                            type="button"
                            onClick={() => onSearchCorpusTopic(ref.searchQuery)}
                            className="text-xs font-mono text-[#1E3A8A] hover:underline inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                          >
                            <span>{chrome.searchInArchive}</span>
                            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}

          {/* TAB 04: 12-MONTH PHASES, GANTT TIMELINE, RISK MATRIX & CONTRIBUTION */}
          {activeTab === 'roadmap' && (
            <div className="space-y-10">
              {/* 9.1 Aşamalı Geliştirme Planı */}
              <div className="space-y-4">
                <h4 className="text-xl font-editorial font-bold text-stone-900">
                  {chrome.sec91Title}
                </h4>
                <div className="overflow-x-auto border border-stone-200">
                  <table className="w-full text-start border-collapse text-sm">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 font-mono text-xs text-stone-600">
                        <th className="py-3 px-4 font-semibold w-48 text-start">{chrome.thPhaseDuration}</th>
                        <th className="py-3 px-4 font-semibold text-start">{chrome.thDeliverables}</th>
                        <th className="py-3 px-4 font-semibold w-72 text-start">{chrome.thVerification}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {viewPhases.map((p, idx) => (
                        <tr key={idx} className="bg-white">
                          <td className="py-3.5 px-4 align-top">
                            <div className="font-mono text-xs font-semibold text-[#1E3A8A]">
                              {p.phase} ({p.months})
                            </div>
                            <div className="font-semibold text-stone-900 mt-1">{p.title}</div>
                          </td>
                          <td className="py-3.5 px-4 text-stone-700 leading-relaxed align-top">
                            {p.deliverables}
                          </td>
                          <td className="py-3.5 px-4 text-stone-900 font-medium leading-relaxed align-top">
                            {p.verificationCriteria}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 9.2 Zaman Çizelgesi (Gantt Tablosu) */}
              <div className="space-y-4 pt-6 border-t border-stone-200">
                <h4 className="text-xl font-editorial font-bold text-stone-900">
                  {chrome.sec92Title}
                </h4>
                <div className="overflow-x-auto border border-stone-200">
                  <table className="w-full text-start border-collapse text-xs font-mono tabular-nums">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-600">
                        <th className="py-2.5 px-4 font-semibold min-w-[260px] text-start">
                          {chrome.thWorkPackage}
                        </th>
                        {Array.from({ length: 12 }, (_, idx) => idx + 1).map((month) => (
                          <th key={month} className="py-2.5 px-2 text-center font-semibold">
                            {chrome.monthPrefix} {month}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {viewGanttRows.map((row, idx) => (
                        <tr key={idx} className="bg-white">
                          <td className="py-3 px-4 font-sans text-sm font-medium text-stone-900">
                            {row.workPackage}
                          </td>
                          {Array.from({ length: 12 }, (_, mIdx) => mIdx + 1).map((month) => {
                            const active = row.activeMonths.includes(month);
                            return (
                              <td key={month} className="py-3 px-1.5 text-center">
                                {active ? (
                                  <span
                                    aria-label={`${chrome.monthPrefix} ${month}`}
                                    className="inline-block w-full h-4 bg-[#1E3A8A] rounded-[2px]"
                                  />
                                ) : (
                                  <span className="inline-block w-full h-4 bg-stone-100 rounded-[2px]" />
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 9.3 Teknik ve Etik Risk Yönetimi */}
              <div className="space-y-4 pt-6 border-t border-stone-200">
                <h4 className="text-xl font-editorial font-bold text-stone-900">
                  {chrome.sec93Title}
                </h4>
                <div className="overflow-x-auto border border-stone-200">
                  <table className="w-full text-start border-collapse text-sm">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 font-mono text-xs text-stone-600">
                        <th className="py-3 px-4 font-semibold w-52 text-start">{chrome.thRiskArea}</th>
                        <th className="py-3 px-4 font-semibold text-start">{chrome.thRiskDef}</th>
                        <th className="py-3 px-4 font-semibold text-start">{chrome.thRiskMitigation}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {viewRisks.map((risk, idx) => (
                        <tr key={idx} className="bg-white">
                          <td className="py-3.5 px-4 font-semibold text-stone-900 align-top">
                            {risk.area}
                          </td>
                          <td className="py-3.5 px-4 text-stone-700 leading-relaxed align-top">
                            {risk.definition}
                          </td>
                          <td className="py-3.5 px-4 text-stone-900 leading-relaxed align-top">
                            {risk.mitigationPlanB}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 10. Beklenen Bilimsel ve Toplumsal Katkı */}
              <div className="p-6 bg-[#FBF9F5] border border-stone-200 space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono text-[#1E3A8A] font-semibold">
                  <Layers className="w-4 h-4" aria-hidden="true" />
                  <span>{chrome.sec10Badge}</span>
                </div>
                <h4 className="text-xl font-editorial font-bold text-stone-900">
                  {chrome.sec10Title}
                </h4>
                <p className="font-academic-body text-[15px] text-stone-800 leading-relaxed max-w-4xl">
                  {viewExpectedContribution}
                </p>
              </div>
            </div>
          )}

          {/* TAB 05: ORIGINAL EMBEDDED 11-PAGE PDF VIEWER */}
          {activeTab === 'pdf' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-lg font-editorial font-bold text-stone-900">
                    {chrome.pdfHeading}
                  </h4>
                  <p className="text-xs font-mono text-stone-600 mt-0.5">
                    {project.pdfFileName} · {project.author}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={project.pdfPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-medium text-stone-800 bg-white hover:bg-stone-100 border border-stone-300 rounded-sm"
                  >
                    <span>{chrome.pdfOpenNewTab}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#1E3A8A]" aria-hidden="true" />
                  </a>
                  <a
                    href={project.pdfPath}
                    download={project.pdfFileName}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-sm"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{chrome.pdfDownloadShort}</span>
                  </a>
                </div>
              </div>

              <div className="border border-stone-300 bg-stone-100 h-[760px] flex flex-col">
                <object
                  data={`${project.pdfPath}#view=FitH`}
                  type="application/pdf"
                  className="w-full flex-1 min-h-0"
                  aria-label={`${project.shortName} PDF`}
                >
                  <iframe
                    src={`${project.pdfPath}#view=FitH`}
                    title={`${project.shortName} PDF`}
                    className="w-full h-full border-0"
                  >
                    <div className="p-8 text-center space-y-3 text-sm text-stone-700">
                      <a
                        href={project.pdfPath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] rounded-sm"
                      >
                        <span>{chrome.pdfOpenNewTab}</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </iframe>
                </object>
              </div>
            </div>
          )}
        </div>
      </article>
    </section>
  );
};
