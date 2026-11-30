import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GitBranch,
  Layers,
  ListOrdered,
} from 'lucide-react';
import type { Article, LanguageCode } from '../types';
import { getLocalizedText } from '../i18n/translations';
import type {
  ArticlePriorityQueueResult,
  CorpusPriorityQueueIndex,
  PriorityQueueStep,
} from '../utils/articlePriorityQueue';

interface ArticlePriorityQueuePanelProps {
  article: Article;
  language: LanguageCode;
  priorityQueueIndex: CorpusPriorityQueueIndex;
  onSelectArticle: (article: Article) => void;
  compact?: boolean;
}

export const ArticlePriorityQueuePanel: React.FC<ArticlePriorityQueuePanelProps> = ({
  article,
  language,
  priorityQueueIndex,
  onSelectArticle,
  compact = false,
}) => {
  const [selectedStepFilter, setSelectedStepFilter] = useState<number | 'all'>('all');

  useEffect(() => {
    setSelectedStepFilter('all');
  }, [article.id]);

  const queue: ArticlePriorityQueueResult | undefined =
    priorityQueueIndex.queueByArticleId[article.id];

  if (!queue || queue.steps.length === 0) return null;

  const isTr = language === 'tr';
  const visibleSteps: PriorityQueueStep[] =
    selectedStepFilter === 'all'
      ? queue.steps
      : queue.steps.filter((s) => s.stepNumber === selectedStepFilter);

  const heading = isTr
    ? 'Konunun Anlaşılması İçin Kavramsal Öncelik Kuyruğu (Tüm İlişkili Makaleler)'
    : 'Conceptual Comprehension Priority Queue (All Related Articles)';

  const subHeading = isTr
    ? 'Bu makale ile temel aldığı kavramlar yönünden ilişkili tüm makaleler, konuyu en sağlıklı kavramak için izlenmesi gereken öncelik sırasına göre dizilmiştir. Aynı adımda birden fazla makale bulunduğunda öncelik sıraları eşittir.'
    : 'All articles related to this essay by foundational concepts are ordered in the optimal comprehension sequence. Multiple articles placed in the same step carry equal priority and may be read in any order.';

  return (
    <section
      id={`priority-queue-${article.id}`}
      aria-label={heading}
      data-priority-queue-article={article.id}
      data-current-priority-step={queue.currentStepNumber}
      data-total-priority-steps={queue.totalSteps}
      className={`sciphi-editorial-enter bg-[#FBF9F5] border-2 border-[#1E3A8A]/70 rounded-sm ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      } space-y-5`}
    >
      {/* Header & Opened Article Exact Position Indicator */}
      <div className="space-y-3 border-b border-stone-300 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#1E3A8A]">
            <ListOrdered aria-hidden="true" className="w-4 h-4 shrink-0" />
            <span>
              {isTr
                ? `ÖNCELİK KUYRUĞU · BU MAKALE: ADIM ${queue.currentStepNumber} / ${queue.totalSteps} (ÖNCELİK SIRASI #${queue.currentStepNumber})`
                : `PRIORITY QUEUE · THIS ARTICLE: STEP ${queue.currentStepNumber} / ${queue.totalSteps} (PRIORITY RANK #${queue.currentStepNumber})`}
            </span>
          </div>
          <div className="text-xs font-mono text-stone-600 tabular-nums">
            <span>
              {isTr
                ? `${queue.totalRelatedArticles} İlişkili Makale + Bu Makale = ${queue.totalQueueArticles} Makale`
                : `${queue.totalRelatedArticles} Related + Current = ${queue.totalQueueArticles} Articles`}
            </span>
          </div>
        </div>

        <h4 className="text-lg sm:text-xl font-editorial font-bold text-stone-900 leading-snug">
          {heading}
        </h4>
        <p className="text-xs sm:text-sm font-academic-body text-stone-700 leading-relaxed max-w-4xl">
          {subHeading}
        </p>

        {/* Clean Unboxed Typographic Queue Metrics */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-stone-700 tabular-nums pt-1">
          <span className="font-bold text-[#1E3A8A]">
            {isTr
              ? `Aktif Makale Sırası: #${queue.currentStepNumber}/${queue.totalSteps}`
              : `Current Rank: #${queue.currentStepNumber}/${queue.totalSteps}`}
          </span>
          <span aria-hidden="true" className="text-stone-400">·</span>
          <span>
            {isTr
              ? `Önceki Adımlar (Önkoşul): ${queue.prerequisitesCount}`
              : `Prerequisites Before: ${queue.prerequisitesCount}`}
          </span>
          <span aria-hidden="true" className="text-stone-400">·</span>
          <span>
            {isTr
              ? `Bu Adımda Eşit Öncelikli Eşler: ${queue.sameStepPeersCount}`
              : `Equal-Priority Peers Here: ${queue.sameStepPeersCount}`}
          </span>
          <span aria-hidden="true" className="text-stone-400">·</span>
          <span>
            {isTr
              ? `Sonraki Adımlar (Devam): ${queue.followUpsCount}`
              : `Follow-up Steps After: ${queue.followUpsCount}`}
          </span>
          {queue.primaryConcepts.length > 0 && (
            <>
              <span aria-hidden="true" className="text-stone-400">·</span>
              <span className="text-stone-600">
                {isTr ? 'Temel Eksenler: ' : 'Core Concepts: '}
                {queue.primaryConcepts.join(' / ')}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Visual Step Progression Rail & Interactive Filter Controls */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-stone-600">
          <span className="font-semibold uppercase tracking-wider">
            {isTr
              ? 'Kuyruk Öncelik Adımları (1 → Son Adım · Tıklayarak Adım Filtreleyin)'
              : 'Priority Sequence Rail (Step 1 → Final Step · Click to Filter)'}
          </span>
          {selectedStepFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedStepFilter('all')}
              className="text-[#1E3A8A] font-bold hover:underline cursor-pointer"
            >
              {isTr ? 'Tüm Adımları Göster' : 'Show All Steps'}
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label={isTr ? 'Öncelik Kuyruğu Adımları' : 'Priority Queue Steps'}
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedStepFilter === 'all'}
            onClick={() => setSelectedStepFilter('all')}
            className={`sciphi-btn-press px-3 py-1.5 text-xs font-mono rounded-xs border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
              selectedStepFilter === 'all'
                ? 'bg-stone-900 text-white border-stone-900 font-bold'
                : 'bg-white text-stone-700 border-stone-300 hover:border-[#1E3A8A]'
            }`}
          >
            {isTr
              ? `Tümü (${queue.totalSteps} Adım · ${queue.totalQueueArticles})`
              : `All (${queue.totalSteps} Steps · ${queue.totalQueueArticles})`}
          </button>

          {queue.steps.map((step) => {
            const isSelected = selectedStepFilter === step.stepNumber;
            const isCurrent = step.containsCurrentArticle;
            return (
              <button
                key={`rail-step-${step.stepNumber}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() =>
                  setSelectedStepFilter(isSelected ? 'all' : step.stepNumber)
                }
                className={`sciphi-btn-press px-3 py-1.5 text-xs font-mono rounded-xs border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums inline-flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] font-bold'
                    : isCurrent
                      ? 'bg-[#1E3A8A]/10 text-[#1E3A8A] border-[#1E3A8A] font-bold hover:bg-[#1E3A8A]/20'
                      : 'bg-white text-stone-700 border-stone-300 hover:border-stone-500'
                }`}
              >
                <span>
                  {isTr ? `Adım ${step.stepNumber}` : `Step ${step.stepNumber}`}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {step.items.length > 1
                    ? isTr
                      ? `${step.items.length} Eşit`
                      : `${step.items.length} Equal`
                    : '1'}
                </span>
                {isCurrent && (
                  <span className="font-extrabold">
                    {isTr ? '(Bu Makale)' : '(Current)'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ordered Queue Steps with Parallel Equal-Priority Grouping */}
      <ol className="space-y-4">
        {visibleSteps.map((step) => {
          const stepTitle = isTr ? step.stageLabelTr : step.stageLabelEn;
          const stepDesc = isTr ? step.stageDescTr : step.stageDescEn;
          const relativeLabel =
            step.relativePosition === 'prerequisite'
              ? isTr
                ? 'Önkoşul — Bu Makaleden Önce Okunması Önerilir'
                : 'Prerequisite — Recommended Before This Essay'
              : step.relativePosition === 'current'
                ? isTr
                  ? 'Aktif Makalenin Bulunduğu Öncelik Adımı'
                  : 'Active Priority Step of Opened Article'
                : isTr
                  ? 'Devam & İleri Adım — Bu Makaleden Sonra Okunması Önerilir'
                  : 'Next Step — Recommended After This Essay';

          const gridColsClass =
            step.items.length === 1
              ? 'grid-cols-1'
              : step.items.length === 2
                ? 'grid-cols-1 md:grid-cols-2'
                : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3';

          return (
            <li
              key={`queue-step-${step.stepNumber}`}
              data-queue-step-number={step.stepNumber}
              data-equal-priority-count={step.items.length}
              className={`border rounded-xs p-4 space-y-3 transition-colors ${
                step.containsCurrentArticle
                  ? 'bg-white border-2 border-[#1E3A8A]'
                  : 'bg-white/90 border-stone-300'
              }`}
            >
              {/* Step Header */}
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-stone-200">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <span className="font-extrabold text-[#1E3A8A] tabular-nums">
                      {isTr
                        ? `ADIM ${step.stepNumber} / ${queue.totalSteps} · ÖNCELİK SIRASI #${step.priorityRank}`
                        : `STEP ${step.stepNumber} / ${queue.totalSteps} · PRIORITY RANK #${step.priorityRank}`}
                    </span>
                    <span aria-hidden="true" className="text-stone-400">·</span>
                    <span className="font-semibold text-stone-800">{stepTitle}</span>
                  </div>
                  <p className="text-xs font-academic-body text-stone-600">{stepDesc}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums">
                  {step.isEqualPriorityGroup && (
                    <span className="inline-flex items-center gap-1 font-bold text-amber-900">
                      <GitBranch aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {isTr
                          ? `Eşit Öncelikli ${step.items.length} Makale (Aynı Adımda Paralel)`
                          : `${step.items.length} Equal-Priority Articles (Parallel Step)`}
                      </span>
                    </span>
                  )}
                  <span
                    className={`font-semibold ${
                      step.relativePosition === 'current'
                        ? 'text-[#1E3A8A]'
                        : step.relativePosition === 'prerequisite'
                          ? 'text-emerald-800'
                          : 'text-stone-600'
                    }`}
                  >
                    {relativeLabel}
                  </span>
                </div>
              </div>

              {/* Equal-Weight Grid of All Articles at This Exact Priority Step */}
              <div className={`grid ${gridColsClass} gap-3`}>
                {step.items.map((item) => {
                  const itemTitle =
                    getLocalizedText(item.article.title, language) || item.article.slug;
                  const itemAbstract =
                    getLocalizedText(item.article.abstract, language) || '';
                  const reasonText = isTr ? item.matchReasonTr : item.matchReasonEn;

                  if (item.isCurrentArticle) {
                    return (
                      <div
                        key={`queue-item-${item.articleId}`}
                        aria-current="step"
                        className="bg-[#1E3A8A]/[0.06] border-2 border-[#1E3A8A] rounded-xs p-3.5 flex flex-col justify-between gap-2.5"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-mono tabular-nums">
                            <span className="inline-flex items-center gap-1 font-extrabold text-[#1E3A8A]">
                              <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {isTr
                                  ? `AÇIK MAKALE · ÖNCELİK #${item.priorityRank}`
                                  : `OPENED ARTICLE · PRIORITY #${item.priorityRank}`}
                              </span>
                            </span>
                            <span className="text-stone-600">
                              {item.article.readTimeMinutes} {isTr ? 'dk' : 'min'}
                            </span>
                          </div>

                          <h5 className="text-sm font-editorial font-bold text-stone-950 leading-snug">
                            {itemTitle}
                          </h5>
                          <p className="text-xs font-academic-body text-stone-700 leading-relaxed">
                            {reasonText}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-[#1E3A8A]/20 text-[11px] font-mono text-[#1E3A8A] font-semibold">
                          {isTr ? 'Temel Konular: ' : 'Core Concepts: '}
                          {item.sharedConcepts.slice(0, 3).join(' · ')}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={`queue-item-${item.articleId}`}
                      type="button"
                      onClick={() => onSelectArticle(item.article)}
                      className="sciphi-card-lift group text-left bg-[#FBF9F5] hover:bg-white border border-stone-300 hover:border-[#1E3A8A] rounded-xs p-3.5 flex flex-col justify-between gap-2.5 cursor-pointer"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-mono text-stone-600 tabular-nums">
                          <span className="font-bold text-stone-900">
                            {step.isEqualPriorityGroup
                              ? isTr
                                ? `Eşit Öncelik #${item.priorityRank}`
                                : `Equal Priority #${item.priorityRank}`
                              : isTr
                                ? `Öncelik #${item.priorityRank}`
                                : `Priority #${item.priorityRank}`}
                          </span>
                          <span className="text-[#1E3A8A] font-semibold">
                            %{item.similarityScore}{' '}
                            {isTr ? 'Yakınlık' : 'Match'} · {item.article.readTimeMinutes}{' '}
                            {isTr ? 'dk' : 'min'}
                          </span>
                        </div>

                        <h5 className="text-sm font-editorial font-semibold text-stone-900 group-hover:text-[#1E3A8A] leading-snug transition-colors">
                          {itemTitle}
                        </h5>

                        {itemAbstract && (
                          <p className="text-xs font-academic-body text-stone-600 line-clamp-2 leading-relaxed">
                            {itemAbstract}
                          </p>
                        )}

                        <p className="text-[11px] font-sans text-stone-600 leading-snug">
                          {reasonText}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-stone-200 flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="text-stone-600 truncate">
                          <Layers aria-hidden="true" className="w-3 h-3 inline mr-1 text-stone-500" />
                          {item.sharedConcepts.slice(0, 2).join(' · ')}
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold text-[#1E3A8A] shrink-0">
                          <BookOpen aria-hidden="true" className="w-3 h-3" />
                          <span>{isTr ? 'Aç' : 'Open'}</span>
                          <ArrowRight
                            aria-hidden="true"
                            className="w-3 h-3 group-hover:translate-x-0.5 transition-transform"
                          />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
