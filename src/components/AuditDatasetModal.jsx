import { useState, useRef } from 'react';
import {
  X,
  Database,
  Upload,
  RotateCcw,
  Download,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';
import { CORRIDORS, DATASET_META } from '../data/corridorsData';
import { analyzeForecastCsv } from '../utils/csvAnalyzer';

function fmt(num, decimals = 2, signed = false) {
  const fixed = Math.abs(num).toFixed(decimals).replace('.', ',');
  if (signed) {
    if (num > 0) return `+${fixed}`;
    if (num < 0) return `-${fixed}`;
  }
  return num < 0 ? `-${fixed}` : fixed;
}

export default function AuditDatasetModal({
  isOpen,
  onClose,
  selectedCode,
  onSelectCorridor,
}) {
  const [rows, setRows] = useState(CORRIDORS);
  const [totalRecords, setTotalRecords] = useState(DATASET_META.totalRecords);
  const [isCustomCsv, setIsCustomCsv] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const risingUnderCount = rows.filter((r) => r.rising.bias < 0).length;

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const res = analyzeForecastCsv(String(ev.target?.result || ''));
        setRows(res.stations);
        setTotalRecords(res.totalRecords);
        setIsCustomCsv(true);
      } catch (err) {
        setErrorMsg(err.message || 'Erro ao processar CSV.');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleRestore = () => {
    setRows(CORRIDORS);
    setTotalRecords(DATASET_META.totalRecords);
    setIsCustomCsv(false);
    setErrorMsg(null);
  };

  const handleExport = () => {
    const lines = [
      `# Auditoria Oficial das 7 Estações — RotaClima Pro (Rios em Foco)`,
      `Total analisado: ${totalRecords.toLocaleString('pt-BR')} pares diários (${rows.length} estações).`,
      `Viés negativo na subida: ${risingUnderCount}/${rows.length} estações.`,
      ``,
      `| Estação | Reg. | MAE Geral | Viés Subida (MAE) | MAE Descida | Pior Subest. (≥P75) | Maior Lacuna |`,
      `|---|---:|---:|---:|---:|---:|---:|`,
      ...rows.map(
        (r) =>
          `| ${r.code} | ${r.records} | ${fmt(r.mae, 4)} m | ${fmt(
            r.rising.bias,
            3,
            true
          )} m (${fmt(r.rising.mae, 3)} m) | ${fmt(r.falling.mae, 3)} m | ${fmt(
            r.highP75.worstUnder,
            2
          )} m | ${r.gaps.maxGapDays}d (${r.gaps.gapCount} lacunas) |`
      ),
      ``,
      `## Nota Metodológica`,
      DATASET_META.methodologyNote,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'auditoria-7-estacoes-rotaclima-pro.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5 animate-fade-slide"
      role="dialog"
      aria-modal="true"
      aria-label="Auditoria das 7 Estações do Dataset Completo"
    >
      <div className="w-full max-w-5xl max-h-[92vh] rounded-2xl border border-[#27272A] bg-[#121215] shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#27272A] bg-[#18181B]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/35 flex items-center justify-center text-blue-400">
              <Database className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white">
                  Auditoria das 7 Estações (forecast_vs_ana.csv)
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 border border-red-500/35">
                  {risingUnderCount}/{rows.length} subestimam na subida
                </span>
              </div>
              <p className="text-[11px] font-mono text-zinc-400">
                {totalRecords.toLocaleString('pt-BR')} pares diários • Google Flood Forecasting API vs. ANA ({DATASET_META.periodLabel})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#111114] hover:bg-zinc-800 border border-[#27272A] px-2.5 py-1.5 text-[11px] font-semibold text-zinc-200 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-blue-400" />
              Importar CSV
            </button>
            {isCustomCsv && (
              <button
                type="button"
                onClick={handleRestore}
                className="inline-flex items-center gap-1 rounded-lg bg-[#111114] hover:bg-zinc-800 border border-[#27272A] px-2.5 py-1.5 text-[11px] text-zinc-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Oficial
              </button>
            )}
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 px-2.5 py-1.5 text-[11px] font-bold text-zinc-950 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar .md
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
              aria-label="Fechar auditoria"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {errorMsg && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/15 px-3.5 py-2 text-xs text-red-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              {errorMsg}
            </div>
          )}

          {/* Full 7-Station Table */}
          <div className="rounded-xl border border-[#27272A] bg-[#18181B] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#27272A] bg-[#111114] text-[10px] font-mono uppercase text-zinc-400">
                    <th className="py-2.5 px-3.5">Estação / Corredor</th>
                    <th className="py-2.5 px-2.5 text-right">Reg.</th>
                    <th className="py-2.5 px-2.5 text-right">MAE Geral</th>
                    <th className="py-2.5 px-2.5 text-right">Viés na Subida</th>
                    <th className="py-2.5 px-2.5 text-right">MAE Subida</th>
                    <th className="py-2.5 px-2.5 text-right">MAE Descida</th>
                    <th className="py-2.5 px-2.5 text-right">Pior Subest. (≥P75)</th>
                    <th className="py-2.5 px-3.5 text-right">Maior Lacuna</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#27272A]/80 font-mono">
                  {rows.map((r) => {
                    const isSelected = r.code === selectedCode;
                    return (
                      <tr
                        key={r.code}
                        onClick={() => {
                          if (!isCustomCsv) {
                            onSelectCorridor(r.code);
                            onClose();
                          }
                        }}
                        className={`transition-colors ${
                          !isCustomCsv ? 'cursor-pointer' : ''
                        } ${
                          isSelected ? 'bg-blue-500/12' : 'hover:bg-zinc-800/45'
                        }`}
                      >
                        <td className="py-2.5 px-3.5 font-sans">
                          <p className="font-mono font-bold text-white text-xs">
                            {r.code}
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            {r.corridorName || r.name}
                          </p>
                        </td>
                        <td className="py-2.5 px-2.5 text-right text-zinc-300">
                          {r.records}
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-semibold text-white">
                          {fmt(r.mae, 4)} m
                        </td>
                        <td className="py-2.5 px-2.5 text-right text-red-300 font-semibold">
                          {fmt(r.rising.bias, 3, true)} m
                        </td>
                        <td className="py-2.5 px-2.5 text-right text-red-200">
                          {fmt(r.rising.mae, 3)} m
                        </td>
                        <td className="py-2.5 px-2.5 text-right text-blue-300">
                          {fmt(r.falling.mae, 3)} m
                        </td>
                        <td
                          className={`py-2.5 px-2.5 text-right font-bold ${
                            Math.abs(r.highP75.worstUnder) >= 1.5
                              ? 'text-red-400'
                              : 'text-zinc-200'
                          }`}
                        >
                          {fmt(r.highP75.worstUnder, 2)} m
                        </td>
                        <td
                          className={`py-2.5 px-3.5 text-right ${
                            r.gaps.maxGapDays >= 50
                              ? 'text-amber-300 font-bold'
                              : 'text-zinc-300'
                          }`}
                        >
                          {r.gaps.maxGapDays} dias ({r.gaps.gapCount})
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Methodological Transparency Note */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
              <BookOpen className="w-4 h-4" />
              Nota de Transparência Metodológica
            </div>
            <p className="text-xs text-zinc-200 leading-relaxed">
              {DATASET_META.methodologyNote}
            </p>
            <p className="text-[10px] font-mono text-zinc-400">
              Referência: {DATASET_META.reference}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
