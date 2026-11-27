import { useState, useEffect } from 'react';
import {
  CloudSun,
  Sun,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Waves,
  ShieldAlert,
  Clock,
  Table2,
  MapPin,
  ArrowRight,
  Volume2,
  Square,
  Type,
  Contrast,
  FileDown,
  Building2,
} from 'lucide-react';
import {
  CORRIDORS,
  PRIMARY_CORRIDOR_CODES,
  SECONDARY_CORRIDOR_CODES,
} from './data/corridorsData';
import CargoRoiSimulator, {
  computeCargoSimulation,
} from './components/CargoRoiSimulator';
import ForecastChartCard from './components/ForecastChartCard';
import GeminiDispatchCard from './components/GeminiDispatchCard';
import CarrierBulletinModal from './components/CarrierBulletinModal';
import AuditDatasetModal from './components/AuditDatasetModal';

function fmt(num, decimals = 2) {
  return num.toFixed(decimals).replace('.', ',');
}

function formatBRL(val) {
  return val.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });
}

export default function App() {
  const [selectedCode, setSelectedCode] = useState('ANA_13578000');
  const [isCarrierModalOpen, setIsCarrierModalOpen] = useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [sentByCode, setSentByCode] = useState({});

  // Interactive Cargo & SaaS ROI Simulator State
  const [trucksCount, setTrucksCount] = useState(6);
  const [valuePerTruckK, setValuePerTruckK] = useState(60);
  const [cargoTypeId, setCargoTypeId] = useState('perishable');

  // Accessibility Toolbar States (Audio Readout + Large Text + High Contrast)
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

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

  const simResult = computeCargoSimulation({
    corridor: activeCorridor,
    trucksCount,
    valuePerTruckK,
    cargoTypeId,
  });

  // Sync accessibility classes onto <html>
  useEffect(() => {
    document.documentElement.classList.toggle('a11y-large-text', largeText);
  }, [largeText]);

  useEffect(() => {
    document.documentElement.classList.toggle(
      'a11y-high-contrast',
      highContrast
    );
  }, [highContrast]);

  // Stop speech when switching corridors or unmounting
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    setIsSpeaking(false);
  }, [selectedCode]);

  const handleToggleAudio = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const speechText = `Resumo executivo RotaClima Pro para ${
      activeCorridor.corridorName
    }. Decisão: ${activeCorridor.decisionBadge}. ${
      activeCorridor.verdictHeadline
    }. O Google prevê ${fmt(
      activeCorridor.forecast.rawApi
    )} metros, mas com a margem de segurança da ANA o nível esperado é de ${fmt(
      activeCorridor.forecast.expectedReal
    )} metros. Para sua remessa simulada de ${trucksCount} caminhões no valor de ${formatBRL(
      simResult.totalShipmentValue
    )}, seguir esta recomendação gera economia estimada de ${formatBRL(
      simResult.estimatedSavings
    )}.`;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(speechText);
      utterance.lang = 'pt-BR';
      utterance.rate = 1.02;
      const voices = window.speechSynthesis.getVoices();
      const ptVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith('pt-br')
      );
      if (ptVoice) utterance.voice = ptVoice;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  const handleExportExecutiveSummary = () => {
    const content = [
      `# Resumo Executivo de Despacho — RotaClima Pro (SaaS B2B)`,
      `**Empresa:** Distribuidora TransBrasil Ltda. (Plano Empresarial Pro)`,
      `**Corredor Analisado:** ${activeCorridor.corridorName} (${activeCorridor.regionShort} • ${activeCorridor.code})`,
      `**Decisão Recomendada:** ${activeCorridor.decisionBadge} — ${activeCorridor.verdictHeadline}`,
      ``,
      `## 1. Diagnóstico Hidrológico Calibrado`,
      `- Previsão Comum (Google Flood API): ${fmt(activeCorridor.forecast.rawApi)} m`,
      `- Margem de Segurança RotaClima (Python + ANA): ${activeCorridor.forecast.calibratedMargin}`,
      `- Nível Real Esperado: ${fmt(activeCorridor.forecast.expectedReal)} m (Limite de atenção P75: ${fmt(activeCorridor.p75Level)} m)`,
      `- Confiabilidade da Estação: ${activeCorridor.reliabilityScore}/100 (${activeCorridor.gaps.gapCount} falhas históricas de sinal, máx. ${activeCorridor.gaps.maxGapDays} dias)`,
      ``,
      `## 2. Impacto Financeiro na Sua Operação (Simulador)`,
      `- Frota programada: ${trucksCount} caminhões (${simResult.cargoType.label})`,
      `- Valor total da remessa: ${formatBRL(simResult.totalShipmentValue)}`,
      `- Economia / Prejuízo evitado hoje: ${formatBRL(simResult.estimatedSavings)} (~${simResult.roiMultiple}x a assinatura mensal do SaaS)`,
      ``,
      `## 3. Ações Recomendadas (Gemini)`,
      ...activeCorridor.gemini.actions.map((a, i) => `${i + 1}. ${a}`),
      ``,
      `---`,
      `*Base científica: 3.469 pares diários auditados (Google Flood Forecasting API vs. ANA — Desafio Rios em Foco, Google Campus SP + IPT).*`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resumo-executivo-rotaclima-${activeCorridor.code.toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Visual water-level comparison bar proportions
  const rawVal = activeCorridor.forecast.rawApi;
  const realVal = activeCorridor.forecast.expectedReal;
  const limitVal = activeCorridor.p75Level;
  const barMax = Math.max(rawVal, realVal, limitVal) * 1.15;

  const rawPct = Math.min(96, Math.max(12, (rawVal / barMax) * 100));
  const realPct = Math.min(98, Math.max(14, (realVal / barMax) * 100));
  const limitPct = Math.min(92, Math.max(18, (limitVal / barMax) * 100));

  return (
    <div className="min-h-screen bg-light-grid text-slate-900 flex flex-col">
      {/* Skip Link for Keyboard / Screen Reader Accessibility */}
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-blue-700 focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
      >
        Pular para o conteúdo principal
      </a>

      {/* Accessible Live Announcement for Screen Readers */}
      <div className="sr-only" aria-live="polite">
        Corredor selecionado: {activeCorridor.corridorName}. Decisão:{' '}
        {activeCorridor.decisionBadge}. {activeCorridor.verdictHeadline}
      </div>

      {/* EXECUTIVE SAAS HEADER + ACCESSIBILITY BAR */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* SaaS Brand + B2B Customer Context */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-700 text-white flex items-center justify-center shadow-xs">
              <CloudSun className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display font-bold text-lg tracking-tight text-slate-900">
                  RotaClima <span className="text-blue-700">Pro</span>
                </span>
                <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                  <Building2 className="w-3 h-3 text-blue-700" />
                  Distribuidora TransBrasil • Plano Empresarial
                </span>
              </div>
            </div>
          </div>

          {/* Right Controls: Accessibility Tools + Audit + Executive Export */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Audio Summary Readout */}
            <button
              type="button"
              onClick={handleToggleAudio}
              aria-pressed={isSpeaking}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                isSpeaking
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
              }`}
              title="Ouvir resumo em voz alta (Acessibilidade)"
            >
              {isSpeaking ? (
                <Square className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-blue-700" />
              )}
              <span>{isSpeaking ? 'Parar Áudio' : 'Ouvir Resumo'}</span>
            </button>

            {/* Font Size Toggle */}
            <button
              type="button"
              onClick={() => setLargeText((v) => !v)}
              aria-pressed={largeText}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                largeText
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
              }`}
              title="Aumentar tamanho do texto (Leitura Fácil)"
            >
              <Type className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Fonte Maior</span>
            </button>

            {/* High Contrast / Colorblind Safe Mode */}
            <button
              type="button"
              onClick={() => setHighContrast((v) => !v)}
              aria-pressed={highContrast}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                highContrast
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
              }`}
              title="Ativar Alto Contraste"
            >
              <Contrast className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Alto Contraste</span>
            </button>

            {/* Scientific Base Modal */}
            <button
              type="button"
              onClick={() => setIsAuditModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 px-3 py-2 text-xs font-bold text-slate-800 transition-colors cursor-pointer"
            >
              <Table2 className="w-3.5 h-3.5 text-blue-700" />
              <span className="hidden sm:inline">7 Estações ANA</span>
            </button>

            {/* Export Executive Report CTA */}
            <button
              type="button"
              onClick={handleExportExecutiveSummary}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors cursor-pointer"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Resumo Executivo</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main
        id="conteudo-principal"
        className="flex-1 w-full max-w-[1480px] mx-auto px-4 sm:px-6 py-5 space-y-5"
      >
        {/* DESTINATION ROUTE SELECTOR */}
        <section aria-label="Seleção de rota de entrega" className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Para onde sua carga vai hoje? Selecione o corredor logístico:
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-600 mr-1">
                Mais rotas monitoradas:
              </span>
              {secondaryCorridors.map((c) => {
                const active = c.code === activeCorridor.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCode(c.code)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400 hover:text-slate-950'
                    }`}
                  >
                    {c.regionShort.split('•')[0].trim()}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {primaryCorridors.map((c) => {
              const active = c.code === activeCorridor.code;
              const prefix =
                c.decisionTone === 'red'
                  ? '● [BLOQUEIO]'
                  : c.decisionTone === 'emerald'
                  ? '✓ [LIVRE]'
                  : '▲ [CAUTELA]';

              const badgeClass = {
                red: 'bg-red-50 text-red-800 border-red-300',
                amber: 'bg-amber-50 text-amber-900 border-amber-300',
                emerald: 'bg-emerald-50 text-emerald-800 border-emerald-300',
              }[c.decisionTone];

              const activeCardClass = {
                red: 'border-red-600 bg-white ring-2 ring-red-600/20 shadow-md',
                amber: 'border-amber-600 bg-white ring-2 ring-amber-600/20 shadow-md',
                emerald: 'border-emerald-600 bg-white ring-2 ring-emerald-600/20 shadow-md',
              }[c.decisionTone];

              return (
                <button
                  key={c.code}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCode(c.code)}
                  className={`a11y-card text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                    active
                      ? activeCardClass
                      : 'border-slate-200 bg-white hover:border-slate-400 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badgeClass}`}
                    >
                      {highContrast ? `${prefix} ${c.decisionBadge}` : c.decisionBadge}
                    </span>
                    <span className="text-[10px] font-mono font-semibold text-slate-500">
                      {c.code.replace('ANA_', 'ANA ')}
                    </span>
                  </div>

                  <p className="text-sm font-bold text-slate-900 truncate">
                    {c.regionShort}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5 truncate">
                    {c.corridorName}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* HERO DISPATCH VERDICT CARD */}
        <section
          aria-labelledby="verdict-heading"
          className={`a11y-card rounded-2xl border bg-white shadow-xs overflow-hidden ${
            isRed
              ? 'border-red-300'
              : isEmerald
              ? 'border-emerald-300'
              : 'border-amber-300'
          }`}
        >
          <div
            className={`px-5 py-4 border-b flex flex-wrap items-center justify-between gap-4 ${
              isRed
                ? 'bg-red-50/90 border-red-200'
                : isEmerald
                ? 'bg-emerald-50/90 border-emerald-200'
                : 'bg-amber-50/90 border-amber-200'
            }`}
          >
            <div className="flex items-start gap-3.5 min-w-0 flex-1">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
                  isRed
                    ? 'bg-red-700 text-white'
                    : isEmerald
                    ? 'bg-emerald-700 text-white'
                    : 'bg-amber-600 text-white'
                }`}
                aria-hidden="true"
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
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-700 mb-0.5">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-600" />
                    {activeCorridor.corridorName} • {activeCorridor.regionShort}
                  </span>
                </div>
                <h1
                  id="verdict-heading"
                  className={`text-lg sm:text-2xl font-display font-bold tracking-tight leading-snug ${
                    isRed
                      ? 'text-red-950'
                      : isEmerald
                      ? 'text-emerald-950'
                      : 'text-amber-950'
                  }`}
                >
                  {activeCorridor.verdictHeadline}
                </h1>
                <p className="text-xs sm:text-sm text-slate-800 mt-1 max-w-4xl leading-relaxed">
                  {activeCorridor.verdictSub}
                </p>
              </div>
            </div>

            <span className="shrink-0 text-xs font-bold px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 shadow-2xs">
              {activeCorridor.forecast.windowTag}
            </span>
          </div>

          <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-800">
                    <Waves className="w-3.5 h-3.5" />
                    O que o Google prevê
                  </span>
                  <p className="text-2xl sm:text-3xl font-display font-bold font-mono text-slate-900 mt-1">
                    {fmt(rawVal)} m
                  </p>
                </div>
                <p className="text-[11px] text-slate-600 mt-2">
                  {activeCorridor.forecast.rawNote}
                </p>
              </div>

              <div className="rounded-xl border border-amber-300 bg-amber-50/60 p-3.5 flex flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-900">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Margem de Segurança
                  </span>
                  <p
                    className={`text-2xl sm:text-3xl font-display font-bold font-mono mt-1 ${
                      isEmerald ? 'text-emerald-800' : 'text-amber-800'
                    }`}
                  >
                    {activeCorridor.forecast.calibratedMargin}
                  </p>
                </div>
                <p className="text-[11px] text-slate-700 mt-2">
                  {activeCorridor.forecast.marginNote}
                </p>
              </div>

              <div
                className={`rounded-xl border p-3.5 flex flex-col justify-between ${
                  isRed
                    ? 'border-red-300 bg-red-50/80'
                    : isEmerald
                    ? 'border-emerald-300 bg-emerald-50/80'
                    : 'border-amber-300 bg-amber-50/80'
                }`}
              >
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold ${
                      isRed
                        ? 'text-red-800'
                        : isEmerald
                        ? 'text-emerald-800'
                        : 'text-amber-900'
                    }`}
                  >
                    {isEmerald ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5" />
                    )}
                    Nível Real Esperado
                  </span>
                  <p className="text-2xl sm:text-3xl font-display font-bold font-mono text-slate-900 mt-1">
                    {fmt(realVal)} m
                  </p>
                </div>
                <p className="text-[11px] font-semibold text-slate-800 mt-2">
                  {activeCorridor.forecast.expectedNote}
                </p>
              </div>
            </div>

            {/* Visual Water-Level Bar */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900">
                  Régua Visual de Segurança
                </span>
                <span className="font-mono text-[11px] font-bold text-amber-800">
                  Limite da bacia: {fmt(limitVal)} m
                </span>
              </div>

              <div className="space-y-2.5 pt-1">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-700 font-medium mb-1">
                    <span>Previsão Comum</span>
                    <span className="font-mono font-bold">{fmt(rawVal)} m</span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-200 relative overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-500"
                      style={{ width: `${rawPct}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-900"
                      style={{ left: `${limitPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-900 font-bold mb-1">
                    <span>Nível Esperado c/ Margem</span>
                    <span className="font-mono">{fmt(realVal)} m</span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-200 relative overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isRed
                          ? 'bg-red-600'
                          : isEmerald
                          ? 'bg-emerald-600'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${realPct}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-900"
                      style={{ left: `${limitPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-700">
                <span>
                  Confiabilidade da estação:{' '}
                  <strong className="text-slate-900">
                    {activeCorridor.reliabilityScore}/100
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1 text-amber-900 bg-amber-100 px-2 py-0.5 rounded-md font-semibold">
                  <Clock className="w-3 h-3" />
                  Falhas de sinal: até {activeCorridor.gaps.maxGapDays}d
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 1. CARGO & SAAS ROI SIMULATOR (MAKES THE BUSINESS VALUE OBVIOUS!) */}
        <CargoRoiSimulator
          corridor={activeCorridor}
          trucksCount={trucksCount}
          setTrucksCount={setTrucksCount}
          valuePerTruckK={valuePerTruckK}
          setValuePerTruckK={setValuePerTruckK}
          cargoTypeId={cargoTypeId}
          setCargoTypeId={setCargoTypeId}
          simResult={simResult}
        />

        {/* 2 & 3. RIVER CHART + GEMINI ACTION PLAN */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
          <div className="xl:col-span-7">
            <ForecastChartCard corridor={activeCorridor} />
          </div>
          <div className="xl:col-span-5">
            <GeminiDispatchCard
              corridor={activeCorridor}
              simResult={simResult}
              onOpenCarrierModal={() => setIsCarrierModalOpen(true)}
              bulletinSent={Boolean(sentByCode[activeCorridor.code])}
            />
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <p className="leading-relaxed max-w-4xl">
            <strong className="text-slate-800">Transparência Científica:</strong>{' '}
            3.469 registros diários auditados entre Google Flood Forecasting API e ANA (Desafio Rios em Foco • Google Campus SP + IPT). Cálculos estatísticos em Python; plano operacional gerado pelo Gemini.
          </p>
          <button
            type="button"
            onClick={() => setIsAuditModalOpen(true)}
            className="text-xs font-bold text-blue-700 hover:text-blue-900 underline underline-offset-2 cursor-pointer shrink-0"
          >
            Ver tabela completa das 7 estações →
          </button>
        </div>
      </footer>

      {/* Modals */}
      <CarrierBulletinModal
        isOpen={isCarrierModalOpen}
        onClose={() => setIsCarrierModalOpen(false)}
        corridor={activeCorridor}
        alreadySent={Boolean(sentByCode[activeCorridor.code])}
        onConfirmSend={() =>
          setSentByCode((prev) => ({ ...prev, [activeCorridor.code]: true }))
        }
      />

      <AuditDatasetModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        selectedCode={activeCorridor.code}
        onSelectCorridor={setSelectedCode}
      />
    </div>
  );
}
