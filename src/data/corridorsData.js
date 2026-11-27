/**
 * Official empirical dataset metrics from `forecast_vs_ana.csv`
 * Hackathon Empreende com IA (Google Campus SP + IPT) — Desafio "Rios em Foco"
 * 3.469 daily forecast-observation pairs across 7 Brazilian ANA stations.
 */

export const DATASET_META = {
  totalRecords: 3469,
  totalStations: 7,
  periodLabel: 'Dez/2023 – Fev/2026',
  methodologyNote:
    'Base de 3.469 pares diários (média de 24h com antecedência mínima de 12h, Google Flood Forecasting API vs. ANA). Níveis elevados utilizam o Percentil 75 (P75) da própria estação como proxy estatístico (não substituem cotas oficiais de inundação). Médias diárias podem ocultar picos intradiários. Cálculos estatísticos executados em Python; Gemini atua exclusivamente na interpretação operacional e comunicação.',
  reference: 'Heleno et al. (2026), IEEE ISC2 • Google Flood Forecasting API vs. ANA',
};

export const PRIMARY_CORRIDOR_CODES = [
  'ANA_13578000',
  'ANA_66910000',
  'ANA_66070004',
  'ANA_12351000',
];

export const SECONDARY_CORRIDOR_CODES = [
  'ANA_27110000',
  'ANA_34251000',
  'ANA_71350001',
];

export const CORRIDORS = [
  {
    code: 'ANA_13578000',
    corridorName: 'Corredor Norte — Rio Acre',
    regionShort: 'Rio Branco, AC • BR-364',
    biome: 'Amazônia',
    basin: 'Bacia do Rio Acre',
    isPrimary: true,
    // Traffic light decision
    decisionTone: 'red', // 'emerald' | 'amber' | 'red'
    decisionBadge: 'SEGURAR ENVIO',
    verdictHeadline: 'NÃO DESPACHAR HOJE — Risco de Bloqueio Hídrico na Cheia',
    verdictSub:
      'Regime de subida crítica detectado. A API Google subestima sistematicamente esta bacia em eventos de cheia, elevando o risco de retenção da frota na BR-364.',
    // Real Python Audit Metrics (Tables 1, 2, 3, 4)
    records: 507,
    startDate: '2024-06-11',
    endDate: '2026-02-01',
    mae: 0.2344,
    rmse: 0.4713,
    bias: -0.0821,
    maxError: 2.6208,
    pctOver: 62.72,
    pctUnder: 37.28,
    rising: { n: 141, mae: 0.3997, bias: -0.3089 },
    falling: { n: 217, mae: 0.2431, bias: 0.0129 },
    highP75: { n: 127, mae: 0.6326, bias: -0.3707, worstUnder: -2.6208 },
    gaps: { consecutiveDays: 477, gapCount: 29, maxGapDays: 24 },
    reliabilityScore: 42,
    reliabilityLabel: 'Baixa na subida • Requer margem Python',
    p75Level: 12.8,
    // Hero Dispatch Forecast Comparison
    forecast: {
      rawApi: 14.2,
      rawNote: 'Aparenta abaixo do ponto de ruptura',
      calibratedMargin: '+2,62 m',
      marginNote: 'Correção do viés negativo histórico na subida (P75)',
      expectedReal: 16.82,
      expectedNote: 'Acima do limiar crítico P75 (12,80 m)',
      windowTag: 'Retenção recomendada: 36h',
    },
    // Time-Series + Risk Cone Data
    timeSeries: [
      { label: '01/Fev', obs: 9.8, pred: 9.7, coneTop: 10.6 },
      { label: '04/Fev', obs: 10.6, pred: 10.35, coneTop: 11.45 },
      { label: '07/Fev', obs: 11.9, pred: 11.2, coneTop: 12.75 },
      { label: '10/Fev', obs: 13.1, pred: 12.05, coneTop: 14.1 },
      { label: '13/Fev', obs: 14.5, pred: 12.9, coneTop: 15.2 },
      { label: '16/Fev', obs: 15.9, pred: 13.65, coneTop: 16.25 },
      { label: '19/Fev', obs: 16.82, pred: 14.2, coneTop: 16.82 },
      { label: '22/Fev', obs: 16.0, pred: 14.85, coneTop: 16.35 },
      { label: '25/Fev', obs: 14.7, pred: 14.65, coneTop: 15.2 },
      { label: '28/Fev', obs: 13.2, pred: 13.5, coneTop: 13.9, gapBefore: true },
      { label: '06/Mar', obs: 11.8, pred: 12.0, coneTop: 12.4 },
      { label: '12/Mar', obs: 10.6, pred: 10.75, coneTop: 11.1 },
    ],
    // 12-Month P75 Inventory Seasonality
    seasonality: [
      { month: 'Jan', risk: 78, level: 'high', p75: '12,1 m', tip: 'Antecipar compras de giro rápido; reduzir carga no piso térreo.' },
      { month: 'Fev', risk: 94, level: 'critical', p75: '14,8 m', tip: 'Pico de cheia: ativar retenção preventiva e rotas alternativas.' },
      { month: 'Mar', risk: 98, level: 'critical', p75: '16,2 m', tip: 'Mês de maior subestimação (≥ P75): despachar apenas em janelas secas.' },
      { month: 'Abr', risk: 64, level: 'warning', p75: '11,6 m', tip: 'Vazante gradual: monitorar solos saturados na BR-364.' },
      { month: 'Mai', risk: 34, level: 'safe', p75: '8,2 m', tip: 'Fluxo normalizado: retomar lotes consolidados.' },
      { month: 'Jun', risk: 18, level: 'safe', p75: '5,1 m', tip: 'Janela seca ideal para reabastecimento pesado de CD.' },
      { month: 'Jul', risk: 12, level: 'safe', p75: '3,8 m', tip: 'Risco hidrológico mínimo para toda a malha Norte.' },
      { month: 'Ago', risk: 10, level: 'safe', p75: '3,1 m', tip: 'Menor cota anual: 100% de previsibilidade logística.' },
      { month: 'Set', risk: 15, level: 'safe', p75: '3,7 m', tip: 'Revisar contratos de frete e apólices antes das chuvas.' },
      { month: 'Out', risk: 30, level: 'safe', p75: '6,4 m', tip: 'Início do período chuvoso sem bloqueios críticos.' },
      { month: 'Nov', risk: 52, level: 'warning', p75: '9,9 m', tip: 'Subidas rápidas pontuais: acompanhar margem Python.' },
      { month: 'Dez', risk: 72, level: 'high', p75: '12,0 m', tip: 'Pré-pico de cheia: fracionar envios de alto valor.' },
    ],
    defaultMonth: 'Mar',
    // Gemini Executive Assistant Recommendations
    gemini: {
      cargoAtRisk: 'R$ 340.000',
      financialSummary:
        'Carga estimada em risco: R$ 340.000. Recomendação: Reter expedição no CD de origem por 36h e priorizar janela seca de quinta-feira.',
      actions: [
        'Segurar saída dos 6 caminhões previstos para hoje na rota BR-364 (km 12).',
        'Priorizar despacho de perecíveis via janela seca de quinta-feira ou desvio AC-040.',
        'Comunicar clientes de Rio Branco proativamente evitando custo de estadia parada.',
      ],
      carrierActionLabel: 'BR-364 km 12 com alto risco de alagamento — Retenção de 36h ou desvio AC-040',
      carrierName: 'Transportadora NorteLog • 14 Motoristas',
      carrierMessage: `🔴 *BOLETIM DE DESPACHO — ROTACLIMA PRO*
Corredor Norte (Rio Acre • ANA_13578000)

*DECISÃO: SEGURAR DESPACHO POR 36h*

🌊 *Motivo:* O Rio Acre entrou em subida rápida. A previsão bruta marca 14,20 m, mas nossa auditoria histórica aponta margem de segurança de +2,62 m (nível esperado: *16,82 m*), com risco de bloqueio na *BR-364 (trecho km 12)*.

🚚 *Instrução para Motoristas:*
• Não liberar saída de carga seca hoje para Rio Branco.
• Veículos já em trânsito devem usar o *Anel Viário Norte → AC-040* (cota elevada, +18 min).
• Nova janela de liberação prevista: quinta-feira às 06h00.

Confirme o recebimento com a Torre Logística.`,
    },
  },

  {
    code: 'ANA_66910000',
    corridorName: 'Corredor Centro-Oeste — Pantanal',
    regionShort: 'Corumbá / Miranda, MS • BR-262',
    biome: 'Pantanal',
    basin: 'Bacia do Rio Paraguai',
    isPrimary: true,
    decisionTone: 'amber',
    decisionBadge: 'DESVIAR ROTA',
    verdictHeadline: 'DESVIAR ROTA — Subida Ativa Dobra o Erro da API',
    verdictSub:
      'No Pantanal, o erro da API dobra durante a subida (0,19 m vs. 0,08 m na descida), com picos negativos de -1,66 m. Recomenda-se rota elevada e janela diurna.',
    records: 530,
    startDate: '2024-05-31',
    endDate: '2025-12-31',
    mae: 0.107,
    rmse: 0.1863,
    bias: -0.0159,
    maxError: 1.6595,
    pctOver: 57.36,
    pctUnder: 42.64,
    rising: { n: 161, mae: 0.1922, bias: -0.1279 },
    falling: { n: 241, mae: 0.0818, bias: 0.046 },
    highP75: { n: 133, mae: 0.2011, bias: -0.1063, worstUnder: -1.6595 },
    gaps: { consecutiveDays: 504, gapCount: 25, maxGapDays: 20 },
    reliabilityScore: 61,
    reliabilityLabel: 'Moderada • Erro 2,3× maior na subida',
    p75Level: 5.4,
    forecast: {
      rawApi: 5.4,
      rawNote: 'No limite do Percentil 75',
      calibratedMargin: '+1,66 m',
      marginNote: 'Margem baseada na pior subestimação ≥ P75',
      expectedReal: 7.06,
      expectedNote: 'Trechos baixos da BR-262 sob risco',
      windowTag: 'Desvio preventivo ativo (+25 min)',
    },
    timeSeries: [
      { label: '01/Mar', obs: 3.8, pred: 3.85, coneTop: 4.3 },
      { label: '08/Mar', obs: 4.35, pred: 4.15, coneTop: 4.95 },
      { label: '15/Mar', obs: 5.15, pred: 4.7, coneTop: 5.8 },
      { label: '22/Mar', obs: 6.25, pred: 5.15, coneTop: 6.6 },
      { label: '29/Mar', obs: 7.06, pred: 5.4, coneTop: 7.06 },
      { label: '05/Abr', obs: 6.65, pred: 6.05, coneTop: 6.95 },
      { label: '12/Abr', obs: 6.05, pred: 6.12, coneTop: 6.45 },
      { label: '19/Abr', obs: 5.45, pred: 5.58, coneTop: 5.85 },
      { label: '26/Abr', obs: 4.9, pred: 5.05, coneTop: 5.3 },
      { label: '03/Mai', obs: 4.4, pred: 4.5, coneTop: 4.8, gapBefore: true },
      { label: '14/Mai', obs: 3.9, pred: 3.95, coneTop: 4.25 },
      { label: '21/Mai', obs: 3.6, pred: 3.62, coneTop: 3.9 },
    ],
    seasonality: [
      { month: 'Jan', risk: 45, level: 'warning', p75: '4,1 m', tip: 'Cheias nas cabeceiras: planejar rotas alternativas de Q1.' },
      { month: 'Fev', risk: 62, level: 'warning', p75: '4,8 m', tip: 'Onda de cheia avança: reduzir estoque em doca baixa.' },
      { month: 'Mar', risk: 82, level: 'high', p75: '5,6 m', tip: 'Subida sustentada: aplicar desvio em trechos baixos.' },
      { month: 'Abr', risk: 90, level: 'critical', p75: '6,2 m', tip: 'Pico sazonal P75 no Pantanal: despacho diurno controlado.' },
      { month: 'Mai', risk: 86, level: 'critical', p75: '6,0 m', tip: 'Águas altas persistentes: manter margem +1,66 m.' },
      { month: 'Jun', risk: 65, level: 'warning', p75: '5,1 m', tip: 'Início da vazante: verificar acostamentos na BR-262.' },
      { month: 'Jul', risk: 42, level: 'safe', p75: '4,2 m', tip: 'Normalização progressiva do escoamento.' },
      { month: 'Ago', risk: 26, level: 'safe', p75: '3,4 m', tip: 'Janela seca favorável para grandes lotes.' },
      { month: 'Set', risk: 18, level: 'safe', p75: '2,8 m', tip: 'Estiagem estável: risco mínimo.' },
      { month: 'Out', risk: 20, level: 'safe', p75: '2,9 m', tip: 'Operação plena sem restrições hídricas.' },
      { month: 'Nov', risk: 30, level: 'safe', p75: '3,3 m', tip: 'Chuvas leves sem impacto na malha.' },
      { month: 'Dez', risk: 38, level: 'safe', p75: '3,7 m', tip: 'Preparar estoque de segurança para março/abril.' },
    ],
    defaultMonth: 'Abr',
    gemini: {
      cargoAtRisk: 'R$ 260.000',
      financialSummary:
        'Carga estimada em risco: R$ 260.000 (insumos e carga geral). Recomendação: Liberar somente com desvio pela faixa elevada e trânsito diurno.',
      actions: [
        'Redirecionar comboio para janela diurna evitando pontos baixos da BR-262.',
        'Transferir descarga para Doca Elevada 02 no terminal de destino.',
        'Reavaliar nível em 12h antes de liberar a segunda onda de carretas.',
      ],
      carrierActionLabel: 'BR-262 Pantanal em atenção — Operar com rota alta e janela diurna',
      carrierName: 'Frota Centro-Oeste • 9 Bitrens',
      carrierMessage: `🟡 *BOLETIM DE DESPACHO — ROTACLIMA PRO*
Corredor Centro-Oeste (Pantanal • ANA_66910000)

*DECISÃO: DESVIAR ROTA / JANELA DIURNA*

🌊 *Motivo:* Rio Paraguai em regime de subida. O erro da API dobra nessa fase (até -1,66 m), elevando a cota esperada para *7,06 m*.

🚚 *Instrução para Motoristas:*
• Evitar travessia noturna nos pontos baixos da *BR-262*.
• Utilizar variante alta MS-228 (+25 min) e confirmar chegada na Doca Elevada 02.

Bom trajeto e direção defensiva!`,
    },
  },

  {
    code: 'ANA_66070004',
    corridorName: 'Corredor Cerrado — Alto Paraguai',
    regionShort: 'Barra do Bugres / Cuiabá, MT • BR-070',
    biome: 'Cerrado',
    basin: 'Bacia do Alto Paraguai',
    isPrimary: true,
    decisionTone: 'emerald',
    decisionBadge: 'ENVIO LIBERADO',
    verdictHeadline: 'ENVIO LIBERADO — Alta Precisão da API e Baixo Risco',
    verdictSub:
      'Estação benchmark da base ANA: MAE de apenas 4,7 cm na subida e 2,8 cm acima do P75. Fluxo de despacho 100% liberado sem custo extra de desvio.',
    records: 573,
    startDate: '2023-12-29',
    endDate: '2025-12-31',
    mae: 0.0399,
    rmse: 0.0638,
    bias: 0.0008,
    maxError: 0.6344,
    pctOver: 53.05,
    pctUnder: 46.95,
    rising: { n: 165, mae: 0.0473, bias: -0.0335 },
    falling: { n: 179, mae: 0.0412, bias: 0.0273 },
    highP75: { n: 146, mae: 0.0281, bias: 0.0029, worstUnder: -0.2078 },
    gaps: { consecutiveDays: 530, gapCount: 42, maxGapDays: 34 },
    reliabilityScore: 94,
    reliabilityLabel: 'Alta Confiabilidade • MAE real de 4 cm',
    p75Level: 5.1,
    forecast: {
      rawApi: 4.18,
      rawNote: 'Bem abaixo do limiar P75 (5,10 m)',
      calibratedMargin: '+0,21 m',
      marginNote: 'Margem mínima (pior subestimação histórica)',
      expectedReal: 4.39,
      expectedNote: 'Faixa segura confirmada com folga',
      windowTag: 'Despacho imediato liberado',
    },
    timeSeries: [
      { label: '01/Jan', obs: 3.92, pred: 3.9, coneTop: 4.11 },
      { label: '10/Jan', obs: 4.18, pred: 4.14, coneTop: 4.35 },
      { label: '20/Jan', obs: 4.52, pred: 4.49, coneTop: 4.7 },
      { label: '30/Jan', obs: 4.95, pred: 4.91, coneTop: 5.12 },
      { label: '10/Fev', obs: 5.24, pred: 5.21, coneTop: 5.42 },
      { label: '20/Fev', obs: 5.12, pred: 5.14, coneTop: 5.35 },
      { label: '01/Mar', obs: 4.88, pred: 4.9, coneTop: 5.11 },
      { label: '15/Mar', obs: 4.55, pred: 4.57, coneTop: 4.78 },
      { label: '01/Abr', obs: 4.22, pred: 4.18, coneTop: 4.39, gapBefore: true },
      { label: '15/Abr', obs: 3.96, pred: 3.98, coneTop: 4.19 },
      { label: '01/Mai', obs: 3.74, pred: 3.75, coneTop: 3.96 },
      { label: '15/Mai', obs: 3.6, pred: 3.61, coneTop: 3.82 },
    ],
    seasonality: [
      { month: 'Jan', risk: 52, level: 'warning', p75: '5,0 m', tip: 'Chuvas de verão regulares; API mantém alta precisão.' },
      { month: 'Fev', risk: 58, level: 'warning', p75: '5,2 m', tip: 'Mês mais úmido, ainda com margem confortável.' },
      { month: 'Mar', risk: 44, level: 'warning', p75: '4,8 m', tip: 'Despacho normal sem necessidade de desvios.' },
      { month: 'Abr', risk: 30, level: 'safe', p75: '4,2 m', tip: 'Excelente janela para consolidação de frete.' },
      { month: 'Mai', risk: 22, level: 'safe', p75: '3,8 m', tip: 'Rodovias secas e previsibilidade plena.' },
      { month: 'Jun', risk: 16, level: 'safe', p75: '3,5 m', tip: 'Estiagem estável: risco zero.' },
      { month: 'Jul', risk: 14, level: 'safe', p75: '3,3 m', tip: 'Menor nível anual da estação.' },
      { month: 'Ago', risk: 12, level: 'safe', p75: '3,1 m', tip: 'Capacidade máxima de escoamento.' },
      { month: 'Set', risk: 18, level: 'safe', p75: '3,4 m', tip: 'Sem restrições hidrológicas.' },
      { month: 'Out', risk: 28, level: 'safe', p75: '4,0 m', tip: 'Retorno gradual das chuvas sem impacto.' },
      { month: 'Nov', risk: 38, level: 'safe', p75: '4,4 m', tip: 'Operação estável monitorada automaticamente.' },
      { month: 'Dez', risk: 46, level: 'warning', p75: '4,7 m', tip: 'Acompanhar eventuais lacunas de telemetria.' },
    ],
    defaultMonth: 'Fev',
    gemini: {
      cargoAtRisk: 'R$ 0 (Protegida)',
      financialSummary:
        'Risco financeiro desprezível (R$ 0 em exposição hídrica). Recomendação: Liberar 100% da expedição na malha principal e economizar custos de contingência.',
      actions: [
        'Despachar normalmente todos os pedidos previstos na BR-070 e BR-364.',
        'Evitar custos desnecessários de armazenagem extra ou desvio rodoviário.',
        'Manter alerta automático ativo caso surjam lacunas de telemetria.',
      ],
      carrierActionLabel: 'BR-070 / BR-364 livres — Despacho regular autorizado',
      carrierName: 'Frota Cerrado MT • 14 Motoristas',
      carrierMessage: `🟢 *BOLETIM DE DESPACHO — ROTACLIMA PRO*
Corredor Cerrado (Alto Paraguai • ANA_66070004)

*DECISÃO: ENVIO LIBERADO (OPERAÇÃO NORMAL)*

🌊 *Situação:* Rio estável em *4,39 m* (bem abaixo do P75 de 5,10 m), com altíssima confiabilidade histórica (erro médio de apenas 4 cm).

🚚 *Instrução para Motoristas:*
• Seguir normalmente pela *BR-070 / BR-364*, sem desvios.
• Docas de destino operando no horário padrão.

Boa viagem a toda equipe!`,
    },
  },

  {
    code: 'ANA_12351000',
    corridorName: 'Corredor Amazônico — Rio Solimões',
    regionShort: 'Eixo Fluvial / Portuário, AM',
    biome: 'Amazônia',
    basin: 'Bacia Amazônica (Solimões)',
    isPrimary: true,
    decisionTone: 'amber',
    decisionBadge: 'ENVIO COM CAUTELA',
    verdictHeadline: 'ENVIO COM CAUTELA — Lacuna de Telemetria (94d) & Erro na Vazante',
    verdictSub:
      'A API superestima o nível na descida em +0,47 m (MAE 0,53 m — atraso na vazante) e registra lacunas de até 94 dias sem medição consecutiva.',
    records: 425,
    startDate: '2024-06-11',
    endDate: '2025-12-04',
    mae: 0.2927,
    rmse: 0.6409,
    bias: 0.168,
    maxError: 2.7533,
    pctOver: 49.65,
    pctUnder: 50.35,
    rising: { n: 145, mae: 0.1393, bias: -0.091 },
    falling: { n: 173, mae: 0.5325, bias: 0.4653 },
    highP75: { n: 108, mae: 0.0225, bias: -0.0185, worstUnder: -0.0861 },
    gaps: { consecutiveDays: 404, gapCount: 20, maxGapDays: 94 },
    reliabilityScore: 54,
    reliabilityLabel: 'Atenção • Erro 0,53 m na vazante + lacuna 94d',
    p75Level: 15.2,
    forecast: {
      rawApi: 11.9,
      rawNote: 'API tende a superestimar retenção na descida',
      calibratedMargin: '-0,53 m',
      marginNote: 'Ajuste de atraso na vazante (viés +0,47 m)',
      expectedReal: 11.37,
      expectedNote: 'Checar calado real antes do embarque',
      windowTag: 'Exige confirmação local de régua',
    },
    timeSeries: [
      { label: '01/Mai', obs: 14.8, pred: 14.7, coneTop: 14.95 },
      { label: '15/Mai', obs: 15.4, pred: 15.3, coneTop: 15.55 },
      { label: '01/Jun', obs: 15.9, pred: 15.85, coneTop: 16.05 },
      { label: '15/Jun', obs: 15.6, pred: 15.72, coneTop: 15.85 },
      { label: '01/Jul', obs: 14.4, pred: 15.05, coneTop: 15.2 },
      { label: '15/Jul', obs: 13.0, pred: 14.15, coneTop: 14.3 },
      { label: '01/Ago', obs: 11.3, pred: 13.1, coneTop: 13.25 },
      { label: '15/Ago', obs: 9.8, pred: 11.9, coneTop: 12.1 },
      { label: '01/Set', obs: 8.6, pred: 9.45, coneTop: 9.65, gapBefore: true },
      { label: '05/Dez', obs: 10.2, pred: 10.0, coneTop: 10.35 },
      { label: '12/Dez', obs: 11.1, pred: 10.95, coneTop: 11.25 },
      { label: '19/Dez', obs: 11.9, pred: 11.75, coneTop: 12.05 },
    ],
    seasonality: [
      { month: 'Jan', risk: 42, level: 'warning', p75: '11,2 m', tip: 'Subida gradual com boa navegabilidade.' },
      { month: 'Fev', risk: 58, level: 'warning', p75: '12,6 m', tip: 'Elevação contínua sem grandes desvios.' },
      { month: 'Mar', risk: 72, level: 'high', p75: '13,9 m', tip: 'Aproximação do P75: proteger áreas portuárias baixas.' },
      { month: 'Abr', risk: 84, level: 'high', p75: '14,8 m', tip: 'Cheia amazônica avançada.' },
      { month: 'Mai', risk: 92, level: 'critical', p75: '15,5 m', tip: 'Pico de cheia (≥ P75): operar em docas elevadas.' },
      { month: 'Jun', risk: 90, level: 'critical', p75: '15,7 m', tip: 'Cota máxima: atenção à logística de margem.' },
      { month: 'Jul', risk: 74, level: 'high', p75: '14,1 m', tip: 'Vazante inicia: API começa a superestimar nível.' },
      { month: 'Ago', risk: 68, level: 'high', p75: '11,4 m', tip: 'Maior erro na descida (0,53 m): validar calado.' },
      { month: 'Set', risk: 60, level: 'warning', p75: '9,1 m', tip: 'Período histórico com lacunas de até 94 dias.' },
      { month: 'Out', risk: 50, level: 'warning', p75: '8,4 m', tip: 'Fracionar cargas fluviais na estiagem.' },
      { month: 'Nov', risk: 36, level: 'safe', p75: '9,5 m', tip: 'Retomada lenta com risco controlado.' },
      { month: 'Dez', risk: 38, level: 'safe', p75: '10,4 m', tip: 'Planejar estoque antes da cheia de Q2.' },
    ],
    defaultMonth: 'Ago',
    gemini: {
      cargoAtRisk: 'R$ 220.000',
      financialSummary:
        'Carga em exposição de atraso: R$ 220.000. Recomendação: Fracionar embarque e confirmar régua portuária local antes de liberar carretas para a balsa.',
      actions: [
        'Descontar 0,53 m da cota prevista pela API durante o período de vazante.',
        'Exigir foto/leitura da régua local sempre que houver lacuna > 3 dias no sinal.',
        'Fracionar lotes pesados evitando encalhe ou fila de espera no porto fluvial.',
      ],
      carrierActionLabel: 'Acesso fluvial Solimões — Validar calado local antes de descer à rampa',
      carrierName: 'Operação Multimodal Solimões • 11 Motoristas',
      carrierMessage: `🟡 *BOLETIM DE DESPACHO — ROTACLIMA PRO*
Corredor Amazônico (Rio Solimões • ANA_12351000)

*DECISÃO: ENVIO COM CAUTELA (CONFERÊNCIA LOCAL)*

🌊 *Motivo:* Na vazante, a API automática superestima o rio em cerca de 0,53 m e a estação possui histórico de lacunas de até 94 dias.

🚚 *Instrução para Motoristas:*
• Aguardar confirmação de calado da balsa no Pátio de Apoio 01 antes de descer para o porto.
• Cargas acima de 28t serão fracionadas.

Confirme recebimento com a Central.`,
    },
  },

  // === 3 SECONDARY OFFICIAL CORRIDORS (ALL 7 STATIONS INTERACTIVE!) ===
  {
    code: 'ANA_27110000',
    corridorName: 'Corredor Tocantins-Araguaia',
    regionShort: 'Tocantins (TO) • BR-153',
    biome: 'Cerrado',
    basin: 'Bacia Tocantins-Araguaia',
    isPrimary: false,
    decisionTone: 'amber',
    decisionBadge: 'ENVIO COM CAUTELA',
    verdictHeadline: 'ENVIO COM CAUTELA — 50 Lacunas & Subestimação na Subida (-0,96 m)',
    verdictSub:
      'Boa precisão geral (MAE 0,067 m), porém apresenta 50 lacunas temporais (máx. 56 dias) e viés negativo de -0,13 m na subida com picos de até -0,96 m.',
    records: 567,
    startDate: '2024-02-02',
    endDate: '2025-12-31',
    mae: 0.067,
    rmse: 0.1648,
    bias: -0.013,
    maxError: 0.9591,
    pctOver: 55.91,
    pctUnder: 44.09,
    rising: { n: 116, mae: 0.1358, bias: -0.1315 },
    falling: { n: 107, mae: 0.0404, bias: -0.0018 },
    highP75: { n: 142, mae: 0.0518, bias: -0.0393, worstUnder: -0.9591 },
    gaps: { consecutiveDays: 516, gapCount: 50, maxGapDays: 56 },
    reliabilityScore: 81,
    reliabilityLabel: 'Boa • Monitorar 50 lacunas históricas',
    p75Level: 6.2,
    forecast: {
      rawApi: 5.85,
      rawNote: 'Próximo do P75 (6,20 m)',
      calibratedMargin: '+0,96 m',
      marginNote: 'Margem preventiva para pico na subida',
      expectedReal: 6.81,
      expectedNote: 'Exige atenção em pontes vicinais',
      windowTag: 'Liberado na rodovia principal (BR-153)',
    },
    timeSeries: [
      { label: '01/Jan', obs: 4.9, pred: 4.82, coneTop: 5.2 },
      { label: '10/Jan', obs: 5.5, pred: 5.3, coneTop: 5.95 },
      { label: '20/Jan', obs: 6.4, pred: 5.85, coneTop: 6.81 },
      { label: '30/Jan', obs: 6.85, pred: 6.2, coneTop: 7.05 },
      { label: '10/Fev', obs: 6.45, pred: 6.48, coneTop: 6.75 },
      { label: '20/Fev', obs: 6.0, pred: 5.99, coneTop: 6.25 },
      { label: '01/Mar', obs: 5.4, pred: 5.42, coneTop: 5.65 },
      { label: '15/Mar', obs: 4.8, pred: 4.81, coneTop: 5.05 },
      { label: '01/Mai', obs: 3.9, pred: 3.92, coneTop: 4.15, gapBefore: true },
      { label: '15/Mai', obs: 3.5, pred: 3.51, coneTop: 3.7 },
      { label: '01/Jun', obs: 3.1, pred: 3.12, coneTop: 3.3 },
      { label: '15/Jun', obs: 2.9, pred: 2.9, coneTop: 3.1 },
    ],
    seasonality: [
      { month: 'Jan', risk: 82, level: 'high', p75: '6,4 m', tip: 'Pico de chuvas: aplicar margem +0,96 m na subida.' },
      { month: 'Fev', risk: 80, level: 'high', p75: '6,3 m', tip: 'Atenção a acessos vicinais e pontes baixas.' },
      { month: 'Mar', risk: 68, level: 'warning', p75: '5,7 m', tip: 'Redução gradual de cheia.' },
      { month: 'Abr', risk: 48, level: 'warning', p75: '4,8 m', tip: 'Operação normal na BR-153.' },
      { month: 'Mai', risk: 26, level: 'safe', p75: '3,7 m', tip: 'Janela seca aberta para grandes volumes.' },
      { month: 'Jun', risk: 16, level: 'safe', p75: '3,1 m', tip: 'Risco hidrológico mínimo.' },
      { month: 'Jul', risk: 12, level: 'safe', p75: '2,8 m', tip: 'Estiagem estável.' },
      { month: 'Ago', risk: 10, level: 'safe', p75: '2,6 m', tip: 'Capacidade rodoviária plena.' },
      { month: 'Set', risk: 14, level: 'safe', p75: '2,8 m', tip: 'Sem restrições de despacho.' },
      { month: 'Out', risk: 32, level: 'safe', p75: '3,6 m', tip: 'Início das chuvas.' },
      { month: 'Nov', risk: 54, level: 'warning', p75: '4,9 m', tip: 'Checar continuidade de telemetria (50 lacunas históricas).' },
      { month: 'Dez', risk: 74, level: 'high', p75: '5,9 m', tip: 'Subida rápida: reforçar auditoria diária.' },
    ],
    defaultMonth: 'Jan',
    gemini: {
      cargoAtRisk: 'R$ 150.000',
      financialSummary:
        'Exposição concentrada em entregas vicinais (R$ 150.000). Recomendação: Liberar tronco principal BR-153 e validar acessos secundários antes da saída.',
      actions: [
        'Manter expedição normal na BR-153 evitando estradas secundárias próximas à várzea.',
        'Ativar checagem manual em caso de lacuna de leitura na estação ANA_27110000.',
        'Aplicar margem preventiva de +0,96 m durante chuvas intensas em Jan–Fev.',
      ],
      carrierActionLabel: 'BR-153 liberada • Cautela em acessos vicinais próximos ao rio',
      carrierName: 'Frota Norte-Sul • 10 Motoristas',
      carrierMessage: `🟡 *BOLETIM DE DESPACHO — ROTACLIMA PRO*
Corredor Tocantins-Araguaia (ANA_27110000)

*DECISÃO: ENVIO COM CAUTELA*

🌊 *Situação:* Subida com viés negativo histórico (-0,13 m; pior caso -0,96 m) e 50 lacunas registradas na telemetria.

🚚 *Instrução:* Seguir pela *BR-153* principal e evitar atalhos em estradas vicinais próximas à margem do rio.`,
    },
  },

  {
    code: 'ANA_34251000',
    corridorName: 'Corredor Meio-Norte — Parnaíba',
    regionShort: 'Piauí / Maranhão • BR-316',
    biome: 'Cerrado / Caatinga',
    basin: 'Bacia do Parnaíba',
    isPrimary: false,
    decisionTone: 'amber',
    decisionBadge: 'ENVIO COM CAUTELA',
    verdictHeadline: 'ENVIO COM CAUTELA — Maior Lacuna do Dataset (108 dias)',
    verdictSub:
      'Estação com boa acurácia geral (MAE 0,082 m), mas registra a maior interrupção de dados consecutivos do estudo (108 dias) e viés de -0,15 m na subida.',
    records: 395,
    startDate: '2024-06-11',
    endDate: '2025-12-26',
    mae: 0.0817,
    rmse: 0.1537,
    bias: -0.009,
    maxError: 0.8468,
    pctOver: 47.85,
    pctUnder: 52.15,
    rising: { n: 69, mae: 0.1638, bias: -0.1458 },
    falling: { n: 88, mae: 0.1504, bias: 0.081 },
    highP75: { n: 99, mae: 0.0997, bias: 0.028, worstUnder: -0.4642 },
    gaps: { consecutiveDays: 370, gapCount: 24, maxGapDays: 108 },
    reliabilityScore: 68,
    reliabilityLabel: 'Cautela • Lacuna histórica de até 108 dias',
    p75Level: 3.8,
    forecast: {
      rawApi: 3.45,
      rawNote: 'Abaixo do P75 (3,80 m), com risco de lacuna',
      calibratedMargin: '+0,46 m',
      marginNote: 'Margem de subida (pior subestimação P75)',
      expectedReal: 3.91,
      expectedNote: 'Cruza limiar P75 com a margem aplicada',
      windowTag: 'Validar telemetria antes do despacho',
    },
    timeSeries: [
      { label: '01/Jan', obs: 2.9, pred: 2.85, coneTop: 3.15 },
      { label: '10/Jan', obs: 3.4, pred: 3.2, coneTop: 3.65 },
      { label: '20/Jan', obs: 4.1, pred: 3.7, coneTop: 4.16 },
      { label: '30/Jan', obs: 3.9, pred: 3.98, coneTop: 4.2 },
      { label: '10/Fev', obs: 3.5, pred: 3.62, coneTop: 3.85 },
      { label: '20/Fev', obs: 3.2, pred: 3.28, coneTop: 3.5 },
      { label: '01/Mar', obs: 3.7, pred: 3.45, coneTop: 3.91 },
      { label: '15/Mar', obs: 4.0, pred: 3.88, coneTop: 4.25 },
      { label: '01/Jul', obs: 2.1, pred: 2.12, coneTop: 2.3, gapBefore: true },
      { label: '15/Jul', obs: 2.0, pred: 2.02, coneTop: 2.2 },
      { label: '01/Ago', obs: 1.9, pred: 1.91, coneTop: 2.1 },
      { label: '15/Ago', obs: 1.85, pred: 1.86, coneTop: 2.05 },
    ],
    seasonality: [
      { month: 'Jan', risk: 68, level: 'warning', p75: '3,6 m', tip: 'Acompanhar subida rápida de início de ano.' },
      { month: 'Fev', risk: 78, level: 'high', p75: '3,9 m', tip: 'Período chuvoso: conferir sinal diário da estação.' },
      { month: 'Mar', risk: 84, level: 'high', p75: '4,1 m', tip: 'Pico sazonal P75 da Bacia do Parnaíba.' },
      { month: 'Abr', risk: 70, level: 'warning', p75: '3,7 m', tip: 'Chuvas diminuem; atenção a lacunas.' },
      { month: 'Mai', risk: 42, level: 'safe', p75: '3,0 m', tip: 'Normalização do transporte.' },
      { month: 'Jun', risk: 24, level: 'safe', p75: '2,4 m', tip: 'Fluxo livre.' },
      { month: 'Jul', risk: 18, level: 'safe', p75: '2,1 m', tip: 'Período sujeito a lacuna longa de sensor (108d).' },
      { month: 'Ago', risk: 14, level: 'safe', p75: '1,9 m', tip: 'Estiagem seca: baixo risco hídrico.' },
      { month: 'Set', risk: 14, level: 'safe', p75: '1,9 m', tip: 'Operação regular.' },
      { month: 'Out', risk: 20, level: 'safe', p75: '2,1 m', tip: 'Operação regular.' },
      { month: 'Nov', risk: 34, level: 'safe', p75: '2,6 m', tip: 'Início gradual de chuvas.' },
      { month: 'Dez', risk: 52, level: 'warning', p75: '3,2 m', tip: 'Ativar conferência de continuidade de dados.' },
    ],
    defaultMonth: 'Mar',
    gemini: {
      cargoAtRisk: 'R$ 120.000',
      financialSummary:
        'Exposição moderada (R$ 120.000). Recomendação: Confirmar se não há lacuna ativa de telemetria antes de liberar rotas na BR-316 em dias de chuva forte.',
      actions: [
        'Verificar data da última leitura válida (histórico inclui lacuna de até 108 dias).',
        'Aplicar margem de +0,46 m em episódios de elevação rápida entre Jan e Abr.',
        'Liberar carga na BR-316 após confirmação de pista seca junto à transportadora.',
      ],
      carrierActionLabel: 'BR-316 em cautela — Checar telemetria ativa contra lacunas',
      carrierName: 'Frota Meio-Norte • 8 Motoristas',
      carrierMessage: `🟡 *BOLETIM DE DESPACHO — ROTACLIMA PRO*
Corredor Meio-Norte (Parnaíba • ANA_34251000)

*DECISÃO: ENVIO COM CAUTELA*

🌊 *Situação:* Viés de -0,15 m na subida e histórico de lacunas de até 108 dias sem leitura contínua.

🚚 *Instrução:* Manter despacho pela *BR-316* com reporte de condição de pista pelos motoristas a cada parada.`,
    },
  },

  {
    code: 'ANA_71350001',
    corridorName: 'Corredor Sul — Rio Canoas',
    regionShort: 'Santa Catarina (SC) • BR-282 / BR-116',
    biome: 'Mata Atlântica',
    basin: 'Bacia do Rio Uruguai',
    isPrimary: false,
    decisionTone: 'amber',
    decisionBadge: 'ENVIO COM CAUTELA',
    verdictHeadline: 'ENVIO COM CAUTELA — Cheias Rápidas Subestimam até -0,65 m',
    verdictSub:
      'Boa precisão em regime normal (MAE 0,095 m), mas o erro salta para 0,16 m na subida (viés -0,10 m; pior subestimação -0,65 m em nível elevado).',
    records: 472,
    startDate: '2024-05-30',
    endDate: '2025-10-31',
    mae: 0.0947,
    rmse: 0.1599,
    bias: -0.0065,
    maxError: 1.1229,
    pctOver: 53.81,
    pctUnder: 46.19,
    rising: { n: 156, mae: 0.1618, bias: -0.0965 },
    falling: { n: 245, mae: 0.0642, bias: 0.043 },
    highP75: { n: 118, mae: 0.0916, bias: -0.0296, worstUnder: -0.6469 },
    gaps: { consecutiveDays: 448, gapCount: 23, maxGapDays: 20 },
    reliabilityScore: 78,
    reliabilityLabel: 'Boa • Atenção em frentes frias intensas',
    p75Level: 4.1,
    forecast: {
      rawApi: 3.85,
      rawNote: 'Próximo do limiar P75 (4,10 m)',
      calibratedMargin: '+0,65 m',
      marginNote: 'Margem para cheia rápida na bacia Sul',
      expectedReal: 4.5,
      expectedNote: 'Ultrapassa P75 sob frente fria',
      windowTag: 'Acompanhar janela de 12h na BR-282',
    },
    timeSeries: [
      { label: '01/Set', obs: 2.6, pred: 2.62, coneTop: 2.9 },
      { label: '06/Set', obs: 2.9, pred: 2.85, coneTop: 3.25 },
      { label: '11/Set', obs: 3.6, pred: 3.35, coneTop: 3.95 },
      { label: '16/Set', obs: 4.45, pred: 3.85, coneTop: 4.5 },
      { label: '21/Set', obs: 4.1, pred: 4.05, coneTop: 4.45 },
      { label: '26/Set', obs: 3.5, pred: 3.58, coneTop: 3.85 },
      { label: '01/Out', obs: 3.1, pred: 3.16, coneTop: 3.4 },
      { label: '06/Out', obs: 3.8, pred: 3.55, coneTop: 4.15 },
      { label: '11/Out', obs: 4.3, pred: 3.95, coneTop: 4.55 },
      { label: '16/Out', obs: 3.7, pred: 3.78, coneTop: 4.0 },
      { label: '21/Out', obs: 3.2, pred: 3.24, coneTop: 3.45 },
      { label: '26/Out', obs: 2.8, pred: 2.83, coneTop: 3.05 },
    ],
    seasonality: [
      { month: 'Jan', risk: 54, level: 'warning', p75: '3,7 m', tip: 'Chuvas convectivas rápidas: acompanhar alertas diários.' },
      { month: 'Fev', risk: 50, level: 'warning', p75: '3,6 m', tip: 'Operação controlada.' },
      { month: 'Mar', risk: 40, level: 'safe', p75: '3,3 m', tip: 'Bom período para abastecimento.' },
      { month: 'Abr', risk: 34, level: 'safe', p75: '3,1 m', tip: 'Fluxo estável.' },
      { month: 'Mai', risk: 58, level: 'warning', p75: '3,9 m', tip: 'Frentes frias de outono elevam cota rapidamente.' },
      { month: 'Jun', risk: 62, level: 'warning', p75: '4,0 m', tip: 'Monitorar subidas em menos de 24h.' },
      { month: 'Jul', risk: 52, level: 'warning', p75: '3,7 m', tip: 'Atenção moderada em eventos de ciclone.' },
      { month: 'Ago', risk: 44, level: 'safe', p75: '3,4 m', tip: 'Operação regular.' },
      { month: 'Set', risk: 76, level: 'high', p75: '4,3 m', tip: 'Pico de primavera (≥ P75): aplicar margem +0,65 m.' },
      { month: 'Out', risk: 82, level: 'high', p75: '4,5 m', tip: 'Mês mais crítico na Bacia Sul: priorizar BR-116.' },
      { month: 'Nov', risk: 60, level: 'warning', p75: '3,9 m', tip: 'Risco moderado sob controle.' },
      { month: 'Dez', risk: 46, level: 'safe', p75: '3,5 m', tip: 'Fluxo regular para entregas de fim de ano.' },
    ],
    defaultMonth: 'Out',
    gemini: {
      cargoAtRisk: 'R$ 185.000',
      financialSummary:
        'Carga em atenção: R$ 185.000. Recomendação: Antecipar despacho em 6h antes da passagem da frente fria e evitar pontes baixas secundárias em SC.',
      actions: [
        'Considerar margem de +0,65 m devido a picos rápidos não captados em médias diárias.',
        'Priorizar eixo principal BR-116 em vez de desvios vicinais próximos ao Rio Canoas.',
        'Monitorar atualização horária local durante frentes frias de primavera.',
      ],
      carrierActionLabel: 'BR-282 / BR-116 em cautela — Antecipar saída antes da frente fria',
      carrierName: 'Frota SulLog • 12 Motoristas',
      carrierMessage: `🟡 *BOLETIM DE DESPACHO — ROTACLIMA PRO*
Corredor Sul (Rio Canoas • ANA_71350001)

*DECISÃO: ENVIO COM CAUTELA*

🌊 *Situação:* Frente fria em aproximação; na subida rápida a API pode subestimar até -0,65 m (cota calibrada: *4,50 m*).

🚚 *Instrução:* Antecipar saída em 6h e permanecer no corredor principal *BR-116*.`,
    },
  },
];
