import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  ImageBackground,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { getDashboardData } from '../../database/db';
import MenuDrawer from '../../components/MenuDrawer';

type DashboardData = {
  total: number;
  wins: number;
  losses: number;
  winrate: number;
  pnlTotal: number;
  pnlToday: number;
  best: number;
  worst: number;
  startingCapital: number;
  currentCapital: number;
  dailyTarget: number;
  monthlyTarget: number;
  rrMinimum: number;
  dailyDrawdownMax: number;
  remainingBeforeDailyCut: number;
  progressPercent: number;
  stopTrading: boolean;
  totalAdded: number;
  totalWithdrawn: number;
  netCapitalFlow: number;
};

export default function HomeScreen() {
  const [dashboard, setDashboard] = useState<DashboardData>({
    total: 0,
    wins: 0,
    losses: 0,
    winrate: 0,
    pnlTotal: 0,
    pnlToday: 0,
    best: 0,
    worst: 0,
    startingCapital: 50,
    currentCapital: 50,
    dailyTarget: 20,
    monthlyTarget: 0,
    rrMinimum: 2,
    dailyDrawdownMax: 10,
    remainingBeforeDailyCut: 10,
    progressPercent: 0,
    stopTrading: false,
    totalAdded: 0,
    totalWithdrawn: 0,
    netCapitalFlow: 0,
  });

  useFocusEffect(
    useCallback(() => {
      const data = getDashboardData() as DashboardData;
      setDashboard(data);
    }, [])
  );

  const todayPositive = dashboard.pnlToday > 0;
  const todayNegative = dashboard.pnlToday < 0;

  const ddUsed = dashboard.pnlToday < 0 ? Math.abs(dashboard.pnlToday) : 0;
  const ddPercent =
    dashboard.dailyDrawdownMax > 0
      ? Math.min(100, (ddUsed / dashboard.dailyDrawdownMax) * 100)
      : 0;

  const ddDanger = ddPercent >= 75;
  const ddStop = ddPercent >= 100;

  function getDayTitle() {
    if (dashboard.stopTrading) return 'STOP TRADING';
    if (todayPositive) return 'JOUR GAGNANT';
    if (todayNegative) return 'JOUR PERDANT';
    return 'JOUR NEUTRE';
  }

  function getDayText() {
    if (dashboard.stopTrading) {
      return 'Objectif journalier atteint. Coupe proprement et protège le capital.';
    }
    if (todayPositive) {
      return 'Tu es positif aujourd’hui. Ne rends pas l’argent au marché.';
    }
    if (todayNegative) {
      return 'Tu es rouge aujourd’hui. Pas de vengeance. Respect strict du drawdown.';
    }
    return 'Aucun vrai résultat aujourd’hui. Attends un plan puissant.';
  }

  function getDayCardStyle() {
    if (dashboard.stopTrading) return styles.stateCardStop;
    if (todayPositive) return styles.stateCardGreen;
    if (todayNegative) return styles.stateCardRed;
    return styles.stateCardNeutral;
  }

  function getDayBadgeStyle() {
    if (dashboard.stopTrading) return styles.stateBadgeStop;
    if (todayPositive) return styles.stateBadgeGreen;
    if (todayNegative) return styles.stateBadgeRed;
    return styles.stateBadgeNeutral;
  }

  function getDisciplineMessage() {
    if (ddStop) return '🛑 Limite atteinte : stop trading obligatoire.';
    if (ddDanger) return '⚠️ Zone dangereuse : un seul mauvais trade peut suffire.';
    return '✅ Cadre respecté : reste patient et sélectif.';
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.logoWhite}>PKDM</Text>
          <Text style={styles.logoOrange}>Journal</Text>
        </View>
        <MenuDrawer />
      </View>

      <ImageBackground
        source={require('../../assets/images/pkdm-bg.jpeg')}
        style={styles.heroCard}
        imageStyle={styles.heroBackgroundImage}
      >
        <View style={styles.heroOverlay}>
          <Text style={styles.heroEyebrow}>TRADING DASHBOARD</Text>
          <Text style={styles.heroTitle}>Vision rapide du jour</Text>
          <Text style={styles.heroText}>
            Capital, objectif, discipline et accès rapide.
          </Text>

          <View style={styles.heroStatsRow}>
            <View style={styles.heroMiniStat}>
              <Text style={styles.heroMiniLabel}>Capital actuel</Text>
              <Text style={styles.heroMiniValue}>{dashboard.currentCapital}€</Text>
            </View>

            <View style={styles.heroMiniStat}>
              <Text style={styles.heroMiniLabel}>PnL total</Text>
              <Text
                style={[
                  styles.heroMiniValue,
                  dashboard.pnlTotal > 0 && styles.green,
                  dashboard.pnlTotal < 0 && styles.red,
                ]}
              >
                {dashboard.pnlTotal > 0 ? '+' : ''}
                {dashboard.pnlTotal}€
              </Text>
            </View>
          </View>
        </View>
      </ImageBackground>

      <View style={[styles.stateCard, getDayCardStyle()]}>
        <View style={styles.stateHeader}>
          <Text style={styles.stateTitle}>État du jour</Text>
          <View style={[styles.stateBadge, getDayBadgeStyle()]}>
            <Text style={styles.stateBadgeText}>{getDayTitle()}</Text>
          </View>
        </View>

        <Text style={styles.stateText}>{getDayText()}</Text>

        <View style={styles.stateMetrics}>
          <View style={styles.stateMetricBox}>
            <Text style={styles.stateMetricLabel}>Résultat jour</Text>
            <Text
              style={[
                styles.stateMetricValue,
                todayPositive && styles.green,
                todayNegative && styles.red,
              ]}
            >
              {dashboard.pnlToday > 0 ? '+' : ''}
              {dashboard.pnlToday}€
            </Text>
          </View>

          <View style={styles.stateMetricBox}>
            <Text style={styles.stateMetricLabel}>Objectif</Text>
            <Text style={styles.stateMetricValue}>{dashboard.dailyTarget}€</Text>
          </View>

          <View style={styles.stateMetricBox}>
            <Text style={styles.stateMetricLabel}>Progression</Text>
            <Text style={styles.stateMetricValue}>
              {dashboard.progressPercent.toFixed(0)}%
            </Text>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              dashboard.stopTrading && styles.progressFillStop,
              { width: `${dashboard.progressPercent}%` },
            ]}
          />
        </View>
      </View>

      <View
        style={[
          styles.disciplineCard,
          ddStop && styles.disciplineStop,
          ddDanger && !ddStop && styles.disciplineDanger,
        ]}
      >
        <Text style={styles.disciplineTitle}>Discipline stricte</Text>
        <Text style={styles.disciplineMessage}>{getDisciplineMessage()}</Text>

        <View style={styles.disciplineGrid}>
          <View style={styles.disciplineBox}>
            <Text style={styles.disciplineLabel}>RR minimum</Text>
            <Text style={styles.disciplineValue}>1:{dashboard.rrMinimum}</Text>
          </View>

          <View style={styles.disciplineBox}>
            <Text style={styles.disciplineLabel}>DD max jour</Text>
            <Text style={[styles.disciplineValue, styles.red]}>
              -{dashboard.dailyDrawdownMax}€
            </Text>
          </View>

          <View style={styles.disciplineBox}>
            <Text style={styles.disciplineLabel}>DD utilisé</Text>
            <Text style={[styles.disciplineValue, ddUsed > 0 && styles.red]}>
              {ddUsed}€
            </Text>
          </View>

          <View style={styles.disciplineBox}>
            <Text style={styles.disciplineLabel}>Reste avant stop</Text>
            <Text
              style={[
                styles.disciplineValue,
                ddDanger ? styles.red : styles.green,
              ]}
            >
              {dashboard.remainingBeforeDailyCut}€
            </Text>
          </View>
        </View>

        <View style={styles.ddTrack}>
          <View
            style={[
              styles.ddFill,
              ddDanger && styles.ddFillDanger,
              ddStop && styles.ddFillStop,
              { width: `${ddPercent}%` },
            ]}
          />
        </View>

        <Text style={styles.ddText}>Utilisation du drawdown : {ddPercent.toFixed(0)}%</Text>
      </View>

      <View style={styles.quickGrid}>
        <View style={styles.quickCardLarge}>
          <Text style={styles.quickLabel}>Winrate</Text>
          <Text style={styles.quickValue}>{dashboard.winrate.toFixed(1)}%</Text>
          <Text style={styles.quickSubText}>
            {dashboard.wins} gagnés • {dashboard.losses} perdus
          </Text>
        </View>

        <View style={styles.quickCardLarge}>
          <Text style={styles.quickLabel}>Trades</Text>
          <Text style={styles.quickValue}>{dashboard.total}</Text>
          <Text style={styles.quickSubText}>activité totale enregistrée</Text>
        </View>

        <View style={styles.quickCard}>
          <Text style={styles.quickLabel}>Meilleur trade</Text>
          <Text style={[styles.quickValueSmall, styles.green]}>
            +{dashboard.best}€
          </Text>
        </View>

        <View style={styles.quickCard}>
          <Text style={styles.quickLabel}>Pire trade</Text>
          <Text
            style={[
              styles.quickValueSmall,
              dashboard.worst < 0 ? styles.red : styles.neutral,
            ]}
          >
            {dashboard.worst}€
          </Text>
        </View>

        <View style={styles.quickCard}>
          <Text style={styles.quickLabel}>Ajouts capital</Text>
          <Text style={[styles.quickValueSmall, styles.green]}>
            +{dashboard.totalAdded}€
          </Text>
        </View>

        <View style={styles.quickCard}>
          <Text style={styles.quickLabel}>Retraits capital</Text>
          <Text style={[styles.quickValueSmall, styles.red]}>
            -{dashboard.totalWithdrawn}€
          </Text>
        </View>
      </View>

      <View style={styles.actionsCard}>
        <Text style={styles.actionsTitle}>Accès rapide</Text>

        <Pressable
          style={styles.primaryAction}
          onPress={() => router.push('/new-trade')}
        >
          <Text style={styles.primaryActionText}>Nouveau Trade</Text>
        </Pressable>

        <View style={styles.secondaryActionsRow}>
          <Pressable
            style={styles.secondaryAction}
            onPress={() => router.push('/all-trades')}
          >
            <Text style={styles.secondaryActionText}>Historique</Text>
          </Pressable>

          <Pressable
            style={styles.secondaryAction}
            onPress={() => router.push('/analysis')}
          >
            <Text style={styles.secondaryActionText}>Analyse</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.footer}>PKDM Trading ©</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#05070D' },
  content: { padding: 20, paddingTop: 36, paddingBottom: 50 },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 22,
  },
  logoWhite: { color: '#F8FAFC', fontSize: 24, fontWeight: '800' },
  logoOrange: {
    color: '#FF6A2A',
    fontSize: 24,
    fontWeight: '800',
    marginTop: -2,
  },

  heroCard: {
    minHeight: 270,
    borderRadius: 28,
    overflow: 'hidden',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#2A1208',
  },
  heroBackgroundImage: { borderRadius: 28 },
  heroOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 7, 13, 0.72)',
    padding: 24,
    justifyContent: 'flex-end',
  },
  heroEyebrow: {
    color: '#FF9A66',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  heroTitle: {
    color: '#F8FAFC',
    fontSize: 34,
    fontWeight: '900',
    lineHeight: 40,
    marginBottom: 10,
  },
  heroText: {
    color: '#E5E7EB',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
  },
  heroStatsRow: { flexDirection: 'row', gap: 12 },
  heroMiniStat: {
    flex: 1,
    backgroundColor: 'rgba(8, 11, 18, 0.82)',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 18,
    padding: 14,
  },
  heroMiniLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  heroMiniValue: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '900',
  },

  stateCard: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 18,
    borderWidth: 1,
  },
  stateCardGreen: { backgroundColor: '#0B1E15', borderColor: '#14532D' },
  stateCardRed: { backgroundColor: '#21090E', borderColor: '#7F1D1D' },
  stateCardNeutral: { backgroundColor: '#111827', borderColor: '#374151' },
  stateCardStop: { backgroundColor: '#2A1208', borderColor: '#FF6A2A' },

  stateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 10,
  },
  stateTitle: { color: '#F8FAFC', fontSize: 22, fontWeight: '900', flex: 1 },
  stateBadge: { borderRadius: 999, paddingVertical: 8, paddingHorizontal: 12 },
  stateBadgeGreen: { backgroundColor: '#14532D' },
  stateBadgeRed: { backgroundColor: '#7F1D1D' },
  stateBadgeNeutral: { backgroundColor: '#374151' },
  stateBadgeStop: { backgroundColor: '#FF6A2A' },
  stateBadgeText: { color: '#F8FAFC', fontSize: 12, fontWeight: '900' },
  stateText: {
    color: '#E5E7EB',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 16,
  },
  stateMetrics: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  stateMetricBox: {
    flex: 1,
    backgroundColor: 'rgba(8,11,18,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    padding: 12,
  },
  stateMetricLabel: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  stateMetricValue: { color: '#F8FAFC', fontSize: 18, fontWeight: '900' },
  progressTrack: {
    height: 12,
    backgroundColor: 'rgba(17,24,39,0.85)',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#22C55E' },
  progressFillStop: { backgroundColor: '#FF6A2A' },

  disciplineCard: {
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 24,
    padding: 20,
    marginBottom: 18,
  },
  disciplineDanger: { borderColor: '#FF6A2A', backgroundColor: '#211006' },
  disciplineStop: { borderColor: '#7F1D1D', backgroundColor: '#21090E' },
  disciplineTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 8,
  },
  disciplineMessage: {
    color: '#D1D5DB',
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 14,
    fontWeight: '700',
  },
  disciplineGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  disciplineBox: {
    width: '48%',
    backgroundColor: '#080B12',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  disciplineLabel: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  disciplineValue: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '900',
  },
  ddTrack: {
    height: 12,
    backgroundColor: '#111827',
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 2,
    marginBottom: 10,
  },
  ddFill: { height: '100%', backgroundColor: '#22C55E' },
  ddFillDanger: { backgroundColor: '#FF6A2A' },
  ddFillStop: { backgroundColor: '#FF3B4A' },
  ddText: { color: '#9CA3AF', fontSize: 13, fontWeight: '700' },

  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  quickCardLarge: {
    width: '48%',
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
  },
  quickCard: {
    width: '48%',
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
  },
  quickLabel: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  quickValue: { color: '#F8FAFC', fontSize: 28, fontWeight: '900' },
  quickValueSmall: { color: '#F8FAFC', fontSize: 22, fontWeight: '900' },
  quickSubText: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 6,
  },

  actionsCard: {
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 24,
    padding: 18,
    marginTop: 4,
  },
  actionsTitle: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 14,
  },
  primaryAction: {
    backgroundColor: '#FF6A2A',
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryActionText: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' },
  secondaryActionsRow: { flexDirection: 'row', gap: 10 },
  secondaryAction: {
    flex: 1,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryActionText: { color: '#F8FAFC', fontSize: 15, fontWeight: '800' },

  green: { color: '#22C55E' },
  red: { color: '#FF3B4A' },
  neutral: { color: '#D1D5DB' },
  footer: {
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 16,
    fontSize: 13,
    fontWeight: '700',
  },
});