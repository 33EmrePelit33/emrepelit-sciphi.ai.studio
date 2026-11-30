import React from 'react';
import { BookOpen, CheckCircle2, ShieldCheck } from 'lucide-react';
import type { ArticleGlobalReadAnalytics } from '../utils/articleReadAnalyticsEngine';

interface ArticleReadershipIntelligencePanelProps {
  stats: ArticleGlobalReadAnalytics | undefined;
  totalNetworkReads: number;
  totalNodesCount: number;
  kvkkAnalyticsGranted?: boolean;
  onOpenFullAnalytics?: () => void;
  onOpenKvkkModal?: () => void;
  onOpenConsentPrefs?: () => void;
}

/**
 * Transparent Article Telemetry & Verification Strip (Step 1).
 * Replaces fabricated Max Planck / Silicon Valley / 3.85x institutional readership
 * distributions with strictly real, non-inflated session counters and privacy controls.
 */
export const ArticleReadershipIntelligencePanel: React.FC<
  ArticleReadershipIntelligencePanelProps
> = ({
  stats,
  kvkkAnalyticsGranted = false,
  onOpenFullAnalytics,
  onOpenKvkkModal,
  onOpenConsentPrefs,
}) => {
  if (!stats) return null;

  const realReads = Math.max(0, stats.ownLiveBoostReads || 0);
  const realViews = Math.max(realReads, stats.ownLiveBoostViews || 0);
  const estMinutes = Math.max(1, Math.round((stats.wordCount || 1200) / 180));

  return (
    <section
      aria-label="Doğrulanabilir Oturum ve Editöryal Ölçüm Özeti"
      className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 text-slate-800 dark:text-slate-200"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          <BookOpen className="w-4 h-4 text-slate-500" />
          <span>Doğrulanabilir Gerçek Ölçüm (Çarpansız 1:1)</span>
          <span aria-hidden="true">·</span>
          <span>Tahmini Okuma: {estMinutes} dk</span>
          <span aria-hidden="true">·</span>
          <span>{(stats.wordCount || 0).toLocaleString('tr-TR')} kelime</span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {onOpenFullAnalytics && (
            <button
              type="button"
              onClick={onOpenFullAnalytics}
              className="text-sky-700 dark:text-sky-400 hover:underline font-medium whitespace-nowrap"
            >
              Analitik &amp; GA4/Plausible Ayarları
            </button>
          )}
          {onOpenConsentPrefs && (
            <button
              type="button"
              onClick={onOpenConsentPrefs}
              className="text-slate-600 dark:text-slate-400 hover:underline whitespace-nowrap"
            >
              KVKK/GDPR Tercihleri
            </button>
          )}
          {onOpenKvkkModal && (
            <button
              type="button"
              onClick={onOpenKvkkModal}
              className="text-slate-600 dark:text-slate-400 hover:underline whitespace-nowrap"
            >
              Gizlilik Beyanı
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 px-3 py-2.5">
          <div className="text-slate-500 dark:text-slate-400">Oturum Okuma (Gerçek)</div>
          <div className="mt-1 font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-slate-100">
            {realReads.toLocaleString('tr-TR')}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 px-3 py-2.5">
          <div className="text-slate-500 dark:text-slate-400">Oturum Görüntülenme (Gerçek)</div>
          <div className="mt-1 font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-slate-100">
            {realViews.toLocaleString('tr-TR')}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 px-3 py-2.5">
          <div className="text-slate-500 dark:text-slate-400">Bağımsız Ölçüm Durumu</div>
          <div className="mt-1 flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
            {kvkkAnalyticsGranted ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Rızalı (GA4 / Plausible / Umami)</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>İzleyicisiz Mod (Ön-Rıza Yok)</span>
              </>
            )}
          </div>
        </div>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        Sentetik çarpanlar (3,85×) ve doğrulanmamış kurumsal/üniversite okur atıfları siteden
        kaldırılmıştır. Toplam trafik ve organik arama metrikleri yalnızca bağımsız Google Search
        Console, GA4 veya Plausible/Umami panelleri üzerinden doğrulanır.
      </p>
    </section>
  );
};
