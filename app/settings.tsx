import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
  ScrollView,
} from 'react-native';
import { getSettings, saveSettings } from '../database/db';
import PageHeader from '../components/PageHeader';

export default function Settings() {
  const settings = getSettings();

  const [startingCapital, setStartingCapital] = useState(
    settings?.startingCapital?.toString() || ''
  );
  const [dailyTarget, setDailyTarget] = useState(
    settings?.dailyTarget?.toString() || ''
  );
  const [monthlyTarget, setMonthlyTarget] = useState(
    settings?.monthlyTarget?.toString() || ''
  );
  const [rrMinimum, setRrMinimum] = useState(
    settings?.rrMinimum?.toString() || '2'
  );
  const [dailyDrawdownMax, setDailyDrawdownMax] = useState(
    settings?.dailyDrawdownMax?.toString() || '10'
  );

  function handleSave() {
    if (!startingCapital || !dailyTarget) {
      Alert.alert('Erreur', 'Remplis le capital de départ et l’objectif journalier.');
      return;
    }

    saveSettings({
      startingCapital: Number(startingCapital),
      dailyTarget: Number(dailyTarget),
      monthlyTarget: Number(monthlyTarget || 0),
      rrMinimum: Number(rrMinimum || 2),
      dailyDrawdownMax: Number(dailyDrawdownMax || 10),
    });

    Alert.alert('✅ Paramètres sauvegardés', 'Tes règles de trading sont bien enregistrées.');
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PageHeader title="Paramètres" />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Capital & objectifs</Text>

        <Text style={styles.label}>Capital de départ (€)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={startingCapital}
          onChangeText={setStartingCapital}
          placeholder="Ex: 300"
          placeholderTextColor="#6B7280"
        />

        <Text style={styles.label}>Objectif journalier (€)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={dailyTarget}
          onChangeText={setDailyTarget}
          placeholder="Ex: 20"
          placeholderTextColor="#6B7280"
        />

        <Text style={styles.label}>Objectif mensuel (€)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={monthlyTarget}
          onChangeText={setMonthlyTarget}
          placeholder="Ex: 500"
          placeholderTextColor="#6B7280"
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Risque & discipline</Text>

        <Text style={styles.label}>RR minimum visé</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={rrMinimum}
          onChangeText={setRrMinimum}
          placeholder="Ex: 2"
          placeholderTextColor="#6B7280"
        />

        <Text style={styles.helper}>
          Exemple : 2 = tu cherches minimum un ratio 1:2.
        </Text>

        <Text style={styles.label}>Drawdown max journalier (€)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={dailyDrawdownMax}
          onChangeText={setDailyDrawdownMax}
          placeholder="Ex: 10"
          placeholderTextColor="#6B7280"
        />

        <Text style={styles.helper}>
          Si ton PnL du jour atteint cette perte, tu dois couper la session.
        </Text>

        <Pressable style={styles.button} onPress={handleSave}>
          <Text style={styles.buttonText}>Sauvegarder</Text>
        </Pressable>
      </View>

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
    marginBottom: 18,
  },
  cardTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 14,
  },
  label: {
    color: '#9CA3AF',
    marginTop: 12,
    marginBottom: 8,
    fontWeight: '800',
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: '#080B12',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 16,
    padding: 15,
    color: '#F8FAFC',
    fontSize: 16,
  },
  helper: {
    color: '#6B7280',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
  },
  button: {
    marginTop: 24,
    backgroundColor: '#FF6A2A',
    paddingVertical: 18,
    borderRadius: 18,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 16,
  },
  footer: {
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
    fontSize: 13,
    fontWeight: '700',
  },
});