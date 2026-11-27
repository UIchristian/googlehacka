import {
  Sparkles,
  DollarSign,
  Truck,
  CheckCircle2,
  Send,
  ArrowRight,
  Package,
} from 'lucide-react';

export default function GeminiDispatchCard({
  corridor,
  onOpenCarrierModal,
  bulletinSent,
}) {
  const { gemini, decisionTone } = corridor;
  const isRed = decisionTone === 'red';
  const isEmerald = decisionTone === 'emerald';

  return (
    <section className="rounded-2xl border border-[#27272A] bg-[#18181B] flex flex-col overflow-hidden h-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[#27272A] bg-[#141417]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/35 flex items-center justify-center text-blue-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-white leading-tight">
              Assistente Executivo Gemini
            </h2>
            <p className="text-[10px] text-zinc-400">
              Interpretação operacional dos cálculos Python (sem inventar métricas)
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/12 border border-blue-500/30 text-blue-300">
          Gemini 2.5
        </span>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
        {/* Block 1: Impacto Financeiro & Estoque */}
        <div className="space-y-3">
          <div
            className={`rounded-xl border p-3.5 ${
              isRed
                ? 'border-red-500/40 bg-red-500/10'
                : isEmerald
                ? 'border-emerald-500/35 bg-emerald-500/10'
                : 'border-amber-500/40 bg-amber-500/10'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-zinc-300 font-semibold">
                <DollarSign
                  className={`w-3.5 h-3.5 ${
                    isRed
                      ? 'text-red-400'
                      : isEmerald
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }`}
                />
                Impacto Financeiro &amp; Estoque
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-white bg-zinc-950/75 px-2 py-0.5 rounded border border-white/10">
                <Package className="w-3 h-3 text-zinc-400" />
                {gemini.cargoAtRisk}
              </span>
            </div>

            <p className="text-xs sm:text-[13px] font-medium text-zinc-100 leading-relaxed mt-1">
              {gemini.financialSummary}
            </p>
          </div>

          {/* Concise Action Plan List */}
          <div className="space-y-1.5">
            <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Ações Recomendadas para o Gestor
            </p>
            <ul className="space-y-1.5">
              {gemini.actions.map((act) => (
                <li
                  key={act}
                  className="flex items-start gap-2 rounded-xl bg-[#111114] border border-[#27272A] px-3 py-2 text-xs text-zinc-200 leading-snug"
                >
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                      isRed
                        ? 'text-red-400'
                        : isEmerald
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  />
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Block 2: Ação com Transportadora / Motorista */}
        <div className="rounded-xl border border-[#27272A] bg-[#111114] p-3.5 space-y-3">
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
              <Truck className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                Ação com Transportadora / Motorista
              </p>
              <p className="text-xs font-semibold text-zinc-100 mt-0.5 leading-snug">
                {gemini.carrierActionLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenCarrierModal}
            className={`w-full flex items-center justify-between gap-2 rounded-xl px-3.5 py-3 text-xs font-bold transition-all cursor-pointer shadow-lg ${
              bulletinSent
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/40'
                : 'bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-zinc-950 shadow-emerald-500/15'
            }`}
          >
            <span className="flex items-center gap-2">
              <Send className="w-4 h-4 shrink-0" />
              <span>
                {bulletinSent
                  ? 'Boletim Enviado à Transportadora (Ver novamente)'
                  : 'Copiar / Enviar Boletim para Transportadora'}
              </span>
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </section>
  );
}
