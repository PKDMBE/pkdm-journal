import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  Alert,
  Dimensions,
} from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import {
  getAnalysisData,
  getTrades,
  getCapitalEvents,
  getSettings,
} from '../database/db';
import PageHeader from '../components/PageHeader';

type Trade = {
  id: number;
  setup?: string;
  resultEuro?: string;
  date?: string;
};

type CapitalEvent = {
  id: number;
  date?: string;
  type?: string;
  amount?: string;
};

type HistoryItem = {
  date: string;
  type: string;
  amount: number;
  capital: number;
  sortValue: number;
};

type AnalysisData = {
  total: number;
  pnlTotal: number;
  currentCapital: number;
  startingCapital: number;
  winrate: number;
  lossrate: number;
  avgWin: number;
  avgLoss: number;
  profitFactor: number;
  expectancy: number;
  bestTrade: number;
  worstTrade: number;
  londonTradesCount: number;
  newYorkTradesCount: number;
  tokyoTradesCount: number;
  londonPnl: number;
  newYorkPnl: number;
  tokyoPnl: number;
  breakoutTradesCount: number;
  pullbackTradesCount: number;
  trendTradesCount: number;
  breakoutPnl: number;
  pullbackPnl: number;
  trendPnl: number;
  totalAdded: number;
  totalWithdrawn: number;
  netCapitalFlow: number;
  monthlyTarget?: number;
};

const SETUPS = [
  'Breakout',
  'Pullback',
  'Trend',
  'Reversal',
  'Haut Asia',
  'Bas Asia',
  'Fibonacci TP',
];

function parseBelgianDateToTimestamp(dateString: string) {
  if (!dateString || typeof dateString !== 'string') return 0;

  const cleaned = dateString.replace(',', '').trim();
  const parts = cleaned.split(' ');
  const datePart = parts[0];
  const timePart = parts[1] || '00:00';

  if (!datePart) return 0;

  const dateBits = datePart.split('/');
  const timeBits = timePart.split(':');

  const day = Number(dateBits[0] || '1');
  const month = Number(dateBits[1] || '1') - 1;
  const year = Number(dateBits[2] || '1970');
  const hours = Number(timeBits[0] || '0');
  const minutes = Number(timeBits[1] || '0');

  const ts = new Date(year, month, day, hours, minutes).getTime();
  return Number.isNaN(ts) ? 0 : ts;
}

function formatShortDate(dateString: string) {
  if (!dateString) return '-';
  const cleaned = dateString.replace(',', '').trim();
  const parts = cleaned.split(' ');
  return parts[0] || dateString;
}

type PremiumGraphProps = {
  history: HistoryItem[];
  startingCapital: number;
};

function PremiumCapitalGraph({ history, startingCapital }: PremiumGraphProps) {
  const screenWidth = Dimensions.get('window').width;
  const chartHeight = 220;
  const chartWidth = Math.max(screenWidth - 70, 320);

  const chronological = [...history].reverse();

  const points = useMemo(() => {
    const raw = [
      {
        label: 'Start',
        capital: Number(startingCapital || 0),
      },
      ...chronological.map((item) => ({
        label: formatShortDate(item.date),
        capital: Number(item.capital || 0),
      })),
    ];

    const values = raw.map((item) => item.capital);
    const min = Math.min(...values);
    const max = Math.max(...values);

    const paddingTop = 18;
    const paddingBottom = 18;
    const usableHeight = chartHeight - paddingTop - paddingBottom;

    const valueRange = max - min === 0 ? 1 : max - min;
    const stepX = raw.length <= 1 ? 0 : (chartWidth - 20) / (raw.length - 1);

    return raw.map((item, index) => {
      const normalized = (item.capital - min) / valueRange;
      const y = chartHeight - paddingBottom - normalized * usableHeight;
      const x = 10 + index * stepX;

      return {
        ...item,
        x,
        y,
      };
    });
  }, [chronological, startingCapital, chartHeight, chartWidth]);

  const gridValues = useMemo(() => {
    const values = points.map((p) => p.capital);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min === 0 ? 1 : max - min;

    return [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
      const value = min + range * ratio;
      const y = chartHeight - 18 - ratio * (chartHeight - 36);
      return {
        value: Math.round(value),
        y,
      };
    });
  }, [points, chartHeight]);

  function renderSegment(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    index: number
  ) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.sqrt(dx * dx + dy * dy);
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

    return (
      <View
        key={`segment-${index}`}
        style={[
          styles.graphSegment,
          {
            width: length,
            left: x1,
            top: y1,
            transform: [{ rotate: `${angle}deg` }],
          },
        ]}
      />
    );
  }

  return (
    <View style={styles.graphOuter}>
      <View style={styles.graphInner}>
        {gridValues.map((item, index) => (
          <View
            key={`grid-${index}`}
            style={[styles.gridLine, { top: item.y }]}
          />
        ))}

        {gridValues.map((item, index) => (
          <Text
            key={`grid-label-${index}`}
            style={[styles.gridLabel, { top: item.y - 9 }]}
          >
            {item.value}
          </Text>
        ))}

        {points.slice(0, -1).map((point, index) =>
          renderSegment(
            point.x,
            point.y,
            points[index + 1].x,
            points[index + 1].y,
            index
          )
        )}

        {points.map((point, index) => (
          <View
            key={`point-${index}`}
            style={[
              styles.graphPoint,
              {
                left: point.x - 5,
                top: point.y - 5,
              },
            ]}
          />
        ))}

        {points.map((point, index) => (
          <Text
            key={`x-label-${index}`}
            numberOfLines={1}
            style={[
              styles.xLabel,
              {
                left: point.x - 18,
                top: chartHeight + 8,
              },
            ]}
          >
            {index === 0 ? 'Start' : point.label.slice(0, 5)}
          </Text>
        ))}
      </View>
    </View>
  );
}

export default function AnalysisScreen() {
  const [data, setData] = useState<AnalysisData>({
    total: 0,
    pnlTotal: 0,
    currentCapital: 0,
    startingCapital: 0,
    winrate: 0,
    lossrate: 0,
    avgWin: 0,
    avgLoss: 0,
    profitFactor: 0,
    expectancy: 0,
    bestTrade: 0,
    worstTrade: 0,
    londonTradesCount: 0,
    newYorkTradesCount: 0,
    tokyoTradesCount: 0,
    londonPnl: 0,
    newYorkPnl: 0,
    tokyoPnl: 0,
    breakoutTradesCount: 0,
    pullbackTradesCount: 0,
    trendTradesCount: 0,
    breakoutPnl: 0,
    pullbackPnl: 0,
    trendPnl: 0,
    totalAdded: 0,
    totalWithdrawn: 0,
    netCapitalFlow: 0,
    monthlyTarget: 0,
  });

  const [trades, setTrades] = useState<Trade[]>([]);
  const [capitalHistory, setCapitalHistory] = useState<HistoryItem[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  function buildCapitalHistory(): HistoryItem[] {
    const allTrades = (getTrades() || []) as Trade[];
    const events = (getCapitalEvents() || []) as CapitalEvent[];
    const settings = getSettings();
    const startingCapital = Number(settings?.startingCapital || 0);

    const combined: {
      date: string;
      type: string;
      amount: number;
      sortValue: number;
    }[] = [];

    allTrades.forEach((t) => {
      const amount = Number(t.resultEuro || 0);
      combined.push({
        date: String(t.date || ''),
        type: amount >= 0 ? 'GAIN TRADE' : 'PERTE TRADE',
        amount,
        sortValue: parseBelgianDateToTimestamp(String(t.date || '')),
      });
    });

    events.forEach((e) => {
      const rawAmount = Number(e.amount || 0);
      const amount = String(e.type || '') === 'ADD' ? rawAmount : -rawAmount;

      combined.push({
        date: String(e.date || ''),
        type: String(e.type || '') === 'ADD' ? 'AJOUT CAPITAL' : 'RETRAIT',
        amount,
        sortValue: parseBelgianDateToTimestamp(String(e.date || '')),
      });
    });

    combined.sort((a, b) => a.sortValue - b.sortValue);

    let runningCapital = startingCapital;

    return combined
      .map((item) => {
        runningCapital += item.amount;
        return {
          ...item,
          capital: runningCapital,
        };
      })
      .reverse();
  }

  function loadData() {
    const analysis = (getAnalysisData() || {}) as AnalysisData;
    const allTrades = (getTrades() || []) as Trade[];
    const history = buildCapitalHistory();

    setData(analysis);
    setTrades(allTrades);
    setCapitalHistory(history);
  }

  function getColorStyle(value: number) {
    if (value > 0) return styles.green;
    if (value < 0) return styles.red;
    return styles.neutral;
  }

  const setupStats = useMemo(() => {
    return SETUPS.map((setupName) => {
      const filtered = trades.filter(
        (trade) => String(trade.setup || '') === setupName
      );

      const total = filtered.length;
      const wins = filtered.filter(
        (trade) => Number(trade.resultEuro || 0) > 0
      ).length;
      const pnl = filtered.reduce(
        (sum, trade) => sum + Number(trade.resultEuro || 0),
        0
      );
      const winrate = total > 0 ? (wins / total) * 100 : 0;

      return {
        name: setupName,
        total,
        pnl,
        winrate,
      };
    });
  }, [trades]);

  const monthlyProgress = useMemo(() => {
    const target = Number(data.monthlyTarget || 0);
    if (target <= 0) return 0;
    return Math.max(0, Math.min(100, (Number(data.pnlTotal || 0) / target) * 100));
  }, [data.monthlyTarget, data.pnlTotal]);

  async function exportPDF() {
    try {
      const today = new Date().toLocaleString('fr-BE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      const monthLabel = new Date().toLocaleString('fr-BE', {
        month: 'long',
        year: 'numeric',
      });

      const recentHistory = capitalHistory.slice(0, 10);

      const historyRows = recentHistory.length
        ? recentHistory
            .map(
              (item) => `
                <tr>
                  <td>${item.date || '-'}</td>
                  <td>${item.type}</td>
                  <td style="color:${item.amount > 0 ? '#22c55e' : item.amount < 0 ? '#ff3b4a' : '#e5e7eb'}; font-weight:800;">
                    ${item.amount > 0 ? '+' : ''}${item.amount}€
                  </td>
                  <td style="font-weight:800;">${item.capital}€</td>
                </tr>
              `
            )
            .join('')
        : `
            <tr>
              <td colspan="4">Aucun mouvement disponible</td>
            </tr>
          `;

      const setupRows = setupStats
        .map(
          (item) => `
            <tr>
              <td>${item.name}</td>
              <td>${item.total}</td>
              <td>${item.winrate.toFixed(1)}%</td>
              <td style="color:${item.pnl > 0 ? '#22c55e' : item.pnl < 0 ? '#ff3b4a' : '#e5e7eb'}; font-weight:800;">
                ${item.pnl > 0 ? '+' : ''}${item.pnl}€
              </td>
            </tr>
          `
        )
        .join('');

      const html = `
        <html>
          <head>
            <meta charset="utf-8" />
            <style>
              body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 0;
                background: #05070d;
                color: #f8fafc;
              }
              .page {
                padding: 28px;
              }
              .hero {
                background: linear-gradient(135deg, #090d16 0%, #150a05 100%);
                border: 1px solid #3a1b0e;
                border-radius: 18px;
                padding: 24px;
                margin-bottom: 20px;
              }
              .brand {
                font-size: 34px;
                font-weight: 900;
                margin-bottom: 6px;
              }
              .white { color: #f8fafc; }
              .orange { color: #ff6a2a; }
              .subtitle {
                color: #cbd5e1;
                font-size: 14px;
                margin-bottom: 8px;
              }
              .date {
                color: #94a3b8;
                font-size: 12px;
              }
              .big-pnl {
                margin-top: 18px;
                font-size: 38px;
                font-weight: 900;
                color: ${data.pnlTotal > 0 ? '#22c55e' : data.pnlTotal < 0 ? '#ff3b4a' : '#e5e7eb'};
              }
              .section {
                background: #0b0f19;
                border: 1px solid #2a1208;
                border-radius: 16px;
                padding: 18px;
                margin-bottom: 16px;
              }
              .section-title {
                color: #ff6a2a;
                font-size: 20px;
                font-weight: 900;
                margin-bottom: 14px;
                text-transform: uppercase;
              }
              .cards-table {
                width: 100%;
                border-collapse: separate;
                border-spacing: 10px;
              }
              .stat-card {
                background: #080b12;
                border: 1px solid #1f2937;
                border-radius: 14px;
                padding: 14px;
                vertical-align: top;
              }
              .stat-label {
                color: #94a3b8;
                font-size: 12px;
                font-weight: 700;
                margin-bottom: 6px;
              }
              .stat-value {
                color: #f8fafc;
                font-size: 24px;
                font-weight: 900;
              }
              table.grid {
                width: 100%;
                border-collapse: collapse;
              }
              table.grid th, table.grid td {
                border: 1px solid #1f2937;
                padding: 10px;
                font-size: 14px;
              }
              table.grid th {
                background: #111827;
                color: #f8fafc;
                text-align: left;
                font-weight: 800;
              }
              table.grid td {
                background: #080b12;
                color: #f8fafc;
              }
              .footer {
                margin-top: 28px;
                text-align: center;
                color: #6b7280;
                font-size: 12px;
                font-weight: 700;
              }
            </style>
          </head>
          <body>
            <div class="page">
              <div class="hero">
                <div class="brand">
                  <span class="white">PKDM</span>
                  <span class="orange"> Trading</span>
                </div>
                <div class="subtitle">Rapport mensuel • ${monthLabel}</div>
                <div class="date">Généré le ${today}</div>
                <div class="big-pnl">${data.pnlTotal > 0 ? '+' : ''}${data.pnlTotal}€</div>
              </div>

              <div class="section">
                <div class="section-title">Résumé global</div>
                <table class="cards-table">
                  <tr>
                    <td class="stat-card">
                      <div class="stat-label">Capital départ</div>
                      <div class="stat-value">${data.startingCapital}€</div>
                    </td>
                    <td class="stat-card">
                      <div class="stat-label">Capital actuel</div>
                      <div class="stat-value">${data.currentCapital}€</div>
                    </td>
                  </tr>
                  <tr>
                    <td class="stat-card">
                      <div class="stat-label">Winrate</div>
                      <div class="stat-value">${Number(data.winrate || 0).toFixed(1)}%</div>
                    </td>
                    <td class="stat-card">
                      <div class="stat-label">Profit factor</div>
                      <div class="stat-value">${Number(data.profitFactor || 0).toFixed(2)}</div>
                    </td>
                  </tr>
                  <tr>
                    <td class="stat-card">
                      <div class="stat-label">Espérance</div>
                      <div class="stat-value">${Number(data.expectancy || 0).toFixed(2)}€</div>
                    </td>
                    <td class="stat-card">
                      <div class="stat-label">Trades</div>
                      <div class="stat-value">${data.total}</div>
                    </td>
                  </tr>
                </table>
              </div>

              <div class="section">
                <div class="section-title">Analyse par session</div>
                <table class="grid">
                  <tr>
                    <th>Session</th>
                    <th>PnL</th>
                    <th>Trades</th>
                  </tr>
                  <tr>
                    <td>London</td>
                    <td>${data.londonPnl > 0 ? '+' : ''}${data.londonPnl}€</td>
                    <td>${data.londonTradesCount}</td>
                  </tr>
                  <tr>
                    <td>New York</td>
                    <td>${data.newYorkPnl > 0 ? '+' : ''}${data.newYorkPnl}€</td>
                    <td>${data.newYorkTradesCount}</td>
                  </tr>
                  <tr>
                    <td>Tokyo</td>
                    <td>${data.tokyoPnl > 0 ? '+' : ''}${data.tokyoPnl}€</td>
                    <td>${data.tokyoTradesCount}</td>
                  </tr>
                </table>
              </div>

              <div class="section">
                <div class="section-title">Flux du capital</div>
                <table class="cards-table">
                  <tr>
                    <td class="stat-card">
                      <div class="stat-label">Ajouts de capital</div>
                      <div class="stat-value">+${data.totalAdded}€</div>
                    </td>
                    <td class="stat-card">
                      <div class="stat-label">Retraits de capital</div>
                      <div class="stat-value">-${data.totalWithdrawn}€</div>
                    </td>
                  </tr>
                </table>
              </div>

              <div class="section">
                <div class="section-title">Analyse par setup</div>
                <table class="grid">
                  <tr>
                    <th>Setup</th>
                    <th>Trades</th>
                    <th>Winrate</th>
                    <th>PnL</th>
                  </tr>
                  ${setupRows}
                </table>
              </div>

              <div class="section">
                <div class="section-title">10 derniers mouvements du capital</div>
                <table class="grid">
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Montant</th>
                    <th>Capital après</th>
                  </tr>
                  ${historyRows}
                </table>
              </div>

              <div class="footer">PKDM Trading ©</div>
            </div>
          </body>
        </html>
      `;

      const file = await Print.printToFileAsync({ html });
      const canShare = await Sharing.isAvailableAsync();

      if (!canShare) {
        Alert.alert('Erreur', 'Le partage n’est pas disponible sur cet appareil.');
        return;
      }

      await Sharing.shareAsync(file.uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Exporter le rapport PKDM Trading',
      });
    } catch (error) {
      Alert.alert('Erreur', 'Le PDF n’a pas pu être généré.');
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PageHeader title="Analyse complète" />

      <View style={styles.mainCard}>
        <Text style={styles.cardTitle}>Graphique évolution du capital</Text>
        <Text style={styles.graphHint}>
          Vision claire de l’évolution globale du capital.
        </Text>
        <PremiumCapitalGraph
          history={capitalHistory}
          startingCapital={data.startingCapital}
        />
      </View>

      <View style={styles.mainCard}>
        <Text style={styles.cardTitle}>Résumé global</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Capital de départ</Text>
          <Text style={styles.value}>{data.startingCapital}€</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Capital actuel</Text>
          <Text style={styles.value}>{data.currentCapital}€</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>PnL total</Text>
          <Text style={[styles.value, getColorStyle(data.pnlTotal)]}>
            {data.pnlTotal > 0 ? '+' : ''}
            {data.pnlTotal}€
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Winrate</Text>
          <Text style={styles.value}>{Number(data.winrate || 0).toFixed(1)}%</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Profit factor</Text>
          <Text style={styles.value}>{Number(data.profitFactor || 0).toFixed(2)}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Espérance</Text>
          <Text style={[styles.value, getColorStyle(data.expectancy)]}>
            {Number(data.expectancy || 0) > 0 ? '+' : ''}
            {Number(data.expectancy || 0).toFixed(2)}€
          </Text>
        </View>
      </View>

      <View style={styles.mainCard}>
        <Text style={styles.cardTitle}>Objectif mensuel</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Objectif</Text>
          <Text style={styles.value}>{Number(data.monthlyTarget || 0)}€</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Réalisé</Text>
          <Text style={[styles.value, getColorStyle(data.pnlTotal)]}>
            {data.pnlTotal > 0 ? '+' : ''}
            {data.pnlTotal}€
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${monthlyProgress}%` },
            ]}
          />
        </View>

        <Text style={styles.progressText}>
          Progression : {monthlyProgress.toFixed(0)}%
        </Text>
      </View>

      <View style={styles.mainCard}>
        <Text style={styles.cardTitle}>Analyse par session</Text>

        <View style={styles.sessionCard}>
          <View style={styles.sessionHeader}>
            <Text style={styles.sessionTitle}>London</Text>
            <Text style={[styles.sessionValue, getColorStyle(data.londonPnl)]}>
              {data.londonPnl > 0 ? '+' : ''}
              {data.londonPnl}€
            </Text>
          </View>
          <Text style={styles.sessionTrades}>Trades : {data.londonTradesCount}</Text>
        </View>

        <View style={styles.sessionCard}>
          <View style={styles.sessionHeader}>
            <Text style={styles.sessionTitle}>New York</Text>
            <Text style={[styles.sessionValue, getColorStyle(data.newYorkPnl)]}>
              {data.newYorkPnl > 0 ? '+' : ''}
              {data.newYorkPnl}€
            </Text>
          </View>
          <Text style={styles.sessionTrades}>Trades : {data.newYorkTradesCount}</Text>
        </View>

        <View style={styles.sessionCard}>
          <View style={styles.sessionHeader}>
            <Text style={styles.sessionTitle}>Tokyo</Text>
            <Text style={[styles.sessionValue, getColorStyle(data.tokyoPnl)]}>
              {data.tokyoPnl > 0 ? '+' : ''}
              {data.tokyoPnl}€
            </Text>
          </View>
          <Text style={styles.sessionTrades}>Trades : {data.tokyoTradesCount}</Text>
        </View>
      </View>

      <View style={styles.mainCard}>
        <Text style={styles.cardTitle}>Analyse par setup</Text>

        {setupStats.map((item) => (
          <View key={item.name} style={styles.setupCard}>
            <View style={styles.sessionHeader}>
              <Text style={styles.sessionTitle}>{item.name}</Text>
              <Text style={[styles.sessionValue, getColorStyle(item.pnl)]}>
                {item.pnl > 0 ? '+' : ''}
                {item.pnl}€
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Trades</Text>
              <Text style={styles.value}>{item.total}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Winrate</Text>
              <Text style={styles.value}>{item.winrate.toFixed(1)}%</Text>
            </View>
          </View>
        ))}
      </View>

      <Pressable style={styles.exportButton} onPress={exportPDF}>
        <Text style={styles.exportButtonText}>Exporter le PDF mensuel</Text>
      </Pressable>

      <Text style={styles.footer}>PKDM Trading cree par david vdr 2026 ©</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05070D',
  },
  content: {
    padding: 20,
    paddingTop: 36,
    paddingBottom: 50,
  },

  mainCard: {
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 24,
    padding: 20,
    marginBottom: 18,
  },

  cardTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 12,
  },

  graphHint: {
    color: '#9CA3AF',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },

  graphOuter: {
    backgroundColor: '#080B12',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 18,
    padding: 12,
    paddingBottom: 34,
    overflow: 'hidden',
  },

  graphInner: {
    position: 'relative',
    height: 220,
  },

  gridLine: {
    position: 'absolute',
    left: 38,
    right: 0,
    height: 1,
    backgroundColor: '#1F2937',
  },

  gridLabel: {
    position: 'absolute',
    left: 0,
    width: 34,
    color: '#6B7280',
    fontSize: 10,
    textAlign: 'right',
  },

  graphSegment: {
    position: 'absolute',
    height: 4,
    backgroundColor: '#FF6A2A',
    borderRadius: 999,
  },

  graphPoint: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#FF6A2A',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },

  xLabel: {
    position: 'absolute',
    width: 42,
    color: '#6B7280',
    fontSize: 10,
    textAlign: 'center',
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 12,
  },

  label: {
    color: '#9CA3AF',
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },

  value: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'right',
  },

  green: {
    color: '#22C55E',
  },

  red: {
    color: '#FF3B4A',
  },

  neutral: {
    color: '#D1D5DB',
  },

  progressTrack: {
    height: 12,
    backgroundColor: '#111827',
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 8,
    marginBottom: 12,
  },

  progressFill: {
    height: '100%',
    backgroundColor: '#FF6A2A',
    borderRadius: 999,
  },

  progressText: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '700',
  },

  sessionCard: {
    backgroundColor: '#080B12',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },

  setupCard: {
    backgroundColor: '#080B12',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },

  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 10,
  },

  sessionTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '800',
    flex: 1,
  },

  sessionValue: {
    fontSize: 18,
    fontWeight: '900',
  },

  sessionTrades: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '600',
  },

  exportButton: {
    backgroundColor: '#FF6A2A',
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 10,
  },

  exportButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },

  footer: {
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 12,
    fontSize: 13,
    fontWeight: '700',
  },
});