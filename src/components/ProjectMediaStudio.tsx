import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Subtitles,
  Video,
  Volume2,
  VolumeX,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type { ResearchProject } from '../data/projectsData';

export interface ProjectMediaScene {
  id: string;
  badge: string;
  title: string;
  formula: string;
  narration: string;
  visualNote: string;
}

export interface ProjectMediaLabels {
  studioKicker: string;
  studioHeading: string;
  studioLead: string;
  videoTabTitle: string;
  narratorTabTitle: string;
  playVideo: string;
  pauseVideo: string;
  restartVideo: string;
  downloadWebm: string;
  recordingWebm: string;
  subtitlesOn: string;
  subtitlesOff: string;
  voiceSyncOn: string;
  voiceSyncOff: string;
  fullscreenBtn: string;
  narratorPlayAll: string;
  narratorStop: string;
  narratorNeuralBtn: string;
  narratorSpeedLabel: string;
  narratorVoiceLabel: string;
  narratorAutoVoice: string;
  scenePrefix: string;
  activeLanguageLabel: string;
}

export const DEFAULT_PROJECT_MEDIA_LABELS: ProjectMediaLabels = {
  studioKicker: 'Çok Dilli Proje Video & Seslendirme Stüdyosu',
  studioHeading: 'İnteraktif Bilimsel Proje Videosu ve Evrensel Seslendirici',
  studioLead:
    'Her proje için 5 sahneli hareketli bilimsel video animasyonu ve seçtiğiniz herhangi bir dilde senkronize sesli anlatım.',
  videoTabTitle: 'Hareketli Bilimsel Proje Videosu (HTML5 Canvas · 60 FPS)',
  narratorTabTitle: 'Çok Dilli Seslendirici (Tarayıcı + Neural TTS)',
  playVideo: 'Videoyu Oynat',
  pauseVideo: 'Duraklat',
  restartVideo: 'Başa Sar',
  downloadWebm: 'Video İndir (.webm)',
  recordingWebm: 'Kaydediliyor…',
  subtitlesOn: 'Altyazı Açık',
  subtitlesOff: 'Altyazı Kapalı',
  voiceSyncOn: 'Sesli Anlatım Açık',
  voiceSyncOff: 'Sessiz Mod',
  fullscreenBtn: 'Tam Ekran',
  narratorPlayAll: 'Projeyi Baştan Sona Dinle',
  narratorStop: 'Durdur',
  narratorNeuralBtn: 'Neural Stüdyo Sesi ile Dinle',
  narratorSpeedLabel: 'Okuma Hızı',
  narratorVoiceLabel: 'Ses Profili',
  narratorAutoVoice: 'Otomatik Dil Sesi',
  scenePrefix: 'Sahne',
  activeLanguageLabel: 'Aktif Yayın Dili',
};

export function getDefaultMediaScenesForProject(project: ResearchProject): ProjectMediaScene[] {
  if (project.id === 'holo-kapu') {
    return [
      {
        id: 'hk-1',
        badge: '01 · Paradigma',
        title: 'Uzay-Zaman İllüzyonu ve HOLO-KAPU v1.0',
        formula: 'ER = EPR · Bilgi-Öncelikli Adres Güncellemesi',
        narration:
          'Sci-Phil Işınlanma Protokolü HOLO-KAPU v1.0, ışınlanmayı fiziksel kütle fırlatma problemi yerine kuantum dolanıklılık ve holografik veri adresleme temelli dört aşamalı bir bilgi-enerji güncellemesi olarak tasarlar.',
        visualNote: 'Kaynak Oda (A) ↔ Bükülmüş Uzay-Zaman Ağı ↔ Hedef Oda (B)',
      },
      {
        id: 'hk-2',
        badge: '02 · Dolanıklık Köprüsü',
        title: 'ER = EPR Kanalı ve Bell Durum Paylaşımı',
        formula: '|Φ⁺⟩_AB = (|00⟩_AB + |11⟩_AB) / √2 · ≥ 2 bit/kübit',
        narration:
          'Kaynak ve hedef düğümleri arasında paylaşılan maksimum dolanık Bell çiftleri mikroskobik köprü görevi görür. Özel görelilik ve nedensellik kurallarını korumak için en az iki klasik bitlik Bell ölçüm anahtarı ışık hızı sınırında iletilir.',
        visualNote: 'Bell Çifti Paylaşımı + Klasik Doğrulama Kanalı (v ≤ c)',
      },
      {
        id: 'hk-3',
        badge: '03 · Holografik Kod',
        title: 'Higgs–Enerji Bütçesi ve Kopyalamama İlkesi',
        formula: 'E = mc² ⇒ 1 kg ≈ 9 × 10¹⁶ J · No-Cloning Theorem',
        narration:
          'Bir kilogram kütlenin tam enerji karşılığı dokuz çarpı on üzeri on altı Joule düzeyindedir. HOLO-KAPU, kütleyi taşımak yerine iki boyutlu sınır yüzeyindeki holografik durum kodunu aktarır ve hedef düğümdeki yerel enerji havuzuyla yapıyı yeniden örer.',
        visualNote: '3B Yapı → 2B Holografik İşaretçi → Yerel Havuzda Yeniden İnşa',
      },
      {
        id: 'hk-4',
        badge: '04 · Kriyojenik Kalkan',
        title: 'Gözlemci Kalkanı ve Landauer Entropi Maliyeti',
        formula: 'Ĥ|Ψ⟩ = 0  |  E_min = k_B · T · ln 2',
        narration:
          'Çevresel eşevrelilik kaybını bastırmak için aktarım hacmi mutlak sıfıra yakın kriyojenik vakum silindirinde yalıtılır. Dönüşüm ısısı ve entropi artığı karadelik olay ufku mantığıyla soğutma tamponlarına tahliye edilir.',
        visualNote: '15 mK Kriyojenik Vakum + Eşmerkezli Süperiletken Halkalar',
      },
      {
        id: 'hk-5',
        badge: '05 · Etik Kırmızı Çizgi',
        title: 'Biyolojik Dışlama Kuralı ve 4 Fazlı Yol Haritası',
        formula: 'Faz 1 (Dijital Simülatör) → Faz 2 (Bulut QPU) → Faz 3–4',
        narration:
          'Özdeşlik paradoksu nedeniyle canlı organizmalar ve bilinçli varlıklar tüm fazlarda kesin olarak kapsam dışındadır. Proje; bugün çalıştırılabilen Faz 1 dijital simülatörü ve Faz 2 bulut kuantum deneyleriyle doğrulanabilir açık bir Ar-Ge çerçevesi sunar.',
        visualNote: 'Biyolojik Dışlama Kilidi + 4 Fazlı Ar-Ge Doğrulama Planı',
      },
    ];
  }

  return [
    {
      id: 'sc-1',
      badge: '01 · Bilimsel Sınır',
      title: 'SciPhi-Clone: Etik ve Ölçülebilir Dijital Klonlama',
      formula: 'Biyolojik: Yasak · WBE: 86B Nöron · Dijital Klon: ~%85',
      narration:
        'SciPhi-Clone, biyolojik üreme klonlamasını ve yıkıcı tam beyin emülasyonunu kapsam dışında bırakır. Açık rızalı, yasal, KVKK ve AB Yapay Zekâ Yasası uyumlu, ölçülebilir bir bilişsel ve yardımcı robotik dijital klonlama mimarisi sunar.',
      visualNote: '3 Klonlama Paradigması → Yalnızca Etik & Uygulanabilir Hedef',
    },
    {
      id: 'sc-2',
      badge: '02 · 4 Katmanlı Mimari',
      title: 'Kafa CPU, Gövde Davranış Diski, NV-QPU ve Robot Beden',
      formula: 'CPU + LightRAG/Neo4j 5 + Elmas NV-QPU (293 K) + MuJoCo',
      narration:
        'Sistem dört bütünleşik katmandan oluşur: En yüksek öncelikli güvenlik orkestratörü Kafa CPU, LightRAG ve Neo4j 5 tabanlı Gövde Davranış Diski, oda sıcaklığında çalışan elmas NV-merkezi uyumlu QPU örnekleyicisi ve MuJoCo WASM ile LeRobot ROS 2 motor icra hattı.',
      visualNote: 'Dört Katmanlı Modüler Hibrit Bilişsel-Robotik Akış',
    },
    {
      id: 'sc-3',
      badge: '03 · Hibrit Karar Motoru',
      title: 'Born Kuralı Çöküşü ve Öncelikli CPU switch-case Süzgeci',
      formula: '|ψ⟩ = ∑ αᵢ|aᵢ⟩  →  P(aᵢ) = |αᵢ|²  →  CPU switch-case',
      narration:
        'Aday eylemler kuantum süperpozisyonunda kodlanır ve bireysel değer grafiğiyle modüle edilir. Ölçüm anında Born kuralıyla seçilen aday, Kafa CPU switch-case güvenlik filtresinden geçmeden hiçbir fiziksel veya dilsel eyleme dönüşemez.',
      visualNote: 'Kuantum Süperpozisyon → Born Çöküşü → Deterministik Güvenlik Kilidi',
    },
    {
      id: 'sc-4',
      badge: '04 · EEG-BCI & Şeffaflık',
      title: 'Yerel EEG-BCI Yardımcı Robotik ve Bilinç vs. Taklit Denetimi',
      formula: 'Fenomenal Bilinç: 0 / Yapay Benzetim · Ham EEG Bulut: %0',
      narration:
        'Sensör maliyeti yüzde doksandan fazla optimize edilerek yerel açık kaynak EEG-BCI ve paylaşımlı otonomiyle hareket kısıtlı bireylere güvenli destek sağlanır. Butlin on dört gösterge denetimi her yanıtta fenomenal bilinç yokluğunu şeffafça bildirir.',
      visualNote: 'Yerel Cihaz İçi EEG-BCI + Butlin 2025 Şeffaflık Karnesi',
    },
    {
      id: 'sc-5',
      badge: '05 · 12 Aylık Plan',
      title: '3 Fazlı Açık Bilim Yol Haritası ve JOSS Yayını',
      formula: 'Faz 1 (Ay 1–3) → Faz 2 (Ay 4–8) → Faz 3 (Ay 9–12 · v1.0)',
      narration:
        'On iki aylık geliştirme planı; Faz 1 tarayıcı laboratuvarı ve Zenodo DOI kaydıyla başlar, Faz 2 çift-kör gönüllü doğrulaması ve LeRobot kol köprüsüyle ilerler, Faz 3 açık kaynak v1.0 sürümü ve JOSS hakemli makalesiyle tamamlanır.',
      visualNote: '12 Aylık 3 Fazlı Milestone & Açık Kaynak Yayın Takvimi',
    },
  ];
}

const BCP47_MAP: Record<string, string> = {
  tr: 'tr-TR',
  en: 'en-US',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES',
  it: 'it-IT',
  pt: 'pt-BR',
  ru: 'ru-RU',
  ar: 'ar-SA',
  zh: 'zh-CN',
  'zh-tw': 'zh-TW',
  ja: 'ja-JP',
  ko: 'ko-KR',
  hi: 'hi-IN',
  nl: 'nl-NL',
  sv: 'sv-SE',
  pl: 'pl-PL',
  uk: 'uk-UA',
  el: 'el-GR',
  cs: 'cs-CZ',
  ro: 'ro-RO',
  hu: 'hu-HU',
  fi: 'fi-FI',
  da: 'da-DK',
  no: 'nb-NO',
  bg: 'bg-BG',
  hr: 'hr-HR',
  sr: 'sr-RS',
  sk: 'sk-SK',
  sl: 'sl-SI',
  fa: 'fa-IR',
  ur: 'ur-PK',
  bn: 'bn-BD',
  ta: 'ta-IN',
  te: 'te-IN',
  vi: 'vi-VN',
  th: 'th-TH',
  id: 'id-ID',
  ms: 'ms-MY',
  az: 'az-AZ',
  kk: 'kk-KZ',
  uz: 'uz-UZ',
  sw: 'sw-KE',
  ca: 'ca-ES',
  eu: 'eu-ES',
  eo: 'eo',
};

function resolveBcp47(langCode: string): string {
  const clean = langCode.trim().toLowerCase();
  if (BCP47_MAP[clean]) return BCP47_MAP[clean];
  if (/^[a-z]{2}(-[a-z]{2})?$/i.test(clean)) return clean;
  return 'en-US';
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

interface ProjectMediaStudioProps {
  project: ResearchProject;
  langCode: string;
  langName: string;
  isRtl: boolean;
  translatedScenes?: ProjectMediaScene[] | null;
  translatedLabels?: Partial<ProjectMediaLabels> | null;
  onMediaInteraction?: (summary: string) => void;
}

const SCENE_DURATION_SEC = 14;

export const ProjectMediaStudio: React.FC<ProjectMediaStudioProps> = ({
  project,
  langCode,
  langName,
  isRtl,
  translatedScenes,
  translatedLabels,
  onMediaInteraction,
}) => {
  const labels: ProjectMediaLabels = useMemo(
    () => ({ ...DEFAULT_PROJECT_MEDIA_LABELS, ...(translatedLabels || {}) }),
    [translatedLabels]
  );

  const defaultScenes = useMemo(() => getDefaultMediaScenesForProject(project), [project]);
  const scenes: ProjectMediaScene[] = useMemo(() => {
    if (Array.isArray(translatedScenes) && translatedScenes.length === defaultScenes.length) {
      return defaultScenes.map((orig, idx) => ({
        id: orig.id,
        badge: translatedScenes[idx]?.badge || orig.badge,
        title: translatedScenes[idx]?.title || orig.title,
        formula: orig.formula,
        narration: translatedScenes[idx]?.narration || orig.narration,
        visualNote: translatedScenes[idx]?.visualNote || orig.visualNote,
      }));
    }
    return defaultScenes;
  }, [defaultScenes, translatedScenes]);

  const totalDurationSec = scenes.length * SCENE_DURATION_SEC;

  // Video state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);
  const [voiceSyncEnabled, setVoiceSyncEnabled] = useState<boolean>(true);
  const [isRecordingWebm, setIsRecordingWebm] = useState<boolean>(false);
  const lastSpokenSceneRef = useRef<number>(-1);

  // Audio Narrator state
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>('auto');
  const [isNarrating, setIsNarrating] = useState<boolean>(false);
  const [activeNarratedSceneIdx, setActiveNarratedSceneIdx] = useState<number>(0);
  const [isLoadingNeuralAudio, setIsLoadingNeuralAudio] = useState<boolean>(false);
  const [neuralError, setNeuralError] = useState<string | null>(null);
  const neuralAudioRef = useRef<HTMLAudioElement | null>(null);

  const currentSceneIdx = Math.min(
    scenes.length - 1,
    Math.max(0, Math.floor(elapsedSec / SCENE_DURATION_SEC))
  );
  const currentScene = scenes[currentSceneIdx] || scenes[0];

  // Reset playback when switching projects
  useEffect(() => {
    setIsPlaying(false);
    setElapsedSec(0);
    setActiveNarratedSceneIdx(0);
    lastSpokenSceneRef.current = -1;
    setNeuralError(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (neuralAudioRef.current) {
      neuralAudioRef.current.pause();
      neuralAudioRef.current = null;
    }
    setIsNarrating(false);
  }, [project.id]);

  // Load browser SpeechSynthesis voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setAvailableVoices(list);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Stop speech cleanly on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (neuralAudioRef.current) {
        neuralAudioRef.current.pause();
      }
    };
  }, []);

  const pickBestVoice = useCallback(
    (code: string): SpeechSynthesisVoice | null => {
      if (availableVoices.length === 0) return null;
      if (selectedVoiceUri !== 'auto') {
        const chosen = availableVoices.find((v) => v.voiceURI === selectedVoiceUri);
        if (chosen) return chosen;
      }
      const bcp = resolveBcp47(code).toLowerCase();
      const base = bcp.split('-')[0];
      return (
        availableVoices.find((v) => v.lang.toLowerCase() === bcp) ||
        availableVoices.find((v) => v.lang.toLowerCase().startsWith(`${base}-`)) ||
        availableVoices.find((v) => v.lang.toLowerCase() === base) ||
        null
      );
    },
    [availableVoices, selectedVoiceUri]
  );

  const stopAllSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (neuralAudioRef.current) {
      neuralAudioRef.current.pause();
      neuralAudioRef.current = null;
    }
    setIsNarrating(false);
  }, []);

  const playNeuralTtsText = useCallback(
    async (text: string, onDone?: () => void) => {
      setIsLoadingNeuralAudio(true);
      setNeuralError(null);
      try {
        const res = await fetch('/api/ai/project-tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            targetLanguage: langCode,
            targetLanguageName: langName,
          }),
        });
        const data = await res.json();
        if (!res.ok || !Array.isArray(data?.audioChunks) || data.audioChunks.length === 0) {
          throw new Error(data?.error || 'Neural TTS ses akışı alınamadı.');
        }

        setIsLoadingNeuralAudio(false);
        setIsNarrating(true);
        const chunks: string[] = data.audioChunks;
        let idx = 0;

        const playNextChunk = () => {
          if (idx >= chunks.length) {
            setIsNarrating(false);
            onDone?.();
            return;
          }
          const audio = new Audio(`data:audio/mpeg;base64,${chunks[idx]}`);
          audio.playbackRate = speechRate;
          neuralAudioRef.current = audio;
          audio.onended = () => {
            idx += 1;
            playNextChunk();
          };
          audio.onerror = () => {
            setIsNarrating(false);
            setNeuralError('Ses çalma sırasında hata oluştu.');
          };
          void audio.play().catch(() => {
            setIsNarrating(false);
          });
        };
        playNextChunk();
      } catch (err: any) {
        setIsLoadingNeuralAudio(false);
        setIsNarrating(false);
        setNeuralError(err?.message || 'Neural TTS sunucu yanıtı alınamadı.');
      }
    },
    [langCode, langName, speechRate]
  );

  const speakSingleScene = useCallback(
    (sceneIndex: number, chainNext = false) => {
      const sc = scenes[sceneIndex];
      if (!sc) return;
      stopAllSpeech();
      setActiveNarratedSceneIdx(sceneIndex);
      const spokenText = `${sc.title}. ${sc.narration}`;

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const matchedVoice = pickBestVoice(langCode);
        // If browser has a matching native voice for this language, use instant Web Speech API;
        // otherwise use server-side Neural TTS so ANY language works authentically!
        if (matchedVoice || langCode === 'tr' || langCode === 'en') {
          const utter = new SpeechSynthesisUtterance(spokenText);
          utter.lang = resolveBcp47(langCode);
          if (matchedVoice) utter.voice = matchedVoice;
          utter.rate = speechRate;
          utter.pitch = 1.0;
          utter.onstart = () => setIsNarrating(true);
          utter.onend = () => {
            if (chainNext && sceneIndex + 1 < scenes.length) {
              speakSingleScene(sceneIndex + 1, true);
            } else {
              setIsNarrating(false);
            }
          };
          utter.onerror = () => setIsNarrating(false);
          window.speechSynthesis.speak(utter);
          return;
        }
      }

      // Automatic Neural TTS fallback for languages without local OS voices
      void playNeuralTtsText(spokenText, () => {
        if (chainNext && sceneIndex + 1 < scenes.length) {
          speakSingleScene(sceneIndex + 1, true);
        }
      });
    },
    [scenes, stopAllSpeech, pickBestVoice, langCode, speechRate, playNeuralTtsText]
  );

  // Playback timer loop
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let prevTs = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - prevTs) / 1000);
      prevTs = now;
      setElapsedSec((prev) => {
        const next = prev + dt;
        if (next >= totalDurationSec) {
          setIsPlaying(false);
          return totalDurationSec;
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, totalDurationSec]);

  // Synchronized voiceover per video scene when playing
  useEffect(() => {
    if (!isPlaying || !voiceSyncEnabled) {
      if (!isPlaying && lastSpokenSceneRef.current !== -1) {
        lastSpokenSceneRef.current = -1;
      }
      return;
    }
    if (lastSpokenSceneRef.current !== currentSceneIdx) {
      lastSpokenSceneRef.current = currentSceneIdx;
      speakSingleScene(currentSceneIdx, false);
    }
  }, [isPlaying, voiceSyncEnabled, currentSceneIdx, speakSingleScene]);

  // Real-time 60fps HTML5 Canvas scientific visualization engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;

    const drawFrame = (timestamp: number) => {
      const W = canvas.width;
      const H = canvas.height;
      const t = timestamp / 1000;
      const sceneLocalProgress = (elapsedSec % SCENE_DURATION_SEC) / SCENE_DURATION_SEC;

      // Deep archival observatory navy background
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#0B1220');
      grad.addColorStop(0.55, '#111C33');
      grad.addColorStop(1, '#0A0F1A');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle precision architectural grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < W; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Top metadata header bar inside video frame
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(0, 0, W, 56);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.beginPath();
      ctx.moveTo(0, 56);
      ctx.lineTo(W, 56);
      ctx.stroke();

      ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = '#93C5FD';
      ctx.textAlign = 'left';
      ctx.fillText(`${project.orderLabel.toUpperCase()} · ${project.shortName}`, 28, 33);

      ctx.fillStyle = '#FDE68A';
      ctx.textAlign = 'right';
      ctx.fillText(
        `${currentScene.badge}  |  ${langCode.toUpperCase()}  |  ${Math.floor(elapsedSec)}s / ${totalDurationSec}s`,
        W - 28,
        33
      );

      // Center bespoke animated scientific diagram per project & scene
      const cx = W / 2;
      const cy = H * 0.45;

      if (project.id === 'holo-kapu') {
        // HOLO-KAPU v1.0 scientific animations
        if (currentSceneIdx === 0 || currentSceneIdx === 1) {
          // Curved spacetime mesh + Source Chamber (A) <-> ER=EPR Wormhole <-> Target Chamber (B)
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
          ctx.lineWidth = 1.2;
          for (let i = -4; i <= 4; i++) {
            ctx.beginPath();
            for (let x = 110; x <= W - 110; x += 12) {
              const norm = (x - cx) / 260;
              const dip = Math.exp(-norm * norm * 2.2) * (48 + Math.sin(t * 2 + i) * 6);
              const y = cy + i * 18 + dip * (i >= 0 ? -0.4 : 0.4);
              if (x === 110) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }

          // Source & Target Cryogenic Chambers
          const chambers = [
            { x: 165, label: 'NODE A (SOURCE)', color: '#F59E0B' },
            { x: W - 165, label: 'NODE B (TARGET)', color: '#38BDF8' },
          ];
          for (const ch of chambers) {
            ctx.strokeStyle = ch.color;
            ctx.lineWidth = 2;
            ctx.strokeRect(ch.x - 52, cy - 68, 104, 136);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
            ctx.fillRect(ch.x - 50, cy - 66, 100, 132);
            ctx.font = '600 11px ui-monospace, monospace';
            ctx.fillStyle = ch.color;
            ctx.textAlign = 'center';
            ctx.fillText(ch.label, ch.x, cy + 88);
          }

          // Animated entangled wave filaments across ER=EPR bridge
          for (let k = 0; k < 5; k++) {
            ctx.beginPath();
            ctx.strokeStyle = k % 2 === 0 ? 'rgba(251, 191, 36, 0.75)' : 'rgba(56, 189, 248, 0.8)';
            ctx.lineWidth = 2;
            for (let x = 217; x <= W - 217; x += 6) {
              const p = (x - 217) / (W - 434);
              const pinch = 0.25 + 0.75 * Math.abs(p - 0.5) * 2;
              const y = cy + Math.sin(p * 12 - t * 4 + k * 1.1) * 34 * pinch;
              if (x === 217) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }

          // Traveling classical 2-bit/qubit verification pulse (v <= c)
          const pulseX = 217 + ((t * 140) % (W - 434));
          ctx.beginPath();
          ctx.arc(pulseX, cy, 7, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.font = '600 11px ui-monospace, monospace';
          ctx.fillStyle = '#E0F2FE';
          ctx.textAlign = 'center';
          ctx.fillText('ER = EPR  |  |Φ⁺⟩_AB  |  2-bit Classical Sync (v ≤ c)', cx, cy - 92);
        } else if (currentSceneIdx === 2) {
          // 3D Polyhedron -> 2D Holographic Boundary Bits -> Reassembly
          const r = 64;
          const leftX = 250;
          const rightX = W - 250;
          ctx.save();
          ctx.translate(leftX, cy);
          ctx.rotate(t * 0.6);
          ctx.strokeStyle = '#FBBF24';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.restore();

          // Holographic boundary bit stream
          for (let i = 0; i < 18; i++) {
            const prog = ((t * 0.45 + i * 0.08) % 1);
            const bx = leftX + 75 + prog * (rightX - leftX - 150);
            const by = cy + Math.sin(prog * Math.PI * 3 + i) * 36;
            ctx.fillStyle = i % 2 === 0 ? '#38BDF8' : '#FDE68A';
            ctx.font = '600 12px ui-monospace, monospace';
            ctx.fillText(i % 2 === 0 ? '1' : '0', bx, by);
          }

          ctx.save();
          ctx.translate(rightX, cy);
          ctx.rotate(-t * 0.6);
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.restore();

          ctx.textAlign = 'center';
          ctx.font = '600 12px ui-monospace, monospace';
          ctx.fillStyle = '#93C5FD';
          ctx.fillText('3B KÜTLE → 2B HOLOGRAFİK İŞARETÇİ → YEREL HAVUZ SENTEZİ', cx, cy - 95);
        } else if (currentSceneIdx === 3) {
          // Concentric Cryogenic Superconducting Rings (15 mK) + Landauer Entropy Sink
          for (let ring = 1; ring <= 4; ring++) {
            const rad = 28 + ring * 26;
            ctx.beginPath();
            ctx.strokeStyle = ring % 2 === 0 ? 'rgba(56, 189, 248, 0.7)' : 'rgba(251, 191, 36, 0.65)';
            ctx.lineWidth = 3;
            ctx.setLineDash([16, 8]);
            ctx.lineDashOffset = (ring % 2 === 0 ? 1 : -1) * t * 35;
            ctx.arc(cx, cy, rad, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(cx, cy, 24 + Math.sin(t * 3) * 3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.fill();
          ctx.font = '700 12px ui-monospace, monospace';
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.fillText('15 mK', cx, cy + 4);
          ctx.fillStyle = '#93C5FD';
          ctx.fillText('KRİYOJENİK GÖZLEMCİ KALKANI · E_min = k_B·T·ln 2', cx, cy - 115);
        } else {
          // Ethical Red-Line Biological Exclusion Shield + 4-Phase Roadmap
          const phases = ['FAZ 1\n0–6 Ay', 'FAZ 2\n6–18 Ay', 'FAZ 3\n18–36 Ay', 'FAZ 4\nUzun Vade'];
          const startX = 155;
          const gap = (W - 310) / 3;
          phases.forEach((lbl, idx) => {
            const px = startX + idx * gap;
            const activePulse = Math.sin(t * 2.5 - idx * 0.9) > 0;
            ctx.fillStyle = activePulse ? 'rgba(30, 58, 138, 0.9)' : 'rgba(15, 23, 42, 0.85)';
            ctx.strokeStyle = idx < 2 ? '#38BDF8' : '#F59E0B';
            ctx.lineWidth = 2;
            ctx.fillRect(px - 68, cy - 42, 136, 76);
            ctx.strokeRect(px - 68, cy - 42, 136, 76);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '700 13px ui-monospace, monospace';
            ctx.textAlign = 'center';
            const [l1, l2] = lbl.split('\n');
            ctx.fillText(l1, px, cy - 8);
            ctx.font = '500 11px ui-monospace, monospace';
            ctx.fillStyle = '#CBD5E1';
            ctx.fillText(l2, px, cy + 14);
          });
          ctx.fillStyle = '#FCA5A5';
          ctx.font = '700 12px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('ETİK KIRMIZI ÇİZGİ: BİYOLOJİK DIŞLAMA KURALI AKTİF (CANLILAR KAPSAM DIŞI)', cx, cy - 84);
        }
      } else {
        // SciPhi-Clone scientific animations
        if (currentSceneIdx === 0 || currentSceneIdx === 1) {
          // 4-Layer Architecture Stack with Animated Data Packets
          const layers = [
            { label: 'L1 · KAFA CPU (Öncelikli switch-case Güvenlik)', color: '#38BDF8' },
            { label: 'L2 · GÖVDE DAVRANIŞ DİSKİ (LightRAG + Neo4j 5)', color: '#818CF8' },
            { label: 'L3 · GÖVDE QPU (Elmas NV-Merkezi · 293 K · OpenQASM)', color: '#FBBF24' },
            { label: 'L4 · ROBOT BEDEN (MuJoCo WASM + LeRobot / ROS 2)', color: '#34D399' },
          ];
          layers.forEach((lay, i) => {
            const bx = 170;
            const bw = W - 340;
            const by = 92 + i * 56;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.fillRect(bx, by, bw, 42);
            ctx.strokeStyle = lay.color;
            ctx.lineWidth = 2;
            ctx.strokeRect(bx, by, bw, 42);
            ctx.fillStyle = '#F8FAFC';
            ctx.font = '600 13px ui-monospace, monospace';
            ctx.textAlign = 'left';
            ctx.fillText(lay.label, bx + 18, by + 26);

            // Traveling signal packet along layer border
            const pktX = bx + 10 + (((t * 140 + i * 90) % (bw - 20)));
            ctx.beginPath();
            ctx.arc(pktX, by + 21, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = lay.color;
            ctx.fill();
          });
        } else if (currentSceneIdx === 2) {
          // Born Rule Quantum Amplitude Bars + CPU switch-case filter
          const bars = [
            { label: '|a₁⟩ SAFE_ASSIST', amp: 0.78 + Math.sin(t * 2) * 0.05, ok: true },
            { label: '|a₂⟩ CONFIRM_INTENT', amp: 0.56 + Math.cos(t * 2) * 0.05, ok: true },
            { label: '|a₃⟩ UNSAFE_RAW_EEG', amp: 0.25, ok: false },
          ];
          const totalSq = bars.reduce((s, b) => s + b.amp * b.amp, 0);
          bars.forEach((b, i) => {
            const prob = (b.amp * b.amp) / totalSq;
            const bx = 180;
            const by = 115 + i * 68;
            const maxW = W - 430;
            ctx.fillStyle = '#E2E8F0';
            ctx.font = '600 12px ui-monospace, monospace';
            ctx.textAlign = 'left';
            ctx.fillText(b.label, bx, by - 8);
            ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
            ctx.fillRect(bx, by, maxW, 24);
            ctx.fillStyle = b.ok ? '#38BDF8' : '#EF4444';
            ctx.fillRect(bx, by, maxW * prob, 24);
            ctx.fillStyle = b.ok ? '#6EE7B7' : '#FCA5A5';
            ctx.fillText(
              `P = ${(prob * 100).toFixed(1)}%  ·  ${b.ok ? 'CPU: ONAYLANDI' : 'CPU: REDDEDİLDİ'}`,
              bx + maxW + 14,
              by + 16
            );
          });
        } else if (currentSceneIdx === 3) {
          // Multi-channel Local EEG-BCI Waveforms + Consciousness=0 Dial
          const waveColors = ['#38BDF8', '#A78BFA', '#34D399'];
          waveColors.forEach((col, ch) => {
            ctx.beginPath();
            ctx.strokeStyle = col;
            ctx.lineWidth = 2;
            const baseY = 120 + ch * 58;
            for (let x = 120; x <= 560; x += 4) {
              const y =
                baseY +
                Math.sin(x * 0.03 + t * (4 + ch)) * 16 +
                Math.cos(x * 0.07 - t * 3) * 7;
              if (x === 120) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          });

          // Right Transparency Dial
          const dx = W - 210;
          ctx.beginPath();
          ctx.arc(dx, cy, 72, 0, Math.PI * 2);
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.font = '700 22px ui-monospace, monospace';
          ctx.fillText('0 / 14', dx, cy - 4);
          ctx.font = '600 11px ui-monospace, monospace';
          ctx.fillStyle = '#93C5FD';
          ctx.fillText('BİLİNÇ KANITI: 0', dx, cy + 20);
          ctx.fillStyle = '#6EE7B7';
          ctx.fillText('HAM EEG BULUT: %0', dx, cy + 38);
        } else {
          // 12-Month 3-Phase Roadmap
          const milestones = [
            { title: 'FAZ 1 · Ay 1–3', sub: 'MVP · LightRAG · OpenQASM · DOI' },
            { title: 'FAZ 2 · Ay 4–8', sub: '20–50 Gönüllü · EEG-BCI · LeRobot' },
            { title: 'FAZ 3 · Ay 9–12', sub: 'v1.0 Sürüm · KVKK · JOSS Yayın' },
          ];
          milestones.forEach((m, i) => {
            const mx = 140 + i * 245;
            const glow = Math.floor(t) % 3 === i;
            ctx.fillStyle = glow ? 'rgba(30, 58, 138, 0.9)' : 'rgba(15, 23, 42, 0.85)';
            ctx.strokeStyle = glow ? '#FBBF24' : '#38BDF8';
            ctx.lineWidth = 2;
            ctx.fillRect(mx, cy - 48, 220, 92);
            ctx.strokeRect(mx, cy - 48, 220, 92);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '700 13px ui-monospace, monospace';
            ctx.textAlign = 'center';
            ctx.fillText(m.title, mx + 110, cy - 12);
            ctx.fillStyle = '#CBD5E1';
            ctx.font = '500 11px ui-monospace, monospace';
            ctx.fillText(m.sub, mx + 110, cy + 16);
          });
        }
      }

      // Formula pill bar
      ctx.fillStyle = 'rgba(30, 58, 138, 0.85)';
      ctx.fillRect(28, H - 154, W - 56, 30);
      ctx.font = '600 12px ui-monospace, monospace';
      ctx.fillStyle = '#E0F2FE';
      ctx.textAlign = 'center';
      ctx.fillText(currentScene.formula, W / 2, H - 135);

      // Subtitle & Scene Title overlay (localized in ANY selected language!)
      if (showSubtitles) {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
        ctx.fillRect(24, H - 118, W - 48, 96);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(24, H - 118, W - 48, 96);

        ctx.direction = isRtl ? 'rtl' : 'ltr';
        ctx.textAlign = isRtl ? 'right' : 'left';
        const tx = isRtl ? W - 42 : 42;

        ctx.font = '700 15px Georgia, "Times New Roman", serif';
        ctx.fillStyle = '#FDE68A';
        ctx.fillText(currentScene.title, tx, H - 94);

        ctx.font = '400 13px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#F1F5F9';
        const wrapped = wrapCanvasText(ctx, currentScene.narration, W - 88).slice(0, 3);
        wrapped.forEach((line, idx) => {
          ctx.fillText(line, tx, H - 70 + idx * 19);
        });
        ctx.direction = 'ltr';
      }

      // Progress bar along bottom edge
      const totalProg = Math.min(1, elapsedSec / totalDurationSec);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.fillRect(0, H - 6, W, 6);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(0, H - 6, W * totalProg, 6);

      // Keep subtle live idle motion even when paused
      if (isPlaying || sceneLocalProgress >= 0) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    animId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(animId);
  }, [project.id, project.orderLabel, project.shortName, currentScene, currentSceneIdx, elapsedSec, totalDurationSec, showSubtitles, isRtl, langCode, isPlaying]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      stopAllSpeech();
    } else {
      if (elapsedSec >= totalDurationSec - 0.2) {
        setElapsedSec(0);
        lastSpokenSceneRef.current = -1;
      }
      setIsPlaying(true);
      onMediaInteraction?.(`${project.shortName} bilimsel proje videosu oynatıldı (${langCode.toUpperCase()})`);
    }
  };

  const handleJumpScene = (idx: number) => {
    setElapsedSec(idx * SCENE_DURATION_SEC + 0.05);
    setActiveNarratedSceneIdx(idx);
    lastSpokenSceneRef.current = -1;
    if (isPlaying && voiceSyncEnabled) {
      speakSingleScene(idx, false);
    }
  };

  const handleDownloadWebmClip = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined' || isRecordingWebm) return;
    try {
      setIsRecordingWebm(true);
      const stream = canvas.captureStream(30);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType: mime });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${project.slug}-${langCode}-scientific-video.webm`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        setIsRecordingWebm(false);
      };
      setIsPlaying(true);
      recorder.start();
      onMediaInteraction?.(`${project.shortName} WebM video kaydı başlatıldı (${langCode.toUpperCase()})`);
      setTimeout(() => {
        if (recorder.state === 'recording') recorder.stop();
      }, 8000);
    } catch {
      setIsRecordingWebm(false);
    }
  };

  const handleFullscreen = () => {
    const el = videoContainerRef.current;
    if (el && el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  const prioritizedVoices = useMemo(() => {
    const base = resolveBcp47(langCode).split('-')[0].toLowerCase();
    const matching = availableVoices.filter((v) => v.lang.toLowerCase().startsWith(base));
    const others = availableVoices.filter((v) => !v.lang.toLowerCase().startsWith(base)).slice(0, 15);
    return [...matching, ...others];
  }, [availableVoices, langCode]);

  return (
    <div className="space-y-8">
      <div className="space-y-1.5 max-w-4xl">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#1E3A8A] font-semibold">
          <Video className="w-4 h-4" aria-hidden="true" />
          <span>{labels.studioKicker}</span>
          <span className="text-stone-400" aria-hidden="true">·</span>
          <span className="text-stone-700">
            {labels.activeLanguageLabel}: {langName}
          </span>
        </div>
        <h4 className="text-xl font-editorial font-bold text-stone-900">{labels.studioHeading}</h4>
        <p className="text-sm text-stone-700 leading-relaxed">{labels.studioLead}</p>
      </div>

      {/* 1. Interactive 60 FPS HTML5 Scientific Video Player */}
      <div
        ref={videoContainerRef}
        className="bg-[#0B1220] border border-stone-300 rounded-sm overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-950 border-b border-slate-800 text-xs font-mono text-slate-300">
          <span className="font-semibold text-white">{labels.videoTabTitle}</span>
          <span className="text-sky-300 tabular-nums" dir="ltr">
            {project.orderLabel} · {langCode.toUpperCase()} · {Math.floor(elapsedSec)}s / {totalDurationSec}s
          </span>
        </div>

        <div className="relative aspect-video w-full bg-[#0B1220]">
          <canvas
            ref={canvasRef}
            width={960}
            height={540}
            className="w-full h-full block"
          />
        </div>

        {/* Video Controls Bar */}
        <div dir="ltr" className="p-4 bg-slate-950 border-t border-slate-800 space-y-3">
          {/* Timeline scrubber */}
          <input
            type="range"
            min={0}
            max={totalDurationSec}
            step={0.1}
            value={elapsedSec}
            aria-label="Video zaman çizelgesi"
            onChange={(e) => {
              setElapsedSec(parseFloat(e.target.value));
              lastSpokenSceneRef.current = -1;
            }}
            className="w-full accent-sky-400 cursor-pointer"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-sm transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? labels.pauseVideo : labels.playVideo}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setElapsedSec(0);
                  lastSpokenSceneRef.current = -1;
                  setIsPlaying(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-sm cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{labels.restartVideo}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !voiceSyncEnabled;
                  setVoiceSyncEnabled(next);
                  if (!next) stopAllSpeech();
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono border rounded-sm cursor-pointer ${
                  voiceSyncEnabled
                    ? 'bg-emerald-950 text-emerald-200 border-emerald-700'
                    : 'bg-slate-900 text-slate-400 border-slate-700'
                }`}
              >
                {voiceSyncEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{voiceSyncEnabled ? labels.voiceSyncOn : labels.voiceSyncOff}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowSubtitles((s) => !s)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono border rounded-sm cursor-pointer ${
                  showSubtitles
                    ? 'bg-slate-800 text-amber-200 border-amber-500/50'
                    : 'bg-slate-900 text-slate-400 border-slate-700'
                }`}
              >
                <Subtitles className="w-3.5 h-3.5" />
                <span>{showSubtitles ? labels.subtitlesOn : labels.subtitlesOff}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadWebmClip}
                disabled={isRecordingWebm}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-slate-100 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border border-slate-600 rounded-sm cursor-pointer"
              >
                {isRecordingWebm ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>{isRecordingWebm ? labels.recordingWebm : labels.downloadWebm}</span>
              </button>
              <button
                type="button"
                onClick={handleFullscreen}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-sm cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>{labels.fullscreenBtn}</span>
              </button>
            </div>
          </div>

          {/* 5 Scene Jump Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-800">
            {scenes.map((sc, idx) => {
              const active = idx === currentSceneIdx;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleJumpScene(idx)}
                  className={`p-2 text-start rounded-sm border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1E3A8A] border-sky-400 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="text-[10px] font-mono opacity-80">{sc.badge}</div>
                  <div className="text-xs font-medium line-clamp-1 mt-0.5">{sc.title}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Dedicated Multi-Language Voiceover Narrator Console (Seslendirici) */}
      <div className="p-6 bg-[#FBF9F5] border border-stone-300 rounded-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-stone-200">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#1E3A8A]">
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>{labels.narratorTabTitle}</span>
            </div>
            <p className="text-xs text-stone-600">
              {project.shortName} · {langName} ({resolveBcp47(langCode)})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                speakSingleScene(0, true);
                onMediaInteraction?.(`${project.shortName} tam sesli anlatım başlatıldı (${langCode.toUpperCase()})`);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-sm transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{labels.narratorPlayAll}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const fullScript = scenes.map((s) => `${s.title}. ${s.narration}`).join(' ');
                stopAllSpeech();
                void playNeuralTtsText(fullScript);
                onMediaInteraction?.(`${project.shortName} Neural TTS stüdyo sesi başlatıldı (${langCode.toUpperCase()})`);
              }}
              disabled={isLoadingNeuralAudio}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-medium text-stone-900 bg-white hover:bg-stone-100 disabled:opacity-50 border border-stone-300 rounded-sm transition-colors cursor-pointer"
            >
              {isLoadingNeuralAudio ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1E3A8A]" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#1E3A8A]" />
              )}
              <span>{labels.narratorNeuralBtn}</span>
            </button>

            {(isNarrating || isLoadingNeuralAudio) && (
              <button
                type="button"
                onClick={stopAllSpeech}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-red-800 bg-red-50 hover:bg-red-100 border border-red-300 rounded-sm cursor-pointer"
              >
                <VolumeX className="w-3.5 h-3.5" />
                <span>{labels.narratorStop}</span>
              </button>
            )}
          </div>
        </div>

        {/* Narrator Speed & Voice Selection */}
        <div dir="ltr" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-stone-700">
              <span>{labels.narratorSpeedLabel}</span>
              <span className="font-semibold tabular-nums">{speechRate.toFixed(2)}×</span>
            </div>
            <div className="flex items-center gap-1.5">
              {[0.85, 1.0, 1.15, 1.3].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setSpeechRate(rate)}
                  className={`px-3 py-1.5 text-xs font-mono rounded-sm border cursor-pointer ${
                    speechRate === rate
                      ? 'bg-stone-900 text-white border-stone-900 font-semibold'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  {rate}×
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="project-narrator-voice" className="block text-xs font-mono text-stone-700">
              {labels.narratorVoiceLabel}
            </label>
            <select
              id="project-narrator-voice"
              value={selectedVoiceUri}
              onChange={(e) => setSelectedVoiceUri(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-white text-stone-900 border border-stone-300 rounded-sm focus:outline-none focus:border-[#1E3A8A]"
            >
              <option value="auto">{labels.narratorAutoVoice} ({resolveBcp47(langCode)})</option>
              {prioritizedVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>
        </div>

        {neuralError && (
          <div role="alert" className="p-3 bg-red-50 border border-red-200 text-xs font-mono text-red-800">
            {neuralError}
          </div>
        )}

        {/* Interactive Chapter-by-Chapter Script & Play Cards */}
        <div className="divide-y divide-stone-200 border border-stone-200 bg-white">
          {scenes.map((sc, idx) => {
            const active = isNarrating && activeNarratedSceneIdx === idx;
            return (
              <div
                key={sc.id}
                className={`p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors ${
                  active ? 'bg-[#FBF9F5]' : 'bg-white'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <span className="font-semibold text-[#1E3A8A]">
                      {labels.scenePrefix} 0{idx + 1}
                    </span>
                    <span className="text-stone-400" aria-hidden="true">·</span>
                    <span className="text-stone-500" dir="ltr">{sc.formula}</span>
                  </div>
                  <h5 className="text-sm font-semibold text-stone-900">{sc.title}</h5>
                  <p className="text-sm text-stone-700 leading-relaxed">{sc.narration}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakSingleScene(idx, false)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-sm border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                        : 'bg-white text-stone-800 border-stone-300 hover:bg-stone-100'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{labels.scenePrefix} 0{idx + 1}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
