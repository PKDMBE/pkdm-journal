import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { getTrades, getCapitalEvents, getSettings } from '../database/db';
import PageHeader from '../components/PageHeader';

type HistoryItem = {
  date: string;
  type: string;
  amount: number;
  capital: number;
};

export default function CapitalHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [startingCapital, setStartingCapital] = useState(0);
  const [currentCapital, setCurrentCapital] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  function parseDate(dateString: string) {
    if (!dateString) return 0;

    const clean = dateString.replace(',', '');
    const [datePart, timePart] = clean.split(' ');

    const [day, month, year] = datePart.split('/').map(Number);
    const [hour = 0, minute = 0] = (timePart || '00:00')
      .split(':')
      .map(Number);

    return new Date(year, month - 1, day, hour, minute).getTime();
  }

  function loadHistory() {
    const trades = getTrades() || [];
    const events = getCapitalEvents() || [];
    const settings = getSettings();

    const start = Number(settings?.startingCapital || 0);
    setStartingCapital(start);

    const combined: any[] = [];

    trades.forEach((t) => {
      const value = Number(t.resultEuro || 0);

      combined.push({
        date: t.date,
        type: value >= 0 ? 'GAIN TRADE' : 'PERTE TRADE',
        amount: value,
        sort: parseDate(t.date),
      });
    });

    events.forEach((e) => {
      const raw = Number(e.amount || 0);
      const value = e.type === 'ADD' ? raw : -raw;

      combined.push({
        date: e.date,
        type: e.type === 'ADD' ? 'AJOUT CAPITAL' : 'RETRAIT',
        amount: value,
        sort: parseDate(e.date),
      });
    });

    combined.sort((a, b) => a.sort - b.sort);

    let running = start;

    const finalHistory = combined.map((item) => {
      running += item.amount;

      return {
        date: item.date,
        type: item.type,
        amount: item.amount,
        capital: running,
      };
    });

    setCurrentCapital(running);
    setHistory(finalHistory.reverse());
  }

  function getColor(amount: number) {
    if (amount > 0) return styles.green;
    if (amount < 0) return styles.red;
    return styles.neutral;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PageHeader title="Historique du capital" />

      <View style={styles.summaryCard}>
        <View style={styles.row}>
          <Text style={styles.label}>Capital de départ</Text>
          <Text style={styles.value}>{startingCapital}€</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Capital actuel</Text>
          <Text style={styles.value}>{currentCapital}€</Text>
        </View>
      </View>

      {history.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>Aucun mouvement.</Text>
        </View>
      ) : (
        history.map((item, index) => (
          <View key={index} style={styles.card}>
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.type}>{item.type}</Text>
                <Text style={styles.date}>{item.date}</Text>
              </View>

              <Text style={[styles.amount, getColor(item.amount)]}>
                {item.amount > 0 ? '+' : ''}
                {item.amount}€
              </Text>
            </View>

            <Text style={styles.capital}>
              Capital après : {item.capital}€
            </Text>
          </View>
        ))
      )}

      <Text style={styles.footer}>PKDM Trading ©</Text>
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

  summaryCard: {
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  label: {
    color: '#9CA3AF',
    fontWeight: '700',
  },

  value: {
    color: '#F8FAFC',
    fontWeight: '900',
  },

  card: {
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 24,
    padding: 18,
    marginBottom: 14,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  type: {
    color: '#F8FAFC',
    fontWeight: '900',
    fontSize: 16,
    marginBottom: 4,
  },

  date: {
    color: '#6B7280',
    fontSize: 13,
  },

  amount: {
    fontSize: 18,
    fontWeight: '900',
  },

  capital: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '600',
  },

  emptyCard: {
    backgroundColor: '#0B0F19',
    borderRadius: 24,
    padding: 20,
  },

  emptyText: {
    color: '#6B7280',
    fontWeight: '700',
  },

  green: {
    color: '#22C55E',
  },

  red: {
    color: '#FF4D5A',
  },

  neutral: {
    color: '#D1D5DB',
  },

  footer: {
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 10,
    fontSize: 13,
    fontWeight: '700',
  },
});