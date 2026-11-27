import { useState, useEffect } from 'react';
import {
  LineChart,
  CalendarRange,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

function fmt(num, decimals = 2, signed = false) {
  const fixed = Math.abs(num).toFixed(decimals).replace('.', ',');
  if (signed) {
    if (num > 0) return `+${fixed}`;
    if (num < 0) return `-${fixed}`;
  }
  return num < 0 ? `-${fixed}` : fixed;
}

export default function ForecastChartCard({ corridor }) {
  const [chartView, setChartView] = useState('timeseries');
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(corridor.defaultMonth);

  useEffect(() => {
    setHoveredIdx(null);
    setSelectedMonth(corridor.defaultMonth);
  }, [corridor.code, corridor.defaultMonth]);

  const activeMonth =
    corridor.seasonality.find((m) => m.month === selectedMonth) ||
    corridor.seasonality[0];

  const pts = corridor.timeSeries;
  const W = 700;
  const H = 255;
  const padL = 48;
  const padR = 24;
  const padT = 28;
  const padB = 34;

  const allVals = pts
    .flatMap((p) => [p.obs, p.pred, p.coneTop])
    .concat([corridor.p75Level]);
  const minVal = Math.floor((Math.min(...allVals) - 0.6) * 10) / 10;
  const maxVal = Math.ceil((Math.max(...allVals) + 0.6) * 10) / 10;
  const span = Math.max(0.5, maxVal - minVal);

  const xOf = (i) =>
    padL + (i / Math.max(1, pts.length - 1)) * (W - padL - padR);
  const yOf = (v) => padT + ((maxVal - v) / span) * (H - padT - padB);

  const obsPath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(p.obs).toFixed(1)}`)
    .join(' ');
  const predPath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(p.pred).toFixed(1)}`)
    .join(' ');

  const riskConePoints = [
    ...pts.map((p, i) => `${xOf(i).toFixed(1)},${yOf(p.coneTop).toFixed(1)}`),
    ...[...pts]
      .reverse()
      .map((p, revIdx) => {
        const origIdx = pts.length - 1 - revIdx;
        return `${xOf(origIdx).toFixed(1)},${yOf(p.pred).toFixed(1)}`;
      }),
  ].join(' ');

  let peakErrorIdx = 0;
  for (let i = 1; i < pts.length; i += 1) {
    if (pts[i].obs - pts[i].pred > pts[peakErrorIdx].obs - pts[peakErrorIdx].pred) {
      peakErrorIdx = i;
    }
  }
  const peakPoint = pts[peakErrorIdx];
  const showPeakCallout = peakPoint.obs - peakPoint.pred >= 0.5;

  const p75Y = yOf(corridor.p75Level);
  const yTicks = [minVal, minVal + span * 0.33, minVal + span * 0.66, maxVal];
  const inspected = hoveredIdx !== null ? pts[hoveredIdx] : pts[peakErrorIdx];
  const isSafe = corridor.decisionTone === 'emerald';

  return (
    <section
      aria-labelledby="chart-section-heading"
      className="a11y-card rounded-2xl border border-slate-200 bg-white shadow-xs flex flex-col overflow-hidden h-full"
    >
      {/* Header + View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50/70">
        <div>
          <h2
            id="chart-section-heading"
            className="text-sm sm:text-base font-bold text-slate-900 leading-tight"
          >
            {chartView === 'timeseries'
              ? '2. Comportamento do Rio: Previsão Comum vs. Nível Real'
              : '2. Calendário Anual de Compras & Despacho (Jan – Dez)'}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {chartView === 'timeseries'
              ? 'Toque ou navegue com Tab pelos dias para comparar a previsão comum com a medição oficial'
              : 'Planeje compras e estoques antes dos meses históricos de cheia nesta bacia'}
          </p>
        </div>

        <div
          className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/80 border border-slate-300/70"
          role="tablist"
          aria-label="Alternar modo do gráfico"
        >
          <button
            type="button"
            role="tab"
            aria-selected={chartView === 'timeseries'}
            onClick={() => setChartView('timeseries')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              chartView === 'timeseries'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            <LineChart className="w-3.5 h-3.5 text-blue-600" />
            <span>Nível do Rio</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={chartView === 'seasonality'}
            onClick={() => setChartView('seasonality')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              chartView === 'seasonality'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            <CalendarRange className="w-3.5 h-3.5 text-amber-600" />
            <span>Calendário Anual</span>
          </button>
        </div>
      </div>

      {chartView === 'timeseries' ? (
        <div className="p-5 flex-1 flex flex-col justify-between">
          {/* Colorblind-Safe Legend (Shape + Dash + Label) */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-3 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
              Nível Real Medido (ANA — linha contínua)
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-blue-600 inline-block" />
              Previsão Google (linha tracejada)
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                className={`w-3.5 h-3 rounded-xs border ${
                  isSafe
                    ? 'bg-emerald-500/20 border-emerald-600'
                    : 'bg-red-500/20 border-red-600'
                }`}
              />
              {isSafe ? 'Faixa Estável' : 'Risco Oculto (Margem RotaClima)'}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-2">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full h-[235px] block select-none"
              role="img"
              aria-label={`Gráfico comparativo do nível do rio em ${corridor.corridorName}. Limite de atenção em ${fmt(corridor.p75Level)} metros.`}
            >
              {yTicks.map((tick) => {
                const y = yOf(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={W - padR}
                      y2={y}
                      stroke="#CBD5E1"
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      fill="#475569"
                      fontSize="10"
                      fontWeight="600"
                      className="font-mono"
                    >
                      {fmt(tick, 1)}m
                    </text>
                  </g>
                );
              })}

              {pts.map((p, i) =>
                p.gapBefore && i > 0 ? (
                  <g key={`gap-${i}`}>
                    <rect
                      x={xOf(i - 1) + 5}
                      y={padT}
                      width={Math.max(20, xOf(i) - xOf(i - 1) - 10)}
                      height={H - padT - padB}
                      fill="#FEF3C7"
                      stroke="#D97706"
                      strokeWidth="1.2"
                      strokeDasharray="4 3"
                    />
                    <text
                      x={(xOf(i - 1) + xOf(i)) / 2}
                      y={padT + 14}
                      textAnchor="middle"
                      fill="#92400E"
                      fontSize="8.5"
                      fontWeight="700"
                      className="font-mono"
                    >
                      SEM SINAL
                    </text>
                  </g>
                ) : null
              )}

              {/* Safety Threshold Line */}
              <line
                x1={padL}
                y1={p75Y}
                x2={W - padR}
                y2={p75Y}
                stroke="#B45309"
                strokeWidth="1.6"
                strokeDasharray="5 4"
              />
              <rect
                x={W - padR - 150}
                y={p75Y - 18}
                width="148"
                height="16"
                rx="4"
                fill="#FFFBEB"
                stroke="#F59E0B"
              />
              <text
                x={W - padR - 76}
                y={p75Y - 7}
                textAnchor="middle"
                fill="#92400E"
                fontSize="8.5"
                fontWeight="700"
                className="font-mono"
              >
                LIMITE DE ATENÇÃO ({fmt(corridor.p75Level)}m)
              </text>

              {/* Shaded Hidden Risk Zone */}
              <polygon
                points={riskConePoints}
                fill={isSafe ? '#10B981' : '#EF4444'}
                fillOpacity={isSafe ? '0.14' : '0.16'}
              />

              {/* Google Raw Forecast Line (Blue Dashed + Square Markers) */}
              <path
                d={predPath}
                fill="none"
                stroke="#2563EB"
                strokeWidth="2.6"
                strokeDasharray="6 4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Real ANA Observed Line (Emerald Solid + Circle Markers) */}
              <path
                d={obsPath}
                fill="none"
                stroke="#059669"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Automatic Visual Callout on Peak Error */}
              {showPeakCallout && (
                <g>
                  <line
                    x1={xOf(peakErrorIdx)}
                    y1={yOf(peakPoint.obs)}
                    x2={xOf(peakErrorIdx)}
                    y2={yOf(peakPoint.pred)}
                    stroke="#DC2626"
                    strokeWidth="2.2"
                  />
                  <rect
                    x={Math.min(W - 160, Math.max(padL + 4, xOf(peakErrorIdx) - 72))}
                    y={Math.max(4, yOf(peakPoint.obs) - 24)}
                    width="144"
                    height="18"
                    rx="5"
                    fill="#FEF2F2"
                    stroke="#EF4444"
                    strokeWidth="1.2"
                  />
                  <text
                    x={Math.min(W - 88, Math.max(padL + 76, xOf(peakErrorIdx)))}
                    y={Math.max(16, yOf(peakPoint.obs) - 12)}
                    textAnchor="middle"
                    fill="#991B1B"
                    fontSize="8.8"
                    fontWeight="700"
                    className="font-sans"
                  >
                    Erro de {fmt(peakPoint.pred - peakPoint.obs, 2)}m na cheia
                  </text>
                </g>
              )}

              {/* Keyboard & Touch Accessible Points */}
              {pts.map((p, i) => {
                const x = xOf(i);
                const yObs = yOf(p.obs);
                const yPred = yOf(p.pred);
                const isHov = hoveredIdx === i;
                const isBigGap = p.obs - p.pred >= 0.8;

                return (
                  <g
                    key={`${p.label}-${i}`}
                    tabIndex={0}
                    role="button"
                    aria-label={`Dia ${p.label}: Previsão Google ${fmt(p.pred)} metros, Nível Real ${fmt(p.obs)} metros`}
                    className="cursor-pointer focus:outline-none"
                    onMouseEnter={() => setHoveredIdx(i)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onFocus={() => setHoveredIdx(i)}
                    onBlur={() => setHoveredIdx(null)}
                    onClick={() => setHoveredIdx(isHov ? null : i)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setHoveredIdx(isHov ? null : i);
                      }
                    }}
                  >
                    {isHov && (
                      <line
                        x1={x}
                        y1={padT}
                        x2={x}
                        y2={H - padB}
                        stroke="#64748B"
                        strokeWidth="1.4"
                        strokeDasharray="3 3"
                      />
                    )}
                    {/* Circle = ANA Real */}
                    <circle
                      cx={x}
                      cy={yObs}
                      r={isHov ? 6 : isBigGap ? 4.8 : 3.8}
                      fill={isBigGap ? '#DC2626' : '#059669'}
                      stroke="#FFFFFF"
                      strokeWidth="1.8"
                    />
                    {/* Square = Google Forecast (distinguishable without color) */}
                    <rect
                      x={x - (isHov ? 4.2 : 3)}
                      y={yPred - (isHov ? 4.2 : 3)}
                      width={isHov ? 8.4 : 6}
                      height={isHov ? 8.4 : 6}
                      fill="#2563EB"
                      stroke="#FFFFFF"
                      strokeWidth="1.4"
                    />
                    <rect
                      x={x - 18}
                      y={padT}
                      width="36"
                      height={H - padT - padB}
                      fill="transparent"
                    />
                    <text
                      x={x}
                      y={H - 10}
                      textAnchor="middle"
                      fill={isHov ? '#0F172A' : '#475569'}
                      fontSize="9.5"
                      fontWeight={isHov ? '700' : '600'}
                      className="font-mono"
                    >
                      {p.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div
            aria-live="polite"
            className="mt-3 rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <span className="font-bold text-slate-800">
              {hoveredIdx !== null
                ? `Dia inspecionado (${inspected.label}):`
                : `Maior diferença registrada (${inspected.label}):`}
            </span>
            <div className="flex flex-wrap items-center gap-4 font-semibold">
              <span className="text-blue-800">
                Previsão Google: <strong className="font-mono">{fmt(inspected.pred)} m</strong>
              </span>
              <span className="text-emerald-800">
                Nível Real: <strong className="font-mono">{fmt(inspected.obs)} m</strong>
              </span>
              <span
                className={`px-2 py-0.5 rounded-md font-mono font-bold ${
                  Math.abs(inspected.pred - inspected.obs) >= 0.5
                    ? 'bg-red-100 text-red-800 border border-red-200'
                    : 'bg-slate-200/80 text-slate-800'
                }`}
              >
                Diferença: {fmt(inspected.pred - inspected.obs, 2, true)} m
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* VIEW 2: ANNUAL CALENDAR */
        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-emerald-600" />
              [LIVRE] Bom p/ Estocar e Enviar
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-amber-500" />
              [ATENÇÃO] Monitorar Rota
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-red-600" />
              [CHEIA] Evitar Estoque Baixo
            </span>
          </div>

          <div className="relative pt-6 pb-2 px-3 rounded-xl bg-slate-50 border border-slate-200">
            <div
              className="absolute left-3 right-3 border-t border-dashed border-amber-600/80 pointer-events-none flex justify-end"
              style={{ bottom: '74%' }}
            >
              <span className="-mt-4 text-[10px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded">
                Nível Histórico de Cheia
              </span>
            </div>

            <div className="grid grid-cols-12 gap-1 sm:gap-2.5 items-end h-36">
              {corridor.seasonality.map((item) => {
                const active = item.month === selectedMonth;
                const barColor =
                  item.level === 'critical'
                    ? 'bg-red-600'
                    : item.level === 'high'
                    ? 'bg-amber-500'
                    : item.level === 'warning'
                    ? 'bg-amber-400'
                    : 'bg-emerald-600';

                return (
                  <button
                    key={item.month}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${item.month}: risco histórico ${item.risk}%`}
                    onClick={() => setSelectedMonth(item.month)}
                    className="group flex flex-col items-center justify-end h-full cursor-pointer"
                  >
                    <span
                      className={`text-[10px] font-mono mb-1 ${
                        active
                          ? 'text-slate-900 font-bold opacity-100'
                          : 'text-slate-600 opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {item.risk}%
                    </span>
                    <div className="w-full flex items-end justify-center h-24">
                      <div
                        className={`w-full max-w-[30px] rounded-t-lg transition-all duration-300 ${barColor} ${
                          active
                            ? 'ring-2 ring-slate-900 shadow-xs'
                            : 'opacity-80 group-hover:opacity-100'
                        }`}
                        style={{ height: `${Math.max(14, item.risk)}%` }}
                      />
                    </div>
                    <span
                      className={`mt-1.5 text-[11px] font-semibold ${
                        active
                          ? 'text-slate-950 font-bold underline underline-offset-2'
                          : 'text-slate-600 group-hover:text-slate-900'
                      }`}
                    >
                      {item.month}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            aria-live="polite"
            className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              {activeMonth.level === 'safe' ? (
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4.5 h-4.5 text-amber-700 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Recomendação para {activeMonth.month}:
                </p>
                <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">
                  {activeMonth.tip}
                </p>
              </div>
            </div>
            <span
              className={`shrink-0 text-xs font-bold px-3 py-1 rounded-full border ${
                activeMonth.level === 'critical'
                  ? 'bg-red-50 text-red-800 border-red-300'
                  : activeMonth.level === 'high' || activeMonth.level === 'warning'
                  ? 'bg-amber-50 text-amber-900 border-amber-300'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-300'
              }`}
            >
              {activeMonth.level === 'critical'
                ? 'Evitar Estoque Baixo'
                : activeMonth.level === 'safe'
                ? 'Ótimo p/ Abastecer'
                : 'Operar com Cautela'}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
