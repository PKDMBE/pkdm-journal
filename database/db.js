import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('tradingjournal_v2.db');

export function initDatabase() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS trades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT,
      asset TEXT,
      side TEXT,
      lotSize TEXT,
      leverage TEXT,
      entryPrice TEXT,
      stopLoss TEXT,
      takeProfit TEXT,
      resultEuro TEXT,
      session TEXT,
      setup TEXT,
      status TEXT,
      note TEXT,
      entryImage TEXT,
      exitImage TEXT
    );

    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      startingCapital TEXT,
      dailyTarget TEXT,
      monthlyTarget TEXT,
      rrMinimum TEXT,
      dailyDrawdownMax TEXT
    );

    CREATE TABLE IF NOT EXISTS capital_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT,
      type TEXT,
      amount TEXT,
      note TEXT
    );
  `);

  const tradeColumns = db.getAllSync(`PRAGMA table_info(trades)`);
  const settingsColumns = db.getAllSync(`PRAGMA table_info(settings)`);

  const hasEntryImage = tradeColumns.some((col) => col.name === 'entryImage');
  const hasExitImage = tradeColumns.some((col) => col.name === 'exitImage');

  const hasMonthlyTarget = settingsColumns.some((col) => col.name === 'monthlyTarget');
  const hasRrMinimum = settingsColumns.some((col) => col.name === 'rrMinimum');
  const hasDailyDrawdownMax = settingsColumns.some(
    (col) => col.name === 'dailyDrawdownMax'
  );

  if (!hasEntryImage) {
    db.execSync(`ALTER TABLE trades ADD COLUMN entryImage TEXT;`);
  }

  if (!hasExitImage) {
    db.execSync(`ALTER TABLE trades ADD COLUMN exitImage TEXT;`);
  }

  if (!hasMonthlyTarget) {
    db.execSync(`ALTER TABLE settings ADD COLUMN monthlyTarget TEXT;`);
  }

  if (!hasRrMinimum) {
    db.execSync(`ALTER TABLE settings ADD COLUMN rrMinimum TEXT;`);
  }

  if (!hasDailyDrawdownMax) {
    db.execSync(`ALTER TABLE settings ADD COLUMN dailyDrawdownMax TEXT;`);
  }

  const settings = db.getAllSync(`SELECT * FROM settings`);

  if (!settings || settings.length === 0) {
    db.runSync(
      `INSERT INTO settings (
        startingCapital,
        dailyTarget,
        monthlyTarget,
        rrMinimum,
        dailyDrawdownMax
      ) VALUES (?, ?, ?, ?, ?)`,
      ['50', '20', '0', '2', '10']
    );
  }
}

export function addTrade(
  date,
  asset,
  side,
  lotSize,
  leverage,
  entryPrice,
  stopLoss,
  takeProfit,
  resultEuro,
  session,
  setup,
  status,
  note,
  entryImage = '',
  exitImage = ''
) {
  db.runSync(
    `INSERT INTO trades
    (
      date,
      asset,
      side,
      lotSize,
      leverage,
      entryPrice,
      stopLoss,
      takeProfit,
      resultEuro,
      session,
      setup,
      status,
      note,
      entryImage,
      exitImage
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      date,
      asset,
      side,
      lotSize,
      leverage,
      entryPrice,
      stopLoss,
      takeProfit,
      resultEuro,
      session,
      setup,
      status,
      note,
      entryImage,
      exitImage,
    ]
  );
}

export function getTrades() {
  return db.getAllSync(`SELECT * FROM trades ORDER BY id ASC`);
}

export function getTradeById(id) {
  const data = db.getAllSync(`SELECT * FROM trades WHERE id = ? LIMIT 1`, [id]);
  return data[0];
}

export function updateTrade(
  id,
  asset,
  side,
  lotSize,
  leverage,
  entryPrice,
  stopLoss,
  takeProfit,
  resultEuro,
  session,
  setup,
  status,
  note,
  entryImage = '',
  exitImage = ''
) {
  db.runSync(
    `UPDATE trades
     SET asset = ?, side = ?, lotSize = ?, leverage = ?, entryPrice = ?, stopLoss = ?, takeProfit = ?, resultEuro = ?, session = ?, setup = ?, status = ?, note = ?, entryImage = ?, exitImage = ?
     WHERE id = ?`,
    [
      asset,
      side,
      lotSize,
      leverage,
      entryPrice,
      stopLoss,
      takeProfit,
      resultEuro,
      session,
      setup,
      status,
      note,
      entryImage,
      exitImage,
      id,
    ]
  );
}

export function deleteTrade(id) {
  db.runSync(`DELETE FROM trades WHERE id = ?`, [id]);
}

export function getSettings() {
  const data = db.getAllSync(`SELECT * FROM settings LIMIT 1`);
  return data[0];
}

export function saveSettings(settings) {
  const current = db.getAllSync(`SELECT * FROM settings LIMIT 1`);

  const startingCapital = String(settings?.startingCapital ?? 50);
  const dailyTarget = String(settings?.dailyTarget ?? 20);
  const monthlyTarget = String(settings?.monthlyTarget ?? 0);
  const rrMinimum = String(settings?.rrMinimum ?? 2);
  const dailyDrawdownMax = String(settings?.dailyDrawdownMax ?? 10);

  if (!current || current.length === 0) {
    db.runSync(
      `INSERT INTO settings (
        startingCapital,
        dailyTarget,
        monthlyTarget,
        rrMinimum,
        dailyDrawdownMax
      ) VALUES (?, ?, ?, ?, ?)`,
      [
        startingCapital,
        dailyTarget,
        monthlyTarget,
        rrMinimum,
        dailyDrawdownMax,
      ]
    );
  } else {
    db.runSync(
      `UPDATE settings
       SET startingCapital = ?, dailyTarget = ?, monthlyTarget = ?, rrMinimum = ?, dailyDrawdownMax = ?
       WHERE id = ?`,
      [
        startingCapital,
        dailyTarget,
        monthlyTarget,
        rrMinimum,
        dailyDrawdownMax,
        current[0].id,
      ]
    );
  }
}

export function updateSettings(
  startingCapital,
  dailyTarget,
  monthlyTarget = '0',
  rrMinimum = '2',
  dailyDrawdownMax = '10'
) {
  const current = db.getAllSync(`SELECT * FROM settings LIMIT 1`);

  if (!current || current.length === 0) {
    db.runSync(
      `INSERT INTO settings (
        startingCapital,
        dailyTarget,
        monthlyTarget,
        rrMinimum,
        dailyDrawdownMax
      ) VALUES (?, ?, ?, ?, ?)`,
      [
        startingCapital,
        dailyTarget,
        monthlyTarget,
        rrMinimum,
        dailyDrawdownMax,
      ]
    );
  } else {
    db.runSync(
      `UPDATE settings
       SET startingCapital = ?, dailyTarget = ?, monthlyTarget = ?, rrMinimum = ?, dailyDrawdownMax = ?
       WHERE id = ?`,
      [
        startingCapital,
        dailyTarget,
        monthlyTarget,
        rrMinimum,
        dailyDrawdownMax,
        current[0].id,
      ]
    );
  }
}

export function addCapitalEvent(date, type, amount, note) {
  db.runSync(
    `INSERT INTO capital_events (date, type, amount, note)
     VALUES (?, ?, ?, ?)`,
    [date, type, amount, note]
  );
}

export function getCapitalEvents() {
  return db.getAllSync(`SELECT * FROM capital_events ORDER BY id DESC`);
}

export function deleteCapitalEvent(id) {
  db.runSync(`DELETE FROM capital_events WHERE id = ?`, [id]);
}

function getCapitalEventsSummary() {
  const events = db.getAllSync(`SELECT * FROM capital_events ORDER BY id ASC`);

  const totalAdded = events
    .filter((e) => String(e.type || '') === 'ADD')
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const totalWithdrawn = events
    .filter((e) => String(e.type || '') === 'WITHDRAW')
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const netCapitalFlow = totalAdded - totalWithdrawn;

  return {
    events,
    totalAdded,
    totalWithdrawn,
    netCapitalFlow,
  };
}

function buildDailySeries(trades, startingCapital, capitalFlow) {
  const dailyMap = {};

  trades.forEach((trade) => {
    const tradeDate = String(trade.date || '');
    const dayKey = tradeDate.slice(0, 10);
    const result = Number(trade.resultEuro || 0);

    if (!dailyMap[dayKey]) {
      dailyMap[dayKey] = 0;
    }

    dailyMap[dayKey] += result;
  });

  const keys = Object.keys(dailyMap).sort();
  let runningCapital = startingCapital + capitalFlow;

  return keys.map((key) => {
    runningCapital += dailyMap[key];
    return {
      label: key,
      pnl: dailyMap[key],
      capital: runningCapital,
    };
  });
}

export function getDashboardData() {
  const trades = db.getAllSync(`SELECT * FROM trades ORDER BY id ASC`);
  const settings = getSettings();
  const capitalSummary = getCapitalEventsSummary();

  const startingCapital = Number(settings?.startingCapital || 50);
  const dailyTarget = Number(settings?.dailyTarget || 20);
  const monthlyTarget = Number(settings?.monthlyTarget || 0);
  const rrMinimum = Number(settings?.rrMinimum || 2);
  const dailyDrawdownMax = Number(settings?.dailyDrawdownMax || 10);

  const total = trades.length;
  const wins = trades.filter((t) => Number(t.resultEuro) > 0).length;
  const losses = trades.filter((t) => Number(t.resultEuro) < 0).length;
  const winrate = total > 0 ? (wins / total) * 100 : 0;

  const pnlTotal = trades.reduce((sum, t) => sum + Number(t.resultEuro || 0), 0);

  const best =
    trades.length > 0
      ? Math.max(...trades.map((t) => Number(t.resultEuro || 0)))
      : 0;

  const worst =
    trades.length > 0
      ? Math.min(...trades.map((t) => Number(t.resultEuro || 0)))
      : 0;

  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yyyy = String(today.getFullYear());
  const todayKey = `${dd}/${mm}/${yyyy}`;

  const todayTrades = trades.filter((t) => {
    const tradeDate = String(t.date || '');
    return tradeDate.includes(todayKey);
  });

  const pnlToday = todayTrades.reduce(
    (sum, t) => sum + Number(t.resultEuro || 0),
    0
  );

  const currentCapital =
    startingCapital + capitalSummary.netCapitalFlow + pnlTotal;

  const progressPercent =
    dailyTarget > 0
      ? Math.max(0, Math.min(100, (pnlToday / dailyTarget) * 100))
      : 0;

  const stopTrading = pnlToday >= dailyTarget;
  const remainingBeforeDailyCut =
    dailyDrawdownMax > 0
      ? Math.max(0, dailyDrawdownMax + pnlToday)
      : 0;

  return {
    total,
    wins,
    losses,
    winrate,
    pnlTotal,
    pnlToday,
    best,
    worst,
    startingCapital,
    currentCapital,
    dailyTarget,
    monthlyTarget,
    rrMinimum,
    dailyDrawdownMax,
    remainingBeforeDailyCut,
    progressPercent,
    stopTrading,
    totalAdded: capitalSummary.totalAdded,
    totalWithdrawn: capitalSummary.totalWithdrawn,
    netCapitalFlow: capitalSummary.netCapitalFlow,
  };
}

export function getAnalysisData() {
  const trades = db.getAllSync(`SELECT * FROM trades ORDER BY id ASC`);
  const settings = getSettings();
  const capitalSummary = getCapitalEventsSummary();

  const startingCapital = Number(settings?.startingCapital || 50);
  const monthlyTarget = Number(settings?.monthlyTarget || 0);
  const rrMinimum = Number(settings?.rrMinimum || 2);
  const dailyDrawdownMax = Number(settings?.dailyDrawdownMax || 10);

  const total = trades.length;
  const pnlTotal = trades.reduce((sum, t) => sum + Number(t.resultEuro || 0), 0);
  const currentCapital =
    startingCapital + capitalSummary.netCapitalFlow + pnlTotal;

  const wins = trades.filter((t) => Number(t.resultEuro) > 0);
  const losses = trades.filter((t) => Number(t.resultEuro) < 0);

  const winrate = total > 0 ? (wins.length / total) * 100 : 0;
  const lossrate = total > 0 ? (losses.length / total) * 100 : 0;

  const avgWin =
    wins.length > 0
      ? wins.reduce((sum, t) => sum + Number(t.resultEuro || 0), 0) / wins.length
      : 0;

  const avgLoss =
    losses.length > 0
      ? losses.reduce((sum, t) => sum + Number(t.resultEuro || 0), 0) / losses.length
      : 0;

  const totalWinAmount = wins.reduce((sum, t) => sum + Number(t.resultEuro || 0), 0);
  const totalLossAmount = Math.abs(
    losses.reduce((sum, t) => sum + Number(t.resultEuro || 0), 0)
  );

  const profitFactor =
    totalLossAmount > 0
      ? totalWinAmount / totalLossAmount
      : totalWinAmount > 0
      ? totalWinAmount
      : 0;

  const expectancy = total > 0 ? pnlTotal / total : 0;

  const bestTrade =
    trades.length > 0
      ? Math.max(...trades.map((t) => Number(t.resultEuro || 0)))
      : 0;

  const worstTrade =
    trades.length > 0
      ? Math.min(...trades.map((t) => Number(t.resultEuro || 0)))
      : 0;

  const londonTrades = trades.filter((t) => String(t.session || '') === 'London');
  const newYorkTrades = trades.filter((t) => String(t.session || '') === 'New York');
  const tokyoTrades = trades.filter((t) => String(t.session || '') === 'Tokyo');

  const londonPnl = londonTrades.reduce((sum, t) => sum + Number(t.resultEuro || 0), 0);
  const newYorkPnl = newYorkTrades.reduce((sum, t) => sum + Number(t.resultEuro || 0), 0);
  const tokyoPnl = tokyoTrades.reduce((sum, t) => sum + Number(t.resultEuro || 0), 0);

  const breakoutTrades = trades.filter((t) => String(t.setup || '') === 'Breakout');
  const pullbackTrades = trades.filter((t) => String(t.setup || '') === 'Pullback');
  const trendTrades = trades.filter((t) => String(t.setup || '') === 'Trend');

  const breakoutPnl = breakoutTrades.reduce((sum, t) => sum + Number(t.resultEuro || 0), 0);
  const pullbackPnl = pullbackTrades.reduce((sum, t) => sum + Number(t.resultEuro || 0), 0);
  const trendPnl = trendTrades.reduce((sum, t) => sum + Number(t.resultEuro || 0), 0);

  const dailySeries = buildDailySeries(
    trades,
    startingCapital,
    capitalSummary.netCapitalFlow
  );

  return {
    total,
    pnlTotal,
    currentCapital,
    startingCapital,
    monthlyTarget,
    rrMinimum,
    dailyDrawdownMax,
    winrate,
    lossrate,
    avgWin,
    avgLoss,
    profitFactor,
    expectancy,
    bestTrade,
    worstTrade,
    londonTradesCount: londonTrades.length,
    newYorkTradesCount: newYorkTrades.length,
    tokyoTradesCount: tokyoTrades.length,
    londonPnl,
    newYorkPnl,
    tokyoPnl,
    breakoutTradesCount: breakoutTrades.length,
    pullbackTradesCount: pullbackTrades.length,
    trendTradesCount: trendTrades.length,
    breakoutPnl,
    pullbackPnl,
    trendPnl,
    dailySeries,
    totalAdded: capitalSummary.totalAdded,
    totalWithdrawn: capitalSummary.totalWithdrawn,
    netCapitalFlow: capitalSummary.netCapitalFlow,
  };
}