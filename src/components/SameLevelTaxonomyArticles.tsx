import React, { useState } from 'react';
import { ArrowRight, BookOpen, ChevronRight, Layers } from 'lucide-react';
import type { Article, LanguageCode } from '../types';
import { getLocalizedText } from '../i18n/translations';
import {
  getTaxonomyUiStrings,
  type TaxonomyTreeResult,
} from '../utils/recursiveTopicTaxonomy';

interface SameLevelTaxonomyArticlesProps {
  article: Article;
  language: LanguageCode;
  taxonomyTree: TaxonomyTreeResult;
  onSelectArticle: (article: Article) => void;
  compact?: boolean;
}

export const SameLevelTaxonomyArticles: React.FC<SameLevelTaxonomyArticlesProps> = ({
  article,
  language,
  taxonomyTree,
  onSelectArticle,
  compact = false,
}) => {
  const ui = getTaxonomyUiStrings(language);
  const [showBroaderLevel, setShowBroaderLevel] = useState<boolean>(false);

  const placement = taxonomyTree.placementByArticleId[article.id];
  if (!placement) return null;

  const sameLevelPeers = placement.sameLevelArticles;
  const broaderPeers = placement.broaderLevelArticles;
  const displayPeers =
    sameLevelPeers.length > 0 ? sameLevelPeers : broaderPeers.slice(0, 6);
  const usingBroaderFallback = sameLevelPeers.length === 0 && broaderPeers.length > 0;

  return (
    <section
      aria-label={ui.sameLevelSectionTitle}
      className={`bg-[#FBF9F5] border border-stone-300 rounded-sm ${compact ? 'p-4' : 'p-5'} space-y-4`}
    >
      {/* Classification Path & Header */}
      <div className="space-y-1.5 border-b border-stone-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-sans text-stone-600">
          <Layers className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0" />
          <span className="font-semibold text-stone-800">{ui.classificationPathLabel}:</span>
          {placement.pathNodes.map((node, idx) => (
            <React.Fragment key={node.id}>
              {idx > 0 && <ChevronRight className="w-3 h-3 text-stone-400 shrink-0" />}
              <span
                className={
                  idx === placement.pathNodes.length - 1
                    ? 'font-medium text-[#1E3A8A]'
                    : 'text-stone-700'
                }
              >
                {node.label}
              </span>
            </React.Fragment>
          ))}
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-base font-editorial font-semibold text-stone-900">
            {ui.sameLevelSectionTitle}
          </h4>
          <span className="text-xs font-mono text-stone-600 tabular-nums">
            {ui.depthLevelPrefix} {placement.sameLevelDepth} · {placement.sameLevelLabel} (
            {sameLevelPeers.length + 1} {ui.articlesCountUnit})
          </span>
        </div>

        <p className="text-xs font-sans text-stone-600 leading-relaxed">
          {usingBroaderFallback ? ui.noOtherSameLevelNote : ui.sameLevelSectionSubtitle}
        </p>
      </div>

      {/* Same-Level Peer Articles Grid */}
      {displayPeers.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {displayPeers.map((peer) => {
            const peerTitle = getLocalizedText(peer.title, language) || peer.slug;
            const peerAbstract = getLocalizedText(peer.abstract, language) || '';
            return (
              <button
                key={peer.id}
                type="button"
                onClick={() => onSelectArticle(peer)}
                className="group text-left bg-white hover:bg-[#F2EFE7]/70 border border-stone-200 hover:border-[#1E3A8A]/60 rounded-xs p-3.5 transition-colors cursor-pointer flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-stone-500 tabular-nums">
                    <span>
                      {peer.publishedAt?.slice(0, 10) || ''} · {peer.readTimeMinutes}{' '}
                      {ui.readMinutesUnit}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#1E3A8A] opacity-70 group-hover:opacity-100 shrink-0" />
                  </div>
                  <div className="text-sm font-editorial font-semibold text-stone-900 group-hover:text-[#1E3A8A] leading-snug">
                    {peerTitle}
                  </div>
                  {peerAbstract && (
                    <p className="text-xs font-academic-body text-stone-600 line-clamp-2 leading-relaxed">
                      {peerAbstract}
                    </p>
                  )}
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-[#1E3A8A]">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>{ui.openArticleBtn}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Optional Broader Parent-Level Peer Expansion */}
      {sameLevelPeers.length > 0 && broaderPeers.length > 0 && placement.broaderLevelLabel && (
        <div className="pt-2 border-t border-stone-200 space-y-3">
          <button
            type="button"
            onClick={() => setShowBroaderLevel((prev) => !prev)}
            className="text-xs font-sans font-medium text-[#1E3A8A] hover:underline cursor-pointer"
          >
            {ui.broaderLevelToggleLabel}: {placement.broaderLevelLabel} ({broaderPeers.length}{' '}
            {ui.articlesCountUnit}) {showBroaderLevel ? '−' : '+'}
          </button>

          {showBroaderLevel && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {broaderPeers.slice(0, 9).map((peer) => {
                const peerTitle = getLocalizedText(peer.title, language) || peer.slug;
                return (
                  <button
                    key={peer.id}
                    type="button"
                    onClick={() => onSelectArticle(peer)}
                    className="text-left bg-white hover:bg-[#F2EFE7]/70 border border-stone-200 hover:border-[#1E3A8A]/60 rounded-xs p-3 transition-colors cursor-pointer space-y-1"
                  >
                    <div className="text-xs font-editorial font-semibold text-stone-900 leading-snug">
                      {peerTitle}
                    </div>
                    <div className="text-[11px] font-mono text-stone-500 tabular-nums">
                      {peer.readTimeMinutes} {ui.readMinutesUnit}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
