import { useState, useEffect, useRef } from 'react';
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

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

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
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-3 sm:p-5 animate-fade-slide"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-modal-title"
    >
      <div className="w-full max-w-5xl max-h-[92vh] rounded-2xl border border-slate-200 bg-white shadow-2xl flex flex-col overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
              <Database className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id="audit-modal-title"
                  className="text-sm sm:text-base font-bold text-slate-900"
                >
                  Base Científica Auditada — 7 Estações da ANA
                </h3>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-50 text-red-800 border border-red-200">
                  {risingUnderCount}/{rows.length} subestimam na subida do rio
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {totalRecords.toLocaleString('pt-BR')} medições diárias comparando Google Flood Forecasting API vs. ANA ({DATASET_META.periodLabel})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-blue-600" />
              Importar CSV
            </button>
            {isCustomCsv && (
              <button
                type="button"
                onClick={handleRestore}
                className="inline-flex items-center gap-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Padrão
              </button>
            )}
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Baixar Relatório (.md)
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 cursor-pointer"
              aria-label="Fechar auditoria"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {errorMsg && (
            <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" />
              {errorMsg}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-600">
                    <th className="py-3 px-4">Corredor / Estação</th>
                    <th className="py-3 px-2.5 text-right">Dias</th>
                    <th className="py-3 px-2.5 text-right">Erro Médio</th>
                    <th className="py-3 px-2.5 text-right">Viés na Subida</th>
                    <th className="py-3 px-2.5 text-right">Erro Subida</th>
                    <th className="py-3 px-2.5 text-right">Erro Descida</th>
                    <th className="py-3 px-2.5 text-right">Pior Falha na Cheia</th>
                    <th className="py-3 px-4 text-right">Falha de Sinal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono">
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
                          isSelected ? 'bg-blue-50/90' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3 px-4 font-sans">
                          <p className="font-bold text-slate-900 text-xs">
                            {r.corridorName || r.name}
                          </p>
                          <p className="text-[11px] font-mono text-slate-500">
                            {r.code}
                          </p>
                        </td>
                        <td className="py-3 px-2.5 text-right text-slate-700">
                          {r.records}
                        </td>
                        <td className="py-3 px-2.5 text-right font-semibold text-slate-900">
                          {fmt(r.mae, 3)} m
                        </td>
                        <td className="py-3 px-2.5 text-right text-red-700 font-semibold">
                          {fmt(r.rising.bias, 2, true)} m
                        </td>
                        <td className="py-3 px-2.5 text-right text-red-800">
                          {fmt(r.rising.mae, 2)} m
                        </td>
                        <td className="py-3 px-2.5 text-right text-blue-800">
                          {fmt(r.falling.mae, 2)} m
                        </td>
                        <td
                          className={`py-3 px-2.5 text-right font-bold ${
                            Math.abs(r.highP75.worstUnder) >= 1.5
                              ? 'text-red-700'
                              : 'text-slate-900'
                          }`}
                        >
                          {fmt(r.highP75.worstUnder, 2)} m
                        </td>
                        <td
                          className={`py-3 px-4 text-right ${
                            r.gaps.maxGapDays >= 50
                              ? 'text-amber-800 font-bold'
                              : 'text-slate-700'
                          }`}
                        >
                          até {r.gaps.maxGapDays} dias ({r.gaps.gapCount}×)
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-900">
              <BookOpen className="w-4 h-4" />
              Metodologia Científica &amp; Limitações (Desafio Rios em Foco)
            </div>
            <p className="text-xs text-slate-800 leading-relaxed">
              {DATASET_META.methodologyNote}
            </p>
            <p className="text-[11px] font-mono text-slate-600">
              Referência: {DATASET_META.reference}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
