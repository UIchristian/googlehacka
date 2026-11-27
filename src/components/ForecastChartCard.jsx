import { useState, useEffect } from 'react';
import { LineChart, CalendarRange, Info } from 'lucide-react';

function fmt(num, decimals = 2, signed = false) {
  const fixed = Math.abs(num).toFixed(decimals).replace('.', ',');
  if (signed) {
    if (num > 0) return `+${fixed}`;
    if (num < 0) return `-${fixed}`;
  }
  return num < 0 ? `-${fixed}` : fixed;
}

export default function ForecastChartCard({ corridor }) {
  const [chartView, setChartView] = useState('timeseries'); // 'timeseries' | 'seasonality'
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(corridor.defaultMonth);

  useEffect(() => {
    setHoveredIdx(null);
    setSelectedMonth(corridor.defaultMonth);
  }, [corridor.code, corridor.defaultMonth]);

  const activeMonth =
    corridor.seasonality.find((m) => m.month === selectedMonth) ||
    corridor.seasonality[0];

  // SVG Time Series + Risk Cone Geometry
  const pts = corridor.timeSeries;
  const W = 680;
  const H = 240;
  const padL = 44;
  const padR = 20;
  const padT = 22;
  const padB = 30;

  const allVals = pts
    .flatMap((p) => [p.obs, p.pred, p.coneTop])
    .concat([corridor.p75Level]);
  const minVal = Math.floor((Math.min(...allVals) - 0.5) * 10) / 10;
  const maxVal = Math.ceil((Math.max(...allVals) + 0.5) * 10) / 10;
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

  const p75Y = yOf(corridor.p75Level);
  const yTicks = [minVal, minVal + span * 0.33, minVal + span * 0.66, maxVal];
  const inspected = hoveredIdx !== null ? pts[hoveredIdx] : null;
  const isSafe = corridor.decisionTone === 'emerald';

  return (
    <section className="rounded-2xl border border-[#27272A] bg-[#18181B] flex flex-col overflow-hidden h-full">
      {/* Header + 2-Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 border-b border-[#27272A] bg-[#141417]">
        <div>
          <h2 className="text-xs sm:text-sm font-bold text-white leading-tight">
            {chartView === 'timeseries'
              ? 'Previsão vs. Realidade & Cone de Risco'
              : 'Planejamento Mensal de Estoque (Sazonalidade P75)'}
          </h2>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            {corridor.code} • {corridor.basin} ({corridor.records} pares reais)
          </p>
        </div>

        {/* Toggle Switch */}
        <div
          className="flex items-center gap-1 p-1 rounded-xl bg-[#09090B] border border-[#27272A]"
          role="tablist"
          aria-label="Alternar gráfico"
        >
          <button
            type="button"
            role="tab"
            aria-selected={chartView === 'timeseries'}
            onClick={() => setChartView('timeseries')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
              chartView === 'timeseries'
                ? 'bg-zinc-100 text-zinc-950'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            <LineChart className="w-3.5 h-3.5" />
            <span>Série Temporal &amp; Erro</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={chartView === 'seasonality'}
            onClick={() => setChartView('seasonality')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
              chartView === 'seasonality'
                ? 'bg-zinc-100 text-zinc-950'
                : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            <CalendarRange className="w-3.5 h-3.5" />
            <span>Sazonalidade P75</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: TIME SERIES & RISK CONE */}
      {chartView === 'timeseries' ? (
        <div className="p-4 flex-1 flex flex-col justify-between bg-[#0D0D10]">
          {/* Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[10px] font-mono text-zinc-400">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-zinc-200">
                <span className="w-3 h-0.5 bg-emerald-400" />
                Observado ANA
              </span>
              <span className="inline-flex items-center gap-1.5 text-zinc-200">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-blue-400" />
                API Bruta Google
              </span>
              <span className="inline-flex items-center gap-1.5 text-zinc-200">
                <span
                  className={`w-3 h-2.5 rounded-sm border ${
                    isSafe
                      ? 'bg-emerald-500/20 border-emerald-500/45'
                      : 'bg-red-500/20 border-red-500/50'
                  }`}
                />
                Cone de Subestimação
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="w-3 h-0.5 border-t border-dashed border-amber-400" />
                P75 ({fmt(corridor.p75Level)} m)
              </span>
            </div>
            <span className="text-zinc-500 hidden sm:inline">
              Passe o mouse nos pontos
            </span>
          </div>

          {/* Interactive SVG */}
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-[235px] block select-none"
            role="img"
            aria-label={`Gráfico Previsão vs Realidade e Cone de Risco para ${corridor.code}`}
          >
            {/* Grid Lines */}
            {yTicks.map((tick) => {
              const y = yOf(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={W - padR}
                    y2={y}
                    stroke="#27272A"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 3}
                    textAnchor="end"
                    fill="#71717A"
                    fontSize="9.5"
                    className="font-mono"
                  >
                    {fmt(tick, 1)}m
                  </text>
                </g>
              );
            })}

            {/* Telemetry Gap Zone */}
            {pts.map((p, i) =>
              p.gapBefore && i > 0 ? (
                <g key={`gap-${i}`}>
                  <rect
                    x={xOf(i - 1) + 5}
                    y={padT}
                    width={Math.max(16, xOf(i) - xOf(i - 1) - 10)}
                    height={H - padT - padB}
                    fill="#F59E0B"
                    fillOpacity="0.12"
                    stroke="#F59E0B"
                    strokeOpacity="0.45"
                    strokeDasharray="4 3"
                  />
                  <text
                    x={(xOf(i - 1) + xOf(i)) / 2}
                    y={padT + 12}
                    textAnchor="middle"
                    fill="#FBBF24"
                    fontSize="8"
                    fontWeight="700"
                    className="font-mono"
                  >
                    LACUNA ({corridor.gaps.maxGapDays}d)
                  </text>
                </g>
              ) : null
            )}

            {/* Percentil 75 Cutoff Line */}
            <line
              x1={padL}
              y1={p75Y}
              x2={W - padR}
              y2={p75Y}
              stroke="#F59E0B"
              strokeOpacity="0.7"
              strokeWidth="1.4"
              strokeDasharray="5 4"
            />
            <text
              x={W - padR - 4}
              y={p75Y - 5}
              textAnchor="end"
              fill="#FBBF24"
              fontSize="8.5"
              fontWeight="700"
              className="font-mono"
            >
              LIMIAR P75 ({fmt(corridor.p75Level)} m)
            </text>

            {/* Shaded Risk Cone */}
            <polygon
              points={riskConePoints}
              fill={isSafe ? '#10B981' : '#EF4444'}
              fillOpacity="0.18"
            />

            {/* Raw API Forecast Line (Blue Dashed) */}
            <path
              d={predPath}
              fill="none"
              stroke="#3B82F6"
              strokeWidth="2.5"
              strokeDasharray="6 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Observed ANA Line (Emerald Solid) */}
            <path
              d={obsPath}
              fill="none"
              stroke="#10B981"
              strokeWidth="2.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Interactive Points */}
            {pts.map((p, i) => {
              const x = xOf(i);
              const yObs = yOf(p.obs);
              const yPred = yOf(p.pred);
              const isHov = hoveredIdx === i;
              const isBigGap = p.obs - p.pred >= 0.8;

              return (
                <g
                  key={`${p.label}-${i}`}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => setHoveredIdx(isHov ? null : i)}
                >
                  {isHov && (
                    <line
                      x1={x}
                      y1={padT}
                      x2={x}
                      y2={H - padB}
                      stroke="#52525B"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                  )}
                  <circle
                    cx={x}
                    cy={yObs}
                    r={isHov ? 5.2 : isBigGap ? 4 : 3}
                    fill={isBigGap ? '#EF4444' : '#10B981'}
                    stroke="#09090B"
                    strokeWidth="1.4"
                  />
                  <circle
                    cx={x}
                    cy={yPred}
                    r={isHov ? 4.2 : 2.6}
                    fill="#3B82F6"
                    stroke="#09090B"
                    strokeWidth="1.2"
                  />
                  <rect
                    x={x - 16}
                    y={padT}
                    width="32"
                    height={H - padT - padB}
                    fill="transparent"
                  />
                  <text
                    x={x}
                    y={H - 8}
                    textAnchor="middle"
                    fill={isHov ? '#FFFFFF' : '#71717A'}
                    fontSize="8.8"
                    fontWeight={isHov ? '700' : '500'}
                    className="font-mono"
                  >
                    {p.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Telemetry Footer / Hover Inspector */}
          <div className="mt-2 pt-2.5 border-t border-[#27272A] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            {inspected ? (
              <>
                <span className="text-zinc-300">
                  Data: <strong className="text-white">{inspected.label}</strong>
                </span>
                <div className="flex flex-wrap items-center gap-3.5">
                  <span className="text-blue-300">
                    API: <strong>{fmt(inspected.pred)} m</strong>
                  </span>
                  <span className="text-emerald-300">
                    ANA: <strong>{fmt(inspected.obs)} m</strong>
                  </span>
                  <span className="text-red-300">
                    Viés:{' '}
                    <strong>{fmt(inspected.pred - inspected.obs, 2, true)} m</strong>
                  </span>
                  <span className="text-amber-300">
                    Cone: <strong>{fmt(inspected.coneTop)} m</strong>
                  </span>
                </div>
              </>
            ) : (
              <>
                <span className="text-zinc-400">
                  Subida MAE <strong className="text-red-300">{fmt(corridor.rising.mae, 2)} m</strong> (viés {fmt(corridor.rising.bias, 2, true)} m) • Descida MAE <strong className="text-blue-300">{fmt(corridor.falling.mae, 2)} m</strong>
                </span>
                <span className="text-zinc-400">
                  ≥ P75 MAE <strong className="text-amber-300">{fmt(corridor.highP75.mae, 2)} m</strong>
                </span>
              </>
            )}
          </div>
        </div>
      ) : (
        /* VIEW 2: 12-MONTH P75 INVENTORY SEASONALITY */
        <div className="p-4 flex-1 flex flex-col justify-between bg-[#0D0D10] space-y-4">
          <div className="relative pt-5 pb-1 px-2 rounded-xl bg-[#111114] border border-[#27272A]">
            <div
              className="absolute left-2 right-2 border-t border-dashed border-amber-500/45 pointer-events-none flex justify-end"
              style={{ bottom: '75%' }}
            >
              <span className="-mt-4 text-[9px] font-mono text-amber-400 bg-[#111114] px-1.5 rounded">
                Limiar P75 ANA
              </span>
            </div>

            <div className="grid grid-cols-12 gap-1.5 sm:gap-2 items-end h-36">
              {corridor.seasonality.map((item) => {
                const active = item.month === selectedMonth;
                const barColor =
                  item.level === 'critical'
                    ? 'bg-red-500'
                    : item.level === 'high'
                    ? 'bg-amber-500'
                    : item.level === 'warning'
                    ? 'bg-amber-400/80'
                    : 'bg-emerald-500/80';

                return (
                  <button
                    key={item.month}
                    type="button"
                    onClick={() => setSelectedMonth(item.month)}
                    className="group flex flex-col items-center justify-end h-full cursor-pointer focus:outline-none"
                  >
                    <span
                      className={`text-[9px] font-mono mb-1 transition-opacity ${
                        active
                          ? 'text-white font-bold opacity-100'
                          : 'text-zinc-500 opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {item.risk}%
                    </span>
                    <div className="w-full flex items-end justify-center h-24">
                      <div
                        className={`w-full max-w-[28px] rounded-t-md transition-all duration-300 ${barColor} ${
                          active
                            ? 'ring-2 ring-white/90 brightness-110'
                            : 'opacity-70 group-hover:opacity-100'
                        }`}
                        style={{ height: `${Math.max(12, item.risk)}%` }}
                      />
                    </div>
                    <span
                      className={`mt-1.5 text-[10px] font-mono ${
                        active
                          ? 'text-white font-bold'
                          : 'text-zinc-500 group-hover:text-zinc-300'
                      }`}
                    >
                      {item.month}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white">
                  Planejamento de Estoque — {activeMonth.month} ({corridor.corridorName})
                </p>
                <p className="text-xs text-zinc-300 mt-0.5 leading-relaxed">
                  {activeMonth.tip}
                </p>
              </div>
            </div>
            <span
              className={`shrink-0 text-[11px] font-mono font-bold px-2.5 py-1 rounded-full border ${
                activeMonth.level === 'critical'
                  ? 'bg-red-500/15 text-red-300 border-red-500/35'
                  : activeMonth.level === 'high' || activeMonth.level === 'warning'
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                  : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
              }`}
            >
              Cota P75: {activeMonth.p75} ({activeMonth.risk}%)
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
