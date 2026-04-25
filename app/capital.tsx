import { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
  ScrollView,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  addCapitalEvent,
  getCapitalEvents,
} from '../database/db';
import PageHeader from '../components/PageHeader';

type CapitalEventItem = {
  id: number;
  date?: string;
  type?: string;
  amount?: string;
  note?: string;
};

export default function CapitalScreen() {
  const [date, setDate] = useState(getNowFormatted());
  const [type, setType] = useState<'ADD' | 'WITHDRAW'>('ADD');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [events, setEvents] = useState<CapitalEventItem[]>([]);

  function getNowFormatted() {
    const now = new Date();

    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = String(now.getFullYear());

    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');

    return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
  }

  function loadEvents() {
    const data = (getCapitalEvents() || []) as CapitalEventItem[];
    setEvents(data);
  }

  useFocusEffect(
    useCallback(() => {
      loadEvents();
    }, [])
  );

  function handleSave() {
    if (!amount.trim()) {
      Alert.alert('Erreur', 'Entre un montant.');
      return;
    }

    const numericAmount = Number(amount);

    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      Alert.alert('Erreur', 'Le montant doit être supérieur à 0.');
      return;
    }

    addCapitalEvent(date, type, String(numericAmount), note.trim());

    setAmount('');
    setNote('');
    setDate(getNowFormatted());

    loadEvents();

    Alert.alert('OK', 'Mouvement enregistré.');
  }

  function getAmountColor(itemType?: string) {
    return itemType === 'ADD' ? styles.green : styles.red;
  }

  function getTypeLabel(itemType?: string) {
    return itemType === 'ADD' ? 'Ajout de capital' : 'Retrait de capital';
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PageHeader title="Capital" />

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Nouveau mouvement</Text>

        <Text style={styles.label}>Date & heure</Text>
        <TextInput
          style={styles.input}
          value={date}
          onChangeText={setDate}
          placeholder="21/04/2026 08:22"
          placeholderTextColor="#6B7280"
        />

        <Text style={styles.label}>Type de mouvement</Text>
        <View style={styles.toggleRow}>
          <Pressable
            style={[styles.toggleButton, type === 'ADD' && styles.toggleButtonActive]}
            onPress={() => setType('ADD')}
          >
            <Text
              style={[
                styles.toggleButtonText,
                type === 'ADD' && styles.toggleButtonTextActive,
              ]}
            >
              Ajout
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.toggleButton,
              type === 'WITHDRAW' && styles.toggleButtonActive,
            ]}
            onPress={() => setType('WITHDRAW')}
          >
            <Text
              style={[
                styles.toggleButtonText,
                type === 'WITHDRAW' && styles.toggleButtonTextActive,
              ]}
            >
              Retrait
            </Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Montant</Text>
        <TextInput
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          placeholder="Ex: 100"
          placeholderTextColor="#6B7280"
        />

        <Text style={styles.label}>Note</Text>
        <TextInput
          style={[styles.input, styles.noteInput]}
          value={note}
          onChangeText={setNote}
          multiline
          placeholder="Ex: retrait perso / ajout capital / virement"
          placeholderTextColor="#6B7280"
        />

        <Pressable style={styles.primaryButton} onPress={handleSave}>
          <Text style={styles.primaryButtonText}>Enregistrer le mouvement</Text>
        </Pressable>
      </View>

      <Text style={styles.pageSectionTitle}>Historique des mouvements</Text>

      {events.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>Aucun mouvement enregistré.</Text>
        </View>
      ) : (
        events.map((item) => {
          const numericAmount = Number(item.amount || 0);

          return (
            <View key={item.id} style={styles.historyCard}>
              <View style={styles.historyTopRow}>
                <View style={styles.historyLeft}>
                  <Text style={styles.historyType}>{getTypeLabel(item.type)}</Text>
                  <Text style={styles.historyDate}>{item.date || '-'}</Text>
                </View>

                <Text style={[styles.historyAmount, getAmountColor(item.type)]}>
                  {item.type === 'ADD' ? '+' : '-'}
                  {numericAmount}€
                </Text>
              </View>

              <Text style={styles.historyNote}>
                {item.note && item.note.trim().length > 0 ? item.note : 'Aucune note'}
              </Text>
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

  card: {
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 24,
    padding: 20,
    marginBottom: 22,
  },

  sectionTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 18,
  },

  label: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 8,
    marginTop: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  input: {
    backgroundColor: '#080B12',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 16,
    color: '#F8FAFC',
    fontSize: 16,
  },

  noteInput: {
    minHeight: 120,
    textAlignVertical: 'top',
    paddingTop: 16,
  },

  toggleRow: {
    flexDirection: 'row',
    gap: 12,
  },

  toggleButton: {
    flex: 1,
    backgroundColor: '#080B12',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
  },

  toggleButtonActive: {
    backgroundColor: '#E9773D',
    borderColor: '#E9773D',
  },

  toggleButtonText: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '900',
  },

  toggleButtonTextActive: {
    color: '#FFFFFF',
  },

  primaryButton: {
    backgroundColor: '#E9773D',
    borderRadius: 20,
    paddingVertical: 20,
    alignItems: 'center',
    marginTop: 20,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },

  pageSectionTitle: {
    color: '#F8FAFC',
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 16,
  },

  emptyCard: {
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
  },

  emptyText: {
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: '700',
  },

  historyCard: {
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
  },

  historyTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },

  historyLeft: {
    flex: 1,
  },

  historyType: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 8,
  },

  historyDate: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '700',
  },

  historyAmount: {
    fontSize: 22,
    fontWeight: '900',
  },

  historyNote: {
    color: '#D1D5DB',
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '600',
  },

  green: {
    color: '#22C55E',
  },

  red: {
    color: '#FF4D5A',
  },

  footer: {
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 12,
    fontSize: 13,
    fontWeight: '700',
  },
});