import { useFocusEffect, router } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Alert,
  Image,
} from 'react-native';
import { getTrades, deleteTrade } from '../database/db';
import PageHeader from '../components/PageHeader';

type Trade = {
  id: number;
  date: string;
  asset: string;
  side: string;
  session: string;
  setup: string;
  resultEuro: string;
  status: string;
  entryImage?: string;
  exitImage?: string;
};

export default function AllTradesScreen() {
  const [trades, setTrades] = useState<Trade[]>([]);

  function loadTrades() {
    const data = getTrades() as Trade[];
    setTrades([...data].reverse());
  }

  useFocusEffect(
    useCallback(() => {
      loadTrades();
    }, [])
  );

  function handleDelete(id: number) {
    Alert.alert(
      'Supprimer le trade',
      'Tu veux vraiment supprimer ce trade ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            deleteTrade(id);
            loadTrades();
          },
        },
      ]
    );
  }

  function getStatusStyle(result: number) {
    if (result > 0) return styles.statusWin;
    if (result < 0) return styles.statusLoss;
    return styles.statusFlat;
  }

  function getResultStyle(result: number) {
    if (result > 0) return styles.resultWin;
    if (result < 0) return styles.resultLoss;
    return styles.resultFlat;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PageHeader title="Historique des trades" />

      {trades.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Aucun trade enregistré</Text>
          <Text style={styles.emptyText}>
            Ajoute ton premier trade pour commencer ton journal.
          </Text>

          <Pressable
            style={styles.addButton}
            onPress={() => router.push('/new-trade')}
          >
            <Text style={styles.addButtonText}>Ajouter un trade</Text>
          </Pressable>
        </View>
      ) : (
        trades.map((trade) => {
          const resultNumber = Number(trade.resultEuro || 0);

          return (
            <View key={trade.id} style={styles.card}>
              <View style={styles.cardTopRow}>
                <View style={styles.leftCol}>
                  <Text style={styles.asset}>{trade.asset || 'XAUUSD'}</Text>
                  <Text
                    style={[
                      styles.direction,
                      trade.side === 'sell' ? styles.sell : styles.buy,
                    ]}
                  >
                    {trade.side === 'sell' ? 'Vente' : 'Achat'}
                  </Text>
                </View>

                <View style={[styles.statusBadge, getStatusStyle(resultNumber)]}>
                  <Text style={styles.statusText}>
                    {resultNumber > 0 ? 'GAGNÉ' : resultNumber < 0 ? 'PERDU' : 'BE'}
                  </Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaBox}>
                  <Text style={styles.metaLabel}>Date</Text>
                  <Text style={styles.metaValue}>{trade.date || '-'}</Text>
                </View>

                <View style={styles.metaBox}>
                  <Text style={styles.metaLabel}>Session</Text>
                  <Text style={styles.metaValue}>{trade.session || '-'}</Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaBox}>
                  <Text style={styles.metaLabel}>Setup</Text>
                  <Text style={styles.metaValue}>{trade.setup || '-'}</Text>
                </View>

                <View style={styles.metaBox}>
                  <Text style={styles.metaLabel}>Résultat</Text>
                  <Text style={[styles.resultText, getResultStyle(resultNumber)]}>
                    {resultNumber > 0 ? '+' : ''}
                    {resultNumber}€
                  </Text>
                </View>
              </View>

              {(trade.entryImage || trade.exitImage) && (
                <View style={styles.imagesSection}>
                  {trade.entryImage ? (
                    <View style={styles.imageBox}>
                      <Text style={styles.imageLabel}>Entrée</Text>
                      <Image source={{ uri: trade.entryImage }} style={styles.thumb} />
                    </View>
                  ) : null}

                  {trade.exitImage ? (
                    <View style={styles.imageBox}>
                      <Text style={styles.imageLabel}>Sortie</Text>
                      <Image source={{ uri: trade.exitImage }} style={styles.thumb} />
                    </View>
                  ) : null}
                </View>
              )}

              <View style={styles.actionsRow}>
                <Pressable
                  style={styles.viewButton}
                  onPress={() => router.push(`/trade-details?id=${trade.id}`)}
                >
                  <Text style={styles.viewButtonText}>Voir</Text>
                </Pressable>

                <Pressable
                  style={styles.deleteButton}
                  onPress={() => handleDelete(trade.id)}
                >
                  <Text style={styles.deleteButtonText}>Supprimer</Text>
                </Pressable>
              </View>
            </View>
          );
        })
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

  emptyCard: {
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 24,
    padding: 24,
  },
  emptyTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 10,
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 22,
  },
  addButton: {
    backgroundColor: '#FF6A2A',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '900',
  },

  card: {
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
  },

  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },

  leftCol: {
    flex: 1,
  },

  asset: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 4,
  },

  direction: {
    fontSize: 15,
    fontWeight: '800',
  },

  buy: {
    color: '#E5E7EB',
  },

  sell: {
    color: '#FF4D5A',
  },

  statusBadge: {
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },

  statusWin: {
    backgroundColor: '#0B1E15',
    borderWidth: 1,
    borderColor: '#14532D',
  },

  statusLoss: {
    backgroundColor: '#21090E',
    borderWidth: 1,
    borderColor: '#7F1D1D',
  },

  statusFlat: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
  },

  statusText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '900',
  },

  metaRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },

  metaBox: {
    flex: 1,
    backgroundColor: '#080B12',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 18,
    padding: 14,
  },

  metaLabel: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },

  metaValue: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
  },

  resultText: {
    fontSize: 18,
    fontWeight: '900',
  },

  resultWin: {
    color: '#22C55E',
  },

  resultLoss: {
    color: '#FF4D5A',
  },

  resultFlat: {
    color: '#E5E7EB',
  },

  imagesSection: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
    marginBottom: 16,
  },

  imageBox: {
    alignItems: 'center',
  },

  imageLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },

  thumb: {
    width: 80,
    height: 80,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2A1208',
  },

  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 2,
  },

  viewButton: {
    flex: 1,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
  },

  viewButtonText: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '900',
  },

  deleteButton: {
    flex: 1,
    backgroundColor: '#3A0D12',
    borderWidth: 1,
    borderColor: '#7F1D1D',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
  },

  deleteButtonText: {
    color: '#FF6B75',
    fontSize: 15,
    fontWeight: '900',
  },

  footer: {
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 10,
    fontSize: 13,
    fontWeight: '700',
  },
});