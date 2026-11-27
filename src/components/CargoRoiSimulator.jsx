import { Calculator, ShieldCheck, TrendingUp, Truck } from 'lucide-react';

const CARGO_TYPES = [
  {
    id: 'perishable',
    label: 'Perecíveis / Alimentos',
    lossFactor: 0.28, // Higher spoilage if stranded 36h+
    detentionPerTruck: 1850,
  },
  {
    id: 'electronics',
    label: 'Eletrônicos / Alto Valor',
    lossFactor: 0.22,
    detentionPerTruck: 1600,
  },
  {
    id: 'dry',
    label: 'Carga Seca / Insumos',
    lossFactor: 0.12,
    detentionPerTruck: 1350,
  },
];

export function computeCargoSimulation({
  corridor,
  trucksCount,
  valuePerTruckK,
  cargoTypeId,
}) {
  const cargoType =
    CARGO_TYPES.find((c) => c.id === cargoTypeId) || CARGO_TYPES[0];
  const totalShipmentValue = trucksCount * valuePerTruckK * 1000;

  // Risk multiplier driven by real empirical station error
  const riskMultiplier =
    corridor.decisionTone === 'red'
      ? 1.0
      : corridor.decisionTone === 'amber'
      ? 0.55
      : 0.08;

  // Estimated avoided loss (avaria hídrica + diárias de caminhão parado + reentrega)
  const detentionCost = trucksCount * cargoType.detentionPerTruck;
  const cargoRiskAvoided =
    totalShipmentValue * cargoType.lossFactor * riskMultiplier;

  const estimatedSavings =
    corridor.decisionTone === 'emerald'
      ? Math.round(trucksCount * 620) // Savings from NOT doing unnecessary detours!
      : Math.round(detentionCost + cargoRiskAvoided);

  // SaaS monthly subscription reference: R$ 890/mês (Plano Empresarial)
  const saasMonthlyCost = 890;
  const roiMultiple = Math.max(1, Math.round(estimatedSavings / saasMonthlyCost));

  return {
    cargoType,
    totalShipmentValue,
    estimatedSavings,
    saasMonthlyCost,
    roiMultiple,
  };
}

function formatBRL(val) {
  return val.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });
}

export default function CargoRoiSimulator({
  corridor,
  trucksCount,
  setTrucksCount,
  valuePerTruckK,
  setValuePerTruckK,
  cargoTypeId,
  setCargoTypeId,
  simResult,
}) {
  const isEmerald = corridor.decisionTone === 'emerald';

  return (
    <section
      aria-labelledby="simulador-roi-heading"
      className="a11y-card rounded-2xl border border-slate-200 bg-white shadow-xs p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
            <Calculator className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2
              id="simulador-roi-heading"
              className="text-sm sm:text-base font-bold text-slate-900 leading-tight"
            >
              1. Simulador da Sua Remessa &amp; Retorno Financeiro (ROI SaaS)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Ajuste os dados da sua operação para calcular quanto o alerta antecipado economiza hoje
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
          1 alerta paga ~{simResult.roiMultiple} meses do plano Pro
        </span>
      </div>

      <div className="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Interactive Controls (7 cols) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Control 1: Trucks Count */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="flex items-center justify-between text-xs mb-2">
              <label
                htmlFor="trucks-slider"
                className="font-bold text-slate-700 flex items-center gap-1.5"
              >
                <Truck className="w-3.5 h-3.5 text-blue-600" />
                Caminhões hoje
              </label>
              <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                {trucksCount} veíc.
              </span>
            </div>
            <input
              id="trucks-slider"
              type="range"
              min={1}
              max={25}
              step={1}
              value={trucksCount}
              onChange={(e) => setTrucksCount(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer h-2 rounded-lg"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
              <span>1</span>
              <span>12</span>
              <span>25</span>
            </div>
          </div>

          {/* Control 2: Cargo Value per Truck */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="flex items-center justify-between text-xs mb-2">
              <label
                htmlFor="value-slider"
                className="font-bold text-slate-700"
              >
                Valor por caminhão
              </label>
              <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                R$ {valuePerTruckK} mil
              </span>
            </div>
            <input
              id="value-slider"
              type="range"
              min={20}
              max={200}
              step={10}
              value={valuePerTruckK}
              onChange={(e) => setValuePerTruckK(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer h-2 rounded-lg"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
              <span>R$ 20k</span>
              <span>R$ 100k</span>
              <span>R$ 200k</span>
            </div>
          </div>

          {/* Control 3: Cargo Type */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 flex flex-col justify-between">
            <label
              htmlFor="cargo-type-select"
              className="text-xs font-bold text-slate-700 mb-1.5 block"
            >
              Tipo de mercadoria
            </label>
            <select
              id="cargo-type-select"
              value={cargoTypeId}
              onChange={(e) => setCargoTypeId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 cursor-pointer"
            >
              {CARGO_TYPES.map((ct) => (
                <option key={ct.id} value={ct.id}>
                  {ct.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Financial Outcome Box (5 cols) */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Valor Total da Remessa
            </p>
            <p className="text-xl sm:text-2xl font-display font-bold font-mono text-slate-900 mt-1">
              {formatBRL(simResult.totalShipmentValue)}
            </p>
            <p className="text-[11px] text-slate-600 mt-1">
              {trucksCount} caminhões × R$ {valuePerTruckK} mil
            </p>
          </div>

          <div className="rounded-xl border border-emerald-300 bg-emerald-50/80 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-800 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              {isEmerald ? 'Economia s/ Desvio Inútil' : 'Prejuízo Evitado Hoje'}
            </p>
            <p className="text-xl sm:text-2xl font-display font-bold font-mono text-emerald-900 mt-1">
              {formatBRL(simResult.estimatedSavings)}
            </p>
            <p className="text-[11px] text-emerald-800 mt-1">
              {isEmerald
                ? 'Frota segue na rota mais curta'
                : 'Evita avaria hídrica e diárias paradas'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
