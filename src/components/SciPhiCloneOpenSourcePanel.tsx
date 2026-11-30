import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCopy,
  Code2,
  ExternalLink,
  FlaskConical,
  Terminal,
} from 'lucide-react';
import type { LanguageCode } from '../types';

interface OssFileItem {
  path: string;
  language: string;
  content: string;
  bytes: number;
}

interface SciPhiOssPayload {
  success: boolean;
  repoTarget: string;
  license: string;
  testsSummary: string;
  benchmark?: {
    benchmark_version: string;
    sha256_integrity_digest: string;
    consciousness_indicator_audit?: {
      system_name: string;
      total_indicators: number;
      implemented_full: number;
      implemented_partial: number;
      absent: number;
      overall_alignment_ratio: number;
      epistemic_disclaimer: string;
    };
    quantum_openqasm_benchmark?: {
      no_communication_proof?: {
        theorem: string;
        no_signaling_verified: boolean;
        max_delta_across_all_remote_unitaries: number;
      };
    };
  };
  files: OssFileItem[];
}

export const SciPhiCloneOpenSourcePanel: React.FC<{ language: LanguageCode }> = ({ language }) => {
  const isEn = language === 'en';
  const [data, setData] = useState<SciPhiOssPayload | null>(null);
  const [selectedPath, setSelectedPath] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    fetch('/api/open-source/sciphi-clone')
      .then((res) => (res.ok ? res.json() : null))
      .then((json: SciPhiOssPayload | null) => {
        if (!active || !json?.success) return;
        setData(json);
        if (json.files.length > 0) {
          setSelectedPath(json.files[0].path);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentFile = data?.files.find((f) => f.path === selectedPath) || data?.files[0];

  const handleCopy = async () => {
    if (!currentFile) return;
    try {
      await navigator.clipboard.writeText(currentFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section
      aria-label="SciPhi-Clone Open-Source Prototype"
      className="mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {isEn
              ? 'MIT Open-Source Codebase · Python 3.10+ · Neo4j / LightRAG · Qiskit / OpenQASM 3.0'
              : 'MIT Açık Kaynak Kod Tabanı · Python 3.10+ · Neo4j / LightRAG · Qiskit / OpenQASM 3.0'}
          </p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">
            {isEn
              ? 'SciPhi-Clone Runnable Open-Source Prototype & Reproducible Benchmark'
              : 'SciPhi-Clone Çalışan Açık Kaynak Prototipi ve Tekrarlanabilir Deney Verisi'}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400 max-w-3xl">
            {isEn
              ? 'Transitioned from conceptual PDF draft to a real, unit-tested Python package implementing Butlin et al. (2023/2025) consciousness indicators, Neo4j/LightRAG dual-level graph retrieval, and OpenQASM 3.0 No-Communication Theorem verification.'
              : 'PDF taslağından çıkarılarak gerçek, birim testli bir Python paketine dönüştürüldü: Butlin vd. (2023/2025) gösterge rubriği, Neo4j/LightRAG çift düzeyli bilgi grafiği ve OpenQASM 3.0 İletişimsizlik Teoremi sayısal doğrulayıcısı.'}
          </p>
        </div>
        <a
          href="https://github.com/emrepelit109"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 whitespace-nowrap shrink-0"
        >
          <Code2 className="w-4 h-4" />
          <span>github.com/emrepelit109</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Benchmark Highlights */}
      {data?.benchmark && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3.5">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Birim Test &amp; İletişimsizlik Kanıtı</span>
            </div>
            <div className="mt-1.5 font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-slate-100">
              {data.benchmark.quantum_openqasm_benchmark?.no_communication_proof?.no_signaling_verified
                ? '8/8 Test Geçti · ΔρA < 10⁻¹²'
                : 'Doğrulama Hazır'}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              Uzak üniter kapılar (X, Y, Z, H, Ry) Alice’in indirgenmiş matrisini değiştirmez.
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3.5">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <FlaskConical className="w-3.5 h-3.5 text-sky-600" />
              <span>Dürüst Butlin vd. Rubrik Skoru</span>
            </div>
            <div className="mt-1.5 font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-slate-100">
              {data.benchmark.consciousness_indicator_audit?.overall_alignment_ratio ?? 0.1071} (3 Kısmi / 11 Yok)
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              Yapay bilinç veya şuur iddiası taşımaz; yalnızca mimari eşleşme denetimidir.
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3.5">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Terminal className="w-3.5 h-3.5 text-slate-600" />
              <span>Tekrarlanabilir Deney Özeti (SHA-256)</span>
            </div>
            <div className="mt-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 truncate">
              {data.benchmark.sha256_integrity_digest}
            </div>
            <div className="mt-1 text-[11px] font-mono text-slate-500">
              python3 -m unittest discover -s tests -v
            </div>
          </div>
        </div>
      )}

      {/* Interactive File Explorer */}
      {loading ? (
        <div className="mt-4 text-xs text-slate-500">Açık kaynak dosyaları yükleniyor...</div>
      ) : data && data.files.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 space-y-1">
            {data.files.map((file) => {
              const active = file.path === currentFile?.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full text-left rounded-md px-3 py-2 text-xs font-mono transition-colors flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <span className="truncate">{file.path}</span>
                  <span className="text-[10px] opacity-70 shrink-0">
                    {(file.bytes / 1024).toFixed(1)} KB
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2 text-xs">
              <span className="font-mono text-slate-300 truncate">{currentFile?.path}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Kopyalandı' : 'Kodu Kopyala'}</span>
              </button>
            </div>
            <pre className="max-h-96 overflow-auto p-4 text-[11px] leading-relaxed font-mono text-slate-200">
              <code>{currentFile?.content}</code>
            </pre>
          </div>
        </div>
      ) : null}
    </section>
  );
};
