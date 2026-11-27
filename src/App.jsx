import { useState } from 'react';
import {
  CloudRain,
  Sun,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Database,
  Waves,
  SlidersHorizontal,
  Gauge,
  Clock,
  Table2,
  MapPin,
} from 'lucide-react';
import {
  CORRIDORS,
  PRIMARY_CORRIDOR_CODES,
  SECONDARY_CORRIDOR_CODES,
  DATASET_META,
} from './data/corridorsData';
import ForecastChartCard from './components/ForecastChartCard';
import GeminiDispatchCard from './components/GeminiDispatchCard';
import CarrierBulletinModal from './components/CarrierBulletinModal';
import AuditDatasetModal from './components/AuditDatasetModal';

function fmt(num, decimals = 2) {
  return num.toFixed(decimals).replace('.', ',');
}

export default function App() {
  const [selectedCode, setSelectedCode] = useState('ANA_13578000');
  const [isCarrierModalOpen, setIsCarrierModalOpen] = useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [sentByCode, setSentByCode] = useState({});

  const primaryCorridors = PRIMARY_CORRIDOR_CODES.map((c) =>
    CORRIDORS.find((item) => item.code === c)
  ).filter(Boolean);

  const secondaryCorridors = SECONDARY_CORRIDOR_CODES.map((c) =>
    CORRIDORS.find((item) => item.code === c)
  ).filter(Boolean);

  const activeCorridor =
    CORRIDORS.find((item) => item.code === selectedCode) || CORRIDORS[0];

  const isRed = activeCorridor.decisionTone === 'red';
  const isEmerald = activeCorridor.decisionTone === 'emerald';

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 flex flex-col bg-tactical-grid">
      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-[#27272A] bg-[#09090B]/92 backdrop-blur-md">
        <div className="max-w-[1520px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* SaaS Brand + Badge */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500/20 to-emerald-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <CloudRain className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display font-bold text-lg tracking-tight text-white">
                  RotaClima <span className="text-emerald-400">Pro</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#18181B] border border-[#27272A] px-2.5 py-0.5 text-[10px] font-mono font-medium text-blue-300">
                  <Database className="w-3 h-3 text-blue-400" />
                  Inteligência Hidrológica B2B • Dados ANA + Google Flood API
                </span>
              </div>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-400">
              Rios em Foco • Google Campus SP + IPT
            </span>
            <button
              type="button"
              onClick={() => setIsAuditModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#18181B] hover:bg-zinc-800 border border-[#27272A] px-3 py-2 text-xs font-semibold text-zinc-200 transition-colors cursor-pointer"
            >
              <Table2 className="w-3.5 h-3.5 text-blue-400" />
              Auditoria das 7 Estações (3.469 pares)
            </button>
          </div>
        </div>
      </header>

      {/* MAIN 16:9 PITCH DASHBOARD */}
      <main className="flex-1 w-full max-w-[1520px] mx-auto px-4 sm:px-6 py-4 space-y-4">
        {/* 1. SELETOR DE DESTINO LOGÍSTICO (4 Corredores Principais + 3 Secundários) */}
        <section className="space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {primaryCorridors.map((c) => {
              const active = c.code === activeCorridor.code;
              const pillStyle = {
                red: 'bg-red-500/20 text-red-300 border-red-500/40',
                amber: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
                emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
              }[c.decisionTone];

              const activeStyle = {
                red: 'border-red-500/60 bg-red-500/10 ring-1 ring-red-500/30',
                amber: 'border-amber-500/55 bg-amber-500/10 ring-1 ring-amber-500/25',
                emerald: 'border-emerald-500/55 bg-emerald-500/10 ring-1 ring-emerald-500/25',
              }[c.decisionTone];

              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setSelectedCode(c.code)}
                  className={`text-left rounded-2xl border px-3.5 py-3 transition-all cursor-pointer ${
                    active
                      ? activeStyle
                      : 'border-[#27272A] bg-[#18181B] hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-[11px] font-bold text-zinc-300">
                      {c.code}
                    </span>
                    <span
                      className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${pillStyle}`}
                    >
                      {c.decisionBadge}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-white truncate">
                    {c.corridorName}
                  </p>
                  <p className="text-[10px] font-mono text-zinc-400 mt-1 truncate">
                    {c.code === 'ANA_13578000' && 'Subida -0,31m • Pior -2,62m • 29 lacunas'}
                    {c.code === 'ANA_66910000' && 'MAE dobra subida (0,19m) • Pior -1,66m'}
                    {c.code === 'ANA_66070004' && 'MAE 0,047m subida • 0,028m ≥P75'}
                    {c.code === 'ANA_12351000' && 'Erro 0,53m vazante • Lacuna máx 94d'}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Secondary Corridors Compact Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-zinc-500 font-mono text-[10px] uppercase mr-1">
                Demais corredores ANA:
              </span>
              {secondaryCorridors.map((c) => {
                const active = c.code === activeCorridor.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setSelectedCode(c.code)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-[10px] border transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-500/20 text-amber-200 border-amber-500/45 font-bold'
                        : 'bg-[#18181B] text-zinc-400 border-[#27272A] hover:text-zinc-200'
                    }`}
                  >
                    <span>{c.code}</span>
                    <span className="text-zinc-500">•</span>
                    <span className="font-sans">{c.corridorName.replace('Corredor ', '')}</span>
                  </button>
                );
              })}
            </div>
            <span className="text-[10px] font-mono text-zinc-500 hidden lg:inline">
              Semáforo de Despacho em Tempo Real • 7/7 estações auditadas
            </span>
          </div>
        </section>

        {/* 2. HERO CARD — PREVISÃO DE DESPACHO (ESTILO PREVISÃO DO TEMPO EXECUTIVA) */}
        <section
          className={`rounded-2xl border p-4 sm:p-5 relative overflow-hidden ${
            isRed
              ? 'border-red-500/45 bg-gradient-to-r from-red-500/14 via-[#18181B] to-[#18181B]'
              : isEmerald
              ? 'border-emerald-500/40 bg-gradient-to-r from-emerald-500/12 via-[#18181B] to-[#18181B]'
              : 'border-amber-500/45 bg-gradient-to-r from-amber-500/12 via-[#18181B] to-[#18181B]'
          }`}
        >
          {/* Top Verdict Row */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#27272A]">
            <div className="flex items-start gap-3.5 min-w-0 flex-1">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                  isRed
                    ? 'bg-red-500/20 border-red-500/45 text-red-400'
                    : isEmerald
                    ? 'bg-emerald-500/20 border-emerald-500/45 text-emerald-400'
                    : 'bg-amber-500/20 border-amber-500/45 text-amber-400'
                }`}
              >
                {isRed ? (
                  <AlertOctagon className="w-6 h-6" />
                ) : isEmerald ? (
                  <Sun className="w-6 h-6" />
                ) : (
                  <AlertTriangle className="w-6 h-6" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold border ${
                      isRed
                        ? 'bg-red-500/20 text-red-200 border-red-500/45'
                        : isEmerald
                        ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/45'
                        : 'bg-amber-500/20 text-amber-200 border-amber-500/45'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isRed
                          ? 'bg-red-400 animate-pulse'
                          : isEmerald
                          ? 'bg-emerald-400'
                          : 'bg-amber-400 animate-pulse'
                      }`}
                    />
                    VEREDITO DE DESPACHO: {activeCorridor.decisionBadge}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                    <MapPin className="w-3.5 h-3.5 text-blue-400" />
                    {activeCorridor.corridorName} ({activeCorridor.regionShort})
                  </span>
                </div>

                <h1 className="text-lg sm:text-2xl font-display font-bold text-white tracking-tight leading-snug">
                  {activeCorridor.verdictHeadline}
                </h1>
                <p className="text-xs sm:text-[13px] text-zinc-300 mt-1 max-w-4xl leading-relaxed">
                  {activeCorridor.verdictSub}
                </p>
              </div>
            </div>

            <span className="shrink-0 text-[11px] font-mono px-3 py-1.5 rounded-xl bg-[#09090B]/80 border border-[#27272A] text-zinc-200">
              {activeCorridor.forecast.windowTag}
            </span>
          </div>

          {/* 4-Column Side-by-Side Comparison Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4">
            {/* 1. Previsão Bruta (API Google) */}
            <div className="rounded-xl border border-blue-500/25 bg-[#111114] p-3.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase text-blue-400 font-semibold">
                <Waves className="w-3.5 h-3.5" />
                Previsão Bruta (API Google)
              </span>
              <p className="text-2xl sm:text-3xl font-display font-bold font-mono text-white mt-1">
                {fmt(activeCorridor.forecast.rawApi)} m
              </p>
              <p className="text-[11px] text-zinc-400 mt-1">
                {activeCorridor.forecast.rawNote}
              </p>
            </div>

            {/* 2. Margem de Segurança Calibrada (Python + ANA) */}
            <div className="rounded-xl border border-amber-500/30 bg-[#111114] p-3.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase text-amber-400 font-semibold">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Margem Calibrada (Python + ANA)
              </span>
              <p
                className={`text-2xl sm:text-3xl font-display font-bold font-mono mt-1 ${
                  isEmerald ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {activeCorridor.forecast.calibratedMargin}
              </p>
              <p className="text-[11px] text-zinc-400 mt-1">
                {activeCorridor.forecast.marginNote}
              </p>
            </div>

            {/* 3. Nível Real Esperado */}
            <div
              className={`rounded-xl border p-3.5 ${
                isRed
                  ? 'border-red-500/45 bg-red-500/10'
                  : isEmerald
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-amber-500/40 bg-amber-500/10'
              }`}
            >
              <span
                className={`inline-flex items-center gap-1.5 text-[10px] font-mono uppercase font-semibold ${
                  isRed
                    ? 'text-red-300'
                    : isEmerald
                    ? 'text-emerald-300'
                    : 'text-amber-300'
                }`}
              >
                {isEmerald ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5" />
                )}
                Nível Real Esperado
              </span>
              <p className="text-2xl sm:text-3xl font-display font-bold font-mono text-white mt-1">
                {fmt(activeCorridor.forecast.expectedReal)} m
              </p>
              <p className="text-[11px] text-zinc-300 mt-1">
                {activeCorridor.forecast.expectedNote}
              </p>
            </div>

            {/* 4. Índice de Confiabilidade + Lacuna */}
            <div className="rounded-xl border border-[#27272A] bg-[#111114] p-3.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono uppercase text-zinc-400">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Gauge className="w-3.5 h-3.5 text-zinc-400" />
                    Confiabilidade
                  </span>
                  <span
                    className={`font-bold ${
                      isEmerald
                        ? 'text-emerald-400'
                        : isRed
                        ? 'text-red-400'
                        : 'text-amber-300'
                    }`}
                  >
                    {activeCorridor.reliabilityScore}/100
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#09090B] border border-[#27272A] overflow-hidden mt-2">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      activeCorridor.reliabilityScore >= 85
                        ? 'bg-emerald-500'
                        : activeCorridor.reliabilityScore >= 60
                        ? 'bg-amber-400'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${activeCorridor.reliabilityScore}%` }}
                  />
                </div>
                <p className="text-[10px] text-zinc-400 mt-1.5">
                  {activeCorridor.reliabilityLabel}
                </p>
              </div>

              <div
                className={`mt-2 inline-flex items-center gap-1.5 text-[10px] font-mono px-2 py-1 rounded-lg border ${
                  activeCorridor.gaps.maxGapDays >= 50
                    ? 'bg-amber-500/15 text-amber-200 border-amber-500/40'
                    : 'bg-zinc-900 text-zinc-300 border-[#27272A]'
                }`}
              >
                <Clock className="w-3 h-3 text-amber-400 shrink-0" />
                <span>
                  {activeCorridor.gaps.gapCount} lacunas (máx.{' '}
                  <strong>{activeCorridor.gaps.maxGapDays}d</strong>)
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3 & 4. MAIN SPLIT: RISK CONE CHART (7 COLS) + GEMINI EXECUTIVE ASSISTANT (5 COLS) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
          <div className="xl:col-span-7">
            <ForecastChartCard corridor={activeCorridor} />
          </div>
          <div className="xl:col-span-5">
            <GeminiDispatchCard
              corridor={activeCorridor}
              onOpenCarrierModal={() => setIsCarrierModalOpen(true)}
              bulletinSent={Boolean(sentByCode[activeCorridor.code])}
            />
          </div>
        </div>
      </main>

      {/* 5. FOOTER + FULL 7-STATION AUDIT TRIGGER */}
      <footer className="mt-auto border-t border-[#27272A] bg-[#0B0B0E]">
        <div className="max-w-[1520px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-zinc-400">
          <p className="font-mono leading-relaxed max-w-4xl">
            <strong className="text-zinc-300">Transparência Metodológica:</strong>{' '}
            {DATASET_META.methodologyNote}
          </p>
          <button
            type="button"
            onClick={() => setIsAuditModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#18181B] hover:bg-zinc-800 border border-[#27272A] px-3 py-1.5 text-[11px] font-mono font-semibold text-blue-300 shrink-0 cursor-pointer"
          >
            <Table2 className="w-3.5 h-3.5" />
            Ver Tabela das 7 Estações
          </button>
        </div>
      </footer>

      {/* Carrier / Driver Bulletin Modal */}
      <CarrierBulletinModal
        isOpen={isCarrierModalOpen}
        onClose={() => setIsCarrierModalOpen(false)}
        corridor={activeCorridor}
        alreadySent={Boolean(sentByCode[activeCorridor.code])}
        onConfirmSend={() =>
          setSentByCode((prev) => ({ ...prev, [activeCorridor.code]: true }))
        }
      />

      {/* Complete 7-Station Dataset Audit Modal */}
      <AuditDatasetModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        selectedCode={activeCorridor.code}
        onSelectCorridor={setSelectedCode}
      />
    </div>
  );
}
