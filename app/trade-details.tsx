import { useLocalSearchParams, router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  Pressable,
  Image,
} from 'react-native';
import { getTradeById } from '../database/db';
import PageHeader from '../components/PageHeader';

type Trade = {
  id: number;
  date: string;
  asset: string;
  side: string;
  lotSize: string;
  leverage: string;
  entryPrice: string;
  stopLoss: string;
  takeProfit: string;
  resultEuro: string;
  session: string;
  setup: string;
  status: string;
  note: string;
  entryImage?: string;
  exitImage?: string;
};

export default function TradeDetails() {
  const { id } = useLocalSearchParams();
  const [trade, setTrade] = useState<Trade | null>(null);

  useEffect(() => {
    if (id) {
      const data = getTradeById(Number(id)) as Trade;
      setTrade(data);
    }
  }, [id]);

  if (!trade) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Chargement...</Text>
      </View>
    );
  }

  const result = Number(trade.resultEuro || 0);

  function getColor() {
    if (result > 0) return styles.green;
    if (result < 0) return styles.red;
    return styles.neutral;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PageHeader title="Détail du trade" />

      <View style={styles.card}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.asset}>{trade.asset}</Text>
            <Text style={styles.date}>{trade.date}</Text>
          </View>

          <Text style={[styles.result, getColor()]}>
            {result > 0 ? '+' : ''}
            {result}€
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Direction</Text>
          <Text style={styles.value}>
            {trade.side === 'sell' ? 'Vente' : 'Achat'}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Lot</Text>
          <Text style={styles.value}>{trade.lotSize}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Levier</Text>
          <Text style={styles.value}>{trade.leverage}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Entrée</Text>
          <Text style={styles.value}>{trade.entryPrice}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Stop Loss</Text>
          <Text style={styles.value}>{trade.stopLoss}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Take Profit</Text>
          <Text style={styles.value}>{trade.takeProfit}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Session</Text>
          <Text style={styles.value}>{trade.session}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Setup</Text>
          <Text style={styles.value}>{trade.setup}</Text>
        </View>
      </View>

      {trade.note ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Note</Text>
          <Text style={styles.note}>{trade.note}</Text>
        </View>
      ) : null}

      {(trade.entryImage || trade.exitImage) && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Images</Text>

          <View style={styles.imageRow}>
            {trade.entryImage ? (
              <Image source={{ uri: trade.entryImage }} style={styles.image} />
            ) : null}

            {trade.exitImage ? (
              <Image source={{ uri: trade.exitImage }} style={styles.image} />
            ) : null}
          </View>
        </View>
      )}

      <Pressable
        style={styles.editButton}
        onPress={() => router.push(`/edit-trade?id=${trade.id}`)}
      >
        <Text style={styles.editText}>Modifier le trade</Text>
      </Pressable>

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

  loading: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 100,
  },

  card: {
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },

  asset: {
    color: '#F8FAFC',
    fontSize: 26,
    fontWeight: '900',
  },

  date: {
    color: '#9CA3AF',
    fontSize: 14,
  },

  result: {
    fontSize: 22,
    fontWeight: '900',
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  label: {
    color: '#9CA3AF',
    fontWeight: '700',
  },

  value: {
    color: '#F8FAFC',
    fontWeight: '800',
  },

  cardTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 12,
  },

  note: {
    color: '#D1D5DB',
    lineHeight: 22,
  },

  imageRow: {
    flexDirection: 'row',
    gap: 12,
  },

  image: {
    width: 150,
    height: 150,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#2A1208',
  },

  editButton: {
    backgroundColor: '#FF6A2A',
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 4,
  },

  editText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 16,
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