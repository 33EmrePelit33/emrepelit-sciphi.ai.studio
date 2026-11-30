import React, { useState, useMemo, useEffect, lazy, Suspense } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Compass,
  FolderTree,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { Article, DynamicGatewayConfig, LanguageCode } from '../types';
import { getLocalizedArray, getLocalizedText } from '../i18n/translations';
import {
  getTaxonomyUiStrings,
  type TaxonomyNode,
  type TaxonomyTreeResult,
} from '../utils/recursiveTopicTaxonomy';
import { SameLevelTaxonomyArticles } from './SameLevelTaxonomyArticles';
import { ArticlePriorityQueuePanel } from './ArticlePriorityQueuePanel';
import type { CorpusPriorityQueueIndex } from '../utils/articlePriorityQueue';
import { ArticleUniqueVisual } from './ArticleUniqueVisual';
import { ArticleTopicAnimation } from './ArticleTopicAnimation';
import { ArticleStructuredCompanion } from './ArticleStructuredCompanion';

const ArticleAudioPlayer = lazy(() =>
  import('./ArticleAudioPlayer').then((m) => ({ default: m.ArticleAudioPlayer }))
);
const ArticleExplainerVideo = lazy(() =>
  import('./ArticleExplainerVideo').then((m) => ({ default: m.ArticleExplainerVideo }))
);
const ArticleSimulation = lazy(() =>
  import('./ArticleSimulation').then((m) => ({ default: m.ArticleSimulation }))
);

interface TopicDiscoveryNavigatorProps {
  taxonomyTree: TaxonomyTreeResult;
  priorityQueueIndex?: CorpusPriorityQueueIndex;
  language: LanguageCode;
  voicePersona?: DynamicGatewayConfig['defaultVoicePersona'];
  onOpenFullAnalysis: (article: Article) => void;
  onJumpToCorpusArticle: (article: Article) => void;
}

export const TopicDiscoveryNavigator: React.FC<TopicDiscoveryNavigatorProps> = ({
  taxonomyTree,
  priorityQueueIndex,
  language,
  voicePersona = 'Kore',
  onOpenFullAnalysis,
  onJumpToCorpusArticle,
}) => {
  const ui = getTaxonomyUiStrings(language);

  // Strictly transient in-memory state (KVKK & GDPR: zero cookies, zero localStorage profiling)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [manuallyOpenedArticleId, setManuallyOpenedArticleId] = useState<string | null>(null);
  const [isCompact, setIsCompact] = useState<boolean>(false);

  // Keep selected node valid if corpus/language updates
  const selectedNode: TaxonomyNode | null = useMemo(() => {
    if (!selectedNodeId) return null;
    return taxonomyTree.nodesById[selectedNodeId] || null;
  }, [selectedNodeId, taxonomyTree]);

  useEffect(() => {
    if (selectedNodeId && !taxonomyTree.nodesById[selectedNodeId]) {
      setSelectedNodeId(null);
      setManuallyOpenedArticleId(null);
    }
  }, [selectedNodeId, taxonomyTree]);

  // If the user reached a single-article class, automatically display that article!
  const activeOpenedArticle: Article | null = useMemo(() => {
    if (selectedNode && selectedNode.isSingleArticleLeaf && selectedNode.articles.length === 1) {
      return selectedNode.articles[0];
    }
    if (manuallyOpenedArticleId) {
      const placement = taxonomyTree.placementByArticleId[manuallyOpenedArticleId];
      if (placement) {
        const leaf = taxonomyTree.nodesById[placement.leafNodeId];
        if (leaf?.articles[0]) return leaf.articles[0];
      }
    }
    return null;
  }, [selectedNode, manuallyOpenedArticleId, taxonomyTree]);

  const breadcrumbNodes: TaxonomyNode[] = useMemo(() => {
    if (!selectedNode) return [];
    return selectedNode.pathIds
      .map((id) => taxonomyTree.nodesById[id])
      .filter(Boolean);
  }, [selectedNode, taxonomyTree]);

  const handleSelectNode = (nodeId: string | null) => {
    setSelectedNodeId(nodeId);
    setManuallyOpenedArticleId(null);
    setIsCompact(false);
  };

  const handleOpenArticleDirectly = (article: Article) => {
    const placement = taxonomyTree.placementByArticleId[article.id];
    if (placement && taxonomyTree.nodesById[placement.leafNodeId]) {
      setSelectedNodeId(placement.leafNodeId);
      setManuallyOpenedArticleId(null);
    } else {
      setManuallyOpenedArticleId(article.id);
    }
    setIsCompact(false);
  };

  const handleStepBack = () => {
    if (!selectedNode) return;
    handleSelectNode(selectedNode.parentId);
  };

  return (
    <section
      id="topic-discovery-navigator"
      aria-label={ui.openingQuestion}
      className="no-print bg-[#FBF9F5] border border-stone-300 rounded-sm overflow-hidden"
    >
      {/* Archival Header Strip (Matches existing #F2EFE7 / #1E3A8A editorial language) */}
      <div className="px-5 py-4 bg-[#F2EFE7] border-b border-stone-300 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-sans text-stone-600">
            <Compass className="w-4 h-4 text-[#1E3A8A] shrink-0" />
            <span className="font-semibold text-[#1E3A8A]">{ui.kicker}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-stone-700">
              {taxonomyTree.roots.length} {ui.allTopicsLabel} · {taxonomyTree.totalDistinctWorks}{' '}
              {ui.articlesCountUnit}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-editorial font-semibold text-stone-900 leading-snug">
            {selectedNode ? selectedNode.label : ui.openingQuestion}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {selectedNode && (
            <>
              <button
                type="button"
                onClick={handleStepBack}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans font-medium text-stone-800 bg-white hover:bg-stone-100 border border-stone-300 rounded-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{ui.stepBackBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectNode(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans font-medium text-stone-800 bg-white hover:bg-stone-100 border border-stone-300 rounded-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{ui.resetSelectionBtn}</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setIsCompact((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans font-medium text-stone-700 bg-white hover:bg-stone-100 border border-stone-300 rounded-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{isCompact ? ui.showExplorerBtn : ui.hideExplorerBtn}</span>
            {isCompact ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Interactive Multi-Level Taxonomy Body */}
      {!isCompact && (
        <div className="p-5 space-y-5">
          {/* Interactive Breadcrumb Trail (visible whenever a class is selected) */}
          {breadcrumbNodes.length > 0 && (
            <nav
              aria-label={ui.classificationPathLabel}
              className="flex flex-wrap items-center gap-1.5 text-xs font-sans pb-3 border-b border-stone-200"
            >
              <button
                type="button"
                onClick={() => handleSelectNode(null)}
                className="text-stone-600 hover:text-[#1E3A8A] hover:underline cursor-pointer"
              >
                {ui.allTopicsLabel}
              </button>
              {breadcrumbNodes.map((node, idx) => {
                const isLast = idx === breadcrumbNodes.length - 1;
                return (
                  <React.Fragment key={node.id}>
                    <ChevronRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                    <button
                      type="button"
                      onClick={() => handleSelectNode(node.id)}
                      className={`cursor-pointer ${
                        isLast
                          ? 'font-semibold text-[#1E3A8A]'
                          : 'text-stone-700 hover:text-[#1E3A8A] hover:underline'
                      }`}
                    >
                      {node.label}
                    </button>
                  </React.Fragment>
                );
              })}
            </nav>
          )}

          {/* STEP 0: OPENING SCREEN MAIN TOPIC SELECTION */}
          {!selectedNode && (
            <div className="space-y-4">
              <p className="text-sm font-academic-body text-stone-700 leading-relaxed max-w-4xl">
                {ui.openingSubtitle}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {taxonomyTree.roots.map((rootNode) => (
                  <button
                    key={rootNode.id}
                    type="button"
                    onClick={() => handleSelectNode(rootNode.id)}
                    className="group text-left bg-white hover:bg-[#F2EFE7]/80 border border-stone-300 hover:border-[#1E3A8A] rounded-xs p-4 transition-colors cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-stone-500 tabular-nums">
                        <span>
                          {rootNode.articles.length} {ui.articlesCountUnit}
                          {rootNode.children.length > 0
                            ? ` · ${rootNode.children.length} ${ui.subClassesCountUnit}`
                            : ''}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#1E3A8A] opacity-70 group-hover:opacity-100 shrink-0" />
                      </div>
                      <h3 className="text-base font-editorial font-semibold text-stone-900 group-hover:text-[#1E3A8A] leading-snug">
                        {rootNode.label}
                      </h3>
                      <p className="text-xs font-academic-body text-stone-600 leading-relaxed line-clamp-2">
                        {rootNode.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 1..N: RECURSIVE SUB-CLASS SELECTION + ARTICLES IN SELECTED CLASS */}
          {selectedNode && !activeOpenedArticle && (
            <div className="space-y-6">
              {/* Sub-Classes Prompt (if multiple sub-classes exist inside this selected class) */}
              {selectedNode.children.length > 0 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 text-xs font-sans font-semibold text-[#1E3A8A]">
                        <FolderTree className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {ui.subClassesHeading} ({ui.depthLevelPrefix} {selectedNode.depth + 1})
                        </span>
                      </div>
                      <p className="text-sm font-editorial font-semibold text-stone-900">
                        {ui.subClassQuestion}
                      </p>
                    </div>
                    <span className="text-xs font-mono text-stone-500 tabular-nums">
                      {selectedNode.children.length} {ui.subClassesCountUnit}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {selectedNode.children.map((child) => (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => handleSelectNode(child.id)}
                        className="group text-left bg-white hover:bg-[#EEF2FA]/60 border border-stone-300 hover:border-[#1E3A8A] rounded-xs p-3.5 transition-colors cursor-pointer flex flex-col justify-between gap-2"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                            <span
                              className={
                                child.isSingleArticleLeaf
                                  ? 'text-emerald-800 font-semibold'
                                  : 'text-[#1E3A8A] font-semibold'
                              }
                            >
                              {child.isSingleArticleLeaf
                                ? ui.singleArticleTag
                                : `${child.articles.length} ${ui.articlesCountUnit} · ${child.children.length} ${ui.subClassesCountUnit}`}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#1E3A8A] opacity-70 group-hover:opacity-100 shrink-0" />
                          </div>
                          <div className="text-sm font-editorial font-semibold text-stone-900 group-hover:text-[#1E3A8A] leading-snug">
                            {child.label}
                          </div>
                          {child.description && (
                            <p className="text-xs font-academic-body text-stone-600 line-clamp-2 leading-relaxed">
                              {child.description}
                            </p>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Articles Currently Belonging to the Selected Class */}
              <div className="space-y-3 pt-4 border-t border-stone-200">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-sans font-semibold text-stone-900">
                    {ui.articlesInClassHeading}: {selectedNode.label}
                  </h3>
                  <span className="text-xs font-mono text-stone-600 tabular-nums">
                    {selectedNode.articles.length} {ui.articlesCountUnit}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedNode.articles.map((art) => {
                    const artTitle = getLocalizedText(art.title, language) || art.slug;
                    const artAbstract = getLocalizedText(art.abstract, language) || '';
                    return (
                      <div
                        key={art.id}
                        className="bg-white border border-stone-200 rounded-xs p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-mono text-stone-500 tabular-nums">
                            {art.publishedAt?.slice(0, 10) || ''} · {art.readTimeMinutes}{' '}
                            {ui.readMinutesUnit}
                          </div>
                          <h4 className="text-base font-editorial font-semibold text-stone-900 leading-snug">
                            {artTitle}
                          </h4>
                          {artAbstract && (
                            <p className="text-xs font-academic-body text-stone-600 leading-relaxed line-clamp-3">
                              {artAbstract}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleOpenArticleDirectly(art)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans font-semibold text-white bg-[#1E3A8A] hover:bg-[#172D6B] rounded-xs transition-colors cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{ui.openArticleBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenFullAnalysis(art)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans font-medium text-stone-800 bg-[#F2EFE7] hover:bg-stone-200 border border-stone-300 rounded-xs transition-colors cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-[#1E3A8A]" />
                            <span>{ui.openFullAnalysisBtn}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SINGLE-ARTICLE CLASS REACHED: OPEN ARTICLE DIRECTLY + SHOW SAME-LEVEL ARTICLES BELOW */}
          {activeOpenedArticle && (
            <div className="space-y-5">
              <div className="bg-white border border-stone-300 rounded-xs p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-sans text-stone-600 border-b border-stone-200 pb-3">
                  <span className="font-semibold text-emerald-800">
                    {ui.singleArticleReachedTitle}
                  </span>
                  <span className="font-mono tabular-nums text-stone-500">
                    {activeOpenedArticle.author} · {activeOpenedArticle.publishedAt?.slice(0, 10)} ·{' '}
                    {activeOpenedArticle.readTimeMinutes} {ui.readMinutesUnit}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl sm:text-3xl font-editorial font-semibold text-stone-900 leading-tight">
                    {getLocalizedText(activeOpenedArticle.title, language) || activeOpenedArticle.slug}
                  </h3>
                  {getLocalizedText(activeOpenedArticle.subtitle, language) && (
                    <p className="text-sm font-academic-body italic text-stone-600 leading-relaxed">
                      {getLocalizedText(activeOpenedArticle.subtitle, language)}
                    </p>
                  )}
                </div>

                <p className="text-sm sm:text-base font-academic-body text-stone-800 leading-relaxed max-w-4xl">
                  {getLocalizedText(activeOpenedArticle.abstract, language)}
                </p>

                {/* Full Article Paragraphs + Article-Unique Visual Side-by-Side */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-3 border-t border-stone-200 items-start">
                  <div className="lg:col-span-7 space-y-3 text-sm sm:text-base font-academic-body text-stone-800 leading-relaxed">
                    {(() => {
                      const paragraphs = getLocalizedArray(activeOpenedArticle.contentParagraphs, language);
                      if (paragraphs.length === 0) return null;
                      return paragraphs.map((p, idx) => <p key={idx}>{p}</p>);
                    })()}
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                    <ArticleTopicAnimation article={activeOpenedArticle} language={language} compact />
                    <ArticleUniqueVisual article={activeOpenedArticle} language={language} compact />
                    <Suspense fallback={null}>
                      <ArticleAudioPlayer
                        article={activeOpenedArticle}
                        language={language}
                        voicePersona={voicePersona}
                      />
                    </Suspense>
                  </div>
                </div>

                {/* 3-Stage Companion: 1. Teknik Temel -> 2. Felsefi/Etik Analiz -> 3. 5 Soruluk Kolay-Orta Quiz */}
                <ArticleStructuredCompanion article={activeOpenedArticle} language={language} />

                {/* Article-Unique Video & Interactive Simulation */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  <Suspense fallback={null}>
                    <ArticleExplainerVideo article={activeOpenedArticle} language={language} />
                  </Suspense>
                  <Suspense fallback={null}>
                    <ArticleSimulation
                      article={activeOpenedArticle}
                      language={language}
                      onOpenFullAnalysisModal={onOpenFullAnalysis}
                    />
                  </Suspense>
                </div>

                {/* Direct Action Links for Full Analysis Modal / Corpus Position */}
                <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenFullAnalysis(activeOpenedArticle)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-sans font-semibold text-white bg-[#1E3A8A] hover:bg-[#172D6B] rounded-xs transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{ui.openFullAnalysisBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onJumpToCorpusArticle(activeOpenedArticle)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-sans font-medium text-stone-900 bg-[#F2EFE7] hover:bg-stone-200 border border-stone-300 rounded-xs transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{ui.goToArticleInCorpusBtn}</span>
                  </button>
                </div>
              </div>

              {/* Conceptual Comprehension Priority Queue Beneath Opened Article */}
              {priorityQueueIndex && (
                <ArticlePriorityQueuePanel
                  article={activeOpenedArticle}
                  language={language}
                  priorityQueueIndex={priorityQueueIndex}
                  onSelectArticle={handleOpenArticleDirectly}
                />
              )}

              {/* REQUIRED: Show all other articles at this exact classification level directly beneath the opened article */}
              <SameLevelTaxonomyArticles
                article={activeOpenedArticle}
                language={language}
                taxonomyTree={taxonomyTree}
                onSelectArticle={handleOpenArticleDirectly}
              />
            </div>
          )}

          {/* Quiet KVKK & GDPR Privacy Notice (zero cookies, zero profiling) */}
          <div className="pt-3 border-t border-stone-200 flex items-start gap-2 text-[11px] font-sans text-stone-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
            <span>{ui.kvkkGdprNotice}</span>
          </div>
        </div>
      )}
    </section>
  );
};
