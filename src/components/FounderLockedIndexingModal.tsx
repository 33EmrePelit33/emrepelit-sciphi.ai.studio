import React, { useEffect, Suspense, lazy } from 'react';
import { Globe, ShieldCheck, X } from 'lucide-react';
import type { Article, LanguageCode, Network301Node } from '../types';

const GlobalIndexingAndSocialHub = lazy(() =>
  import('./GlobalIndexingAndSocialHub').then((m) => ({
    default: m.GlobalIndexingAndSocialHub,
  }))
);

interface FounderLockedIndexingModalProps {
  isOpen: boolean;
  onClose: () => void;
  articles: Article[];
  networkNodes: Network301Node[];
  language: LanguageCode;
  externalTriggerCount: number;
  externalQueueAllTriggerCount: number;
  externalSingleArticleToQueue: { id: string; triggerId: number } | null;
  onPerArticleIndexedUpdate: (artId: string, receiptHash: string, indexedAt: string) => void;
}

export const FounderLockedIndexingModal: React.FC<FounderLockedIndexingModalProps> = ({
  isOpen,
  onClose,
  articles,
  networkNodes,
  language,
  externalTriggerCount,
  externalQueueAllTriggerCount,
  externalSingleArticleToQueue,
  onPerArticleIndexedUpdate,
}) => {
  const isTr = language === 'tr';

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isTr ? 'İndeksleme Penceresi' : 'Indexing Window'}
      className="no-print fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FBF9F5] border border-stone-300 rounded-sm w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="px-5 py-3.5 bg-[#0F172A] text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <h2 className="text-sm sm:text-base font-editorial font-semibold text-white">
                {isTr ? 'İndeksleme Penceresi' : 'Indexing Window'}
              </h2>
              <p className="text-[11px] font-mono text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>
                  {isTr
                    ? 'Aktif Siber Güvenlik Koruması (Hız Sınırı · Alan Adı Beyaz Listesi · CSRF/SSRF & KVKK/GDPR Kalkanı)'
                    : 'Active Cyber-Security Shield (Rate Limiting · Domain Allowlist · CSRF/SSRF & KVKK/GDPR Protection)'}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isTr ? 'İndeksleme penceresini kapat' : 'Close indexing window'}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 rounded-xs cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>{isTr ? 'Kapat' : 'Close'}</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1">
          <Suspense
            fallback={
              <div className="p-8 text-center text-xs font-mono text-stone-600">
                {isTr ? 'Küresel indeksleme merkezi yükleniyor…' : 'Loading Global Indexing Hub…'}
              </div>
            }
          >
            <GlobalIndexingAndSocialHub
              articles={articles}
              networkNodes={networkNodes}
              language={language}
              externalTriggerCount={externalTriggerCount}
              externalQueueAllTriggerCount={externalQueueAllTriggerCount}
              externalSingleArticleToQueue={externalSingleArticleToQueue}
              onPerArticleIndexedUpdate={onPerArticleIndexedUpdate}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
};
