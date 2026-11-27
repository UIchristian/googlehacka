/**
 * Client-side statistical engine replicating the exact Python pipeline
 * from `Hackathon Empreende com IA — Rios em Foco` (`forecast_vs_ana.csv`).
 *
 * Expected CSV format:
 *   estacao;data;forecast_api_m;observado_ana_m
 *   delimiter: ';' | decimal separator: ',' (also auto-detects ',' + '.')
 */

function parseNumber(val) {
  if (val == null) return NaN;
  const cleaned = String(val).trim().replace(',', '.');
  return Number.parseFloat(cleaned);
}

function quantile(sortedArr, q) {
  if (!sortedArr.length) return 0;
  const pos = (sortedArr.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sortedArr[base + 1] !== undefined) {
    return sortedArr[base] + rest * (sortedArr[base + 1] - sortedArr[base]);
  }
  return sortedArr[base];
}

function daysBetween(isoA, isoB) {
  const msA = Date.parse(isoA);
  const msB = Date.parse(isoB);
  if (Number.isNaN(msA) || Number.isNaN(msB)) return NaN;
  return Math.round((msB - msA) / (1000 * 60 * 60 * 24));
}

export function analyzeForecastCsv(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('CSV vazio ou sem registros suficientes.');
  }

  const headerLine = lines[0].replace(/^\uFEFF/, '');
  const sep = headerLine.includes(';') ? ';' : ',';
  const headers = headerLine.split(sep).map((h) => h.trim().toLowerCase());

  const idxStation = headers.findIndex((h) => h.includes('estacao'));
  const idxDate = headers.findIndex((h) => h.includes('data'));
  const idxForecast = headers.findIndex((h) => h.includes('forecast'));
  const idxObserved = headers.findIndex((h) => h.includes('observado'));

  if (idxStation < 0 || idxDate < 0 || idxForecast < 0 || idxObserved < 0) {
    throw new Error(
      'Colunas esperadas não encontradas: estacao;data;forecast_api_m;observado_ana_m'
    );
  }

  const byStation = new Map();
  let totalRecords = 0;

  for (let i = 1; i < lines.length; i += 1) {
    const cols = lines[i].split(sep);
    if (cols.length < 4) continue;
    const estacao = cols[idxStation].trim();
    const data = cols[idxDate].trim();
    const forecast = parseNumber(cols[idxForecast]);
    const obs = parseNumber(cols[idxObserved]);
    if (!estacao || !data || Number.isNaN(forecast) || Number.isNaN(obs)) {
      continue;
    }
    if (!byStation.has(estacao)) byStation.set(estacao, []);
    byStation.get(estacao).push({ data, forecast, obs });
    totalRecords += 1;
  }

  if (totalRecords === 0) {
    throw new Error('Nenhum par previsão-observação válido encontrado no arquivo.');
  }

  const stations = [];

  for (const [code, rawRows] of byStation.entries()) {
    const rows = [...rawRows].sort((a, b) => a.data.localeCompare(b.data));
    const n = rows.length;
    const obsSorted = rows.map((r) => r.obs).sort((a, b) => a - b);
    const p75 = quantile(obsSorted, 0.75);

    let sumAbsErr = 0;
    let sumSqErr = 0;
    let sumErr = 0;
    let maxErr = 0;
    let overCount = 0;
    let underCount = 0;

    let risingN = 0;
    let risingAbs = 0;
    let risingBias = 0;
    let fallingN = 0;
    let fallingAbs = 0;
    let fallingBias = 0;

    let highN = 0;
    let highAbs = 0;
    let highBias = 0;
    let worstUnder = 0;

    let consecutiveDays = 0;
    let gapCount = 0;
    let maxGapDays = 0;

    for (let i = 0; i < n; i += 1) {
      const row = rows[i];
      const err = row.forecast - row.obs; // positivo = superestima, negativo = subestima
      const absErr = Math.abs(err);

      sumAbsErr += absErr;
      sumSqErr += err * err;
      sumErr += err;
      if (absErr > maxErr) maxErr = absErr;
      if (err > 0) overCount += 1;
      if (err < 0) underCount += 1;

      if (row.obs >= p75) {
        highN += 1;
        highAbs += absErr;
        highBias += err;
        if (err < worstUnder) worstUnder = err;
      }

      if (i > 0) {
        const diffDays = daysBetween(rows[i - 1].data, row.data);
        const deltaObs = row.obs - rows[i - 1].obs;

        if (diffDays === 1) {
          consecutiveDays += 1;
          if (deltaObs > 0.02) {
            risingN += 1;
            risingAbs += absErr;
            risingBias += err;
          } else if (deltaObs < -0.02) {
            fallingN += 1;
            fallingAbs += absErr;
            fallingBias += err;
          }
        } else if (diffDays > 1) {
          gapCount += 1;
          if (diffDays > maxGapDays) maxGapDays = diffDays;
        }
      }
    }

    const mae = sumAbsErr / n;
    const rmse = Math.sqrt(sumSqErr / n);
    const bias = sumErr / n;

    // Sample 14 evenly spaced points around the highest observed window for SVG visualization
    let peakIdx = 0;
    for (let i = 1; i < n; i += 1) {
      if (rows[i].obs > rows[peakIdx].obs) peakIdx = i;
    }
    const winStart = Math.max(0, peakIdx - 6);
    const winEnd = Math.min(n - 1, winStart + 13);
    const sampleSeries = [];
    for (let i = winStart; i <= winEnd; i += 1) {
      const gapBefore =
        i > winStart && daysBetween(rows[i - 1].data, rows[i].data) > 1;
      sampleSeries.push({
        label: rows[i].data.slice(5),
        obs: Number(rows[i].obs.toFixed(2)),
        pred: Number(rows[i].forecast.toFixed(2)),
        gapBefore,
      });
    }

    const reliabilityScore = Math.max(
      25,
      Math.min(98, Math.round(100 - mae * 150 - Math.abs(worstUnder) * 8))
    );

    const attentionLevel =
      Math.abs(worstUnder) >= 1.5 || mae >= 0.22
        ? 'critical'
        : Math.abs(worstUnder) >= 0.6 || maxGapDays >= 50
        ? 'high'
        : mae >= 0.07
        ? 'moderate'
        : 'low';

    stations.push({
      code,
      name: `Estação ${code} (CSV Importado)`,
      biome: 'Base Importada',
      basin: 'Upload Direto do Usuário',
      records: n,
      startDate: rows[0].data,
      endDate: rows[n - 1].data,
      mae,
      rmse,
      bias,
      maxError: maxErr,
      pctOver: (overCount / n) * 100,
      pctUnder: (underCount / n) * 100,
      rising: {
        n: risingN,
        mae: risingN ? risingAbs / risingN : 0,
        bias: risingN ? risingBias / risingN : 0,
      },
      falling: {
        n: fallingN,
        mae: fallingN ? fallingAbs / fallingN : 0,
        bias: fallingN ? fallingBias / fallingN : 0,
      },
      highP75: {
        n: highN,
        mae: highN ? highAbs / highN : 0,
        bias: highN ? highBias / highN : 0,
        worstUnder,
      },
      gaps: { consecutiveDays, gapCount, maxGapDays },
      reliabilityScore,
      attentionLevel,
      attentionReason: `Subida: viés ${
        risingN ? (risingBias / risingN).toFixed(2) : '0.00'
      } m | P75 pior subestimação: ${worstUnder.toFixed(
        2
      )} m | Maior lacuna: ${maxGapDays} dias.`,
      p75Level: Number(p75.toFixed(2)),
      sampleSeries,
    });
  }

  stations.sort((a, b) => Math.abs(b.highP75.worstUnder) - Math.abs(a.highP75.worstUnder));

  return {
    totalRecords,
    totalStations: stations.length,
    stations,
  };
}
