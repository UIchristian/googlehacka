import { useState, useEffect } from 'react';
import {
  Sparkles,
  DollarSign,
  Truck,
  CheckCircle2,
  Circle,
  Send,
  ArrowRight,
  Package,
} from 'lucide-react';

function formatBRL(val) {
  return val.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });
}

export default function GeminiDispatchCard({
  corridor,
  simResult,
  onOpenCarrierModal,
  bulletinSent,
}) {
  const { gemini, decisionTone } = corridor;
  const isRed = decisionTone === 'red';
  const isEmerald = decisionTone === 'emerald';

  const [checkedIdx, setCheckedIdx] = useState([]);

  useEffect(() => {
    setCheckedIdx([]);
  }, [corridor.code]);

  const toggleAction = (idx) => {
    setCheckedIdx((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const progressPct = Math.round(
    (checkedIdx.length / gemini.actions.length) * 100
  );

  return (
    <section
      aria-labelledby="gemini-plan-heading"
      className="a11y-card rounded-2xl border border-slate-200 bg-white shadow-xs flex flex-col overflow-hidden h-full"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-5 py-4 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="gemini-plan-heading"
              className="text-sm sm:text-base font-bold text-slate-900 leading-tight"
            >
              3. Plano de Ação para sua Operação
            </h2>
            <p className="text-xs text-slate-600">
              Orientações práticas traduzidas pelo Gemini
            </p>
          </div>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800">
          IA Executiva
        </span>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-4">
          {/* Financial Impact synced with Cargo Simulator */}
          <div
            className={`rounded-xl border p-4 ${
              isRed
                ? 'border-red-300 bg-red-50/80'
                : isEmerald
                ? 'border-emerald-300 bg-emerald-50/80'
                : 'border-amber-300 bg-amber-50/80'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide ${
                  isRed
                    ? 'text-red-800'
                    : isEmerald
                    ? 'text-emerald-800'
                    : 'text-amber-900'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                Proteção de Caixa &amp; Mercadoria
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-slate-300">
                <Package className="w-3.5 h-3.5 text-slate-600" />
                Remessa: {formatBRL(simResult.totalShipmentValue)}
              </span>
            </div>

            <p className="text-xs sm:text-[13.5px] font-medium text-slate-800 leading-relaxed">
              {gemini.financialSummary}
            </p>
          </div>

          {/* Accessible Checklist with Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800">
                Checklist de decisão hoje
              </span>
              <span className="text-slate-600 font-semibold">
                {checkedIdx.length} de {gemini.actions.length} concluídas
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progresso das ações recomendadas"
              className="h-2 w-full rounded-full bg-slate-200 overflow-hidden"
            >
              <div
                className="h-full bg-emerald-600 transition-all duration-300 rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="space-y-2 pt-1">
              {gemini.actions.map((act, idx) => {
                const done = checkedIdx.includes(idx);
                return (
                  <button
                    key={act}
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    onClick={() => toggleAction(idx)}
                    className={`w-full min-h-[44px] text-left flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs transition-all cursor-pointer ${
                      done
                        ? 'bg-emerald-50/70 border-emerald-300 text-slate-600 line-through'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-900 font-medium'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <span className="leading-snug">{act}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Carrier / Driver Action Block */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 no-print">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800 shrink-0 mt-0.5">
              <Truck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                Comunicação com a Transportadora
              </p>
              <p className="text-xs sm:text-[13px] font-semibold text-slate-900 mt-0.5 leading-snug">
                {gemini.carrierActionLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenCarrierModal}
            className={`w-full min-h-[46px] flex items-center justify-between gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-xs ${
              bulletinSent
                ? 'bg-emerald-800 hover:bg-emerald-900 text-white'
                : 'bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white'
            }`}
          >
            <span className="flex items-center gap-2">
              <Send className="w-4 h-4 shrink-0" />
              <span>
                {bulletinSent
                  ? 'Aviso Enviado aos Motoristas (Ver mensagem)'
                  : 'Copiar / Enviar Aviso no WhatsApp'}
              </span>
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </section>
  );
}
