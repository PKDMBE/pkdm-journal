import { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { addTrade } from '../database/db';
import { router } from 'expo-router';
import PageHeader from '../components/PageHeader';

export default function NewTradeScreen() {
  const [asset, setAsset] = useState('XAUUSD');
  const [side, setSide] = useState('buy');
  const [lotSize, setLotSize] = useState('');
  const [leverage, setLeverage] = useState('100x');
  const [entryPrice, setEntryPrice] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const [takeProfit, setTakeProfit] = useState('');
  const [resultEuro, setResultEuro] = useState('');
  const [session, setSession] = useState('London');
  const [setup, setSetup] = useState('Breakout');
  const [status, setStatus] = useState('GAGNÉ');
  const [note, setNote] = useState('');
  const [entryImage, setEntryImage] = useState('');
  const [exitImage, setExitImage] = useState('');

  const dateNow = new Date().toLocaleString('fr-BE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  async function pickImage(type: 'entry' | 'exit') {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const uri = result.assets[0].uri;

      if (type === 'entry') {
        setEntryImage(uri);
      } else {
        setExitImage(uri);
      }
    }
  }

  function handleSave() {
    const rawResult = Number(resultEuro || 0);

    let finalResult = 0;

    if (status === 'GAGNÉ') {
      finalResult = Math.abs(rawResult);
    } else if (status === 'PERDU') {
      finalResult = -Math.abs(rawResult);
    } else {
      finalResult = 0;
    }

    addTrade(
      dateNow,
      asset,
      side,
      lotSize,
      leverage,
      entryPrice,
      stopLoss,
      takeProfit,
      String(finalResult),
      session,
      setup,
      status,
      note,
      entryImage,
      exitImage
    );

    Alert.alert(
      '🔥 Trade enregistré',
      'Ton trade a bien été ajouté dans ton journal.',
      [
        {
          text: 'OK',
          onPress: () => router.replace('/(tabs)'),
        },
      ]
    );
  }

  function SetupButton({
    label,
    value,
  }: {
    label: string;
    value: string;
  }) {
    return (
      <Pressable
        style={[styles.setupButton, setup === value && styles.activeButton]}
        onPress={() => setSetup(value)}
      >
        <Text style={styles.toggleText}>{label}</Text>
      </Pressable>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PageHeader title="Nouveau trade" />

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Date & heure</Text>
        <TextInput style={styles.input} value={dateNow} editable={false} />

        <Text style={styles.sectionTitle}>Actif</Text>
        <TextInput
          style={styles.input}
          value={asset}
          onChangeText={setAsset}
          placeholder="Ex: XAUUSD"
          placeholderTextColor="#6B7280"
        />

        <Text style={styles.sectionTitle}>Direction</Text>
        <View style={styles.row}>
          <Pressable
            style={[styles.toggleButton, side === 'buy' && styles.activeButton]}
            onPress={() => setSide('buy')}
          >
            <Text style={styles.toggleText}>Achat</Text>
          </Pressable>

          <Pressable
            style={[styles.toggleButton, side === 'sell' && styles.activeButton]}
            onPress={() => setSide('sell')}
          >
            <Text style={styles.toggleText}>Vente</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Taille du lot</Text>
        <TextInput
          style={styles.input}
          value={lotSize}
          onChangeText={setLotSize}
          placeholder="Ex: 0.01"
          placeholderTextColor="#6B7280"
          keyboardType="numeric"
        />

        <Text style={styles.sectionTitle}>Levier</Text>
        <TextInput
          style={styles.input}
          value={leverage}
          onChangeText={setLeverage}
          placeholder="Ex: 100x"
          placeholderTextColor="#6B7280"
        />

        <Text style={styles.sectionTitle}>Prix d'entrée</Text>
        <TextInput
          style={styles.input}
          value={entryPrice}
          onChangeText={setEntryPrice}
          placeholder="Ex: 3245.50"
          placeholderTextColor="#6B7280"
          keyboardType="numeric"
        />

        <Text style={styles.sectionTitle}>Stop Loss</Text>
        <TextInput
          style={styles.input}
          value={stopLoss}
          onChangeText={setStopLoss}
          placeholder="Ex: 3238.00"
          placeholderTextColor="#6B7280"
          keyboardType="numeric"
        />

        <Text style={styles.sectionTitle}>Take Profit</Text>
        <TextInput
          style={styles.input}
          value={takeProfit}
          onChangeText={setTakeProfit}
          placeholder="Ex: 3258.00"
          placeholderTextColor="#6B7280"
          keyboardType="numeric"
        />

        <Text style={styles.sectionTitle}>Résultat €</Text>
        <TextInput
          style={styles.input}
          value={resultEuro}
          onChangeText={setResultEuro}
          placeholder="Ex: 10"
          placeholderTextColor="#6B7280"
          keyboardType="numeric"
        />

        <Text style={styles.helperText}>
          Tape toujours un montant positif. Le statut applique automatiquement + / -.
        </Text>

        <Text style={styles.sectionTitle}>Session</Text>
        <View style={styles.row}>
          <Pressable
            style={[styles.toggleButton, session === 'London' && styles.activeButton]}
            onPress={() => setSession('London')}
          >
            <Text style={styles.toggleText}>London</Text>
          </Pressable>

          <Pressable
            style={[styles.toggleButton, session === 'New York' && styles.activeButton]}
            onPress={() => setSession('New York')}
          >
            <Text style={styles.toggleText}>New York</Text>
          </Pressable>

          <Pressable
            style={[styles.toggleButton, session === 'Tokyo' && styles.activeButton]}
            onPress={() => setSession('Tokyo')}
          >
            <Text style={styles.toggleText}>Tokyo</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Setup</Text>
        <View style={styles.wrapRow}>
          <SetupButton label="Breakout" value="Breakout" />
          <SetupButton label="Pullback" value="Pullback" />
          <SetupButton label="Trend" value="Trend" />
          <SetupButton label="Reversal" value="Reversal" />
          <SetupButton label="Haut Asia" value="Haut Asia" />
          <SetupButton label="Bas Asia" value="Bas Asia" />
          <SetupButton label="Fibonacci TP" value="Fibonacci TP" />
        </View>

        <Text style={styles.sectionTitle}>Screen entrée</Text>
        <Pressable style={styles.imageButton} onPress={() => pickImage('entry')}>
          <Text style={styles.imageButtonText}>
            {entryImage ? 'Changer le screen entrée' : 'Choisir le screen entrée'}
          </Text>
        </Pressable>

        {entryImage ? (
          <Image source={{ uri: entryImage }} style={styles.previewImage} />
        ) : null}

        <Text style={styles.sectionTitle}>Screen sortie</Text>
        <Pressable style={styles.imageButton} onPress={() => pickImage('exit')}>
          <Text style={styles.imageButtonText}>
            {exitImage ? 'Changer le screen sortie' : 'Choisir le screen sortie'}
          </Text>
        </Pressable>

        {exitImage ? (
          <Image source={{ uri: exitImage }} style={styles.previewImage} />
        ) : null}

        <Text style={styles.sectionTitle}>Statut final</Text>
        <View style={styles.row}>
          <Pressable
            style={[styles.toggleButton, status === 'GAGNÉ' && styles.activeButton]}
            onPress={() => setStatus('GAGNÉ')}
          >
            <Text style={styles.toggleText}>Gagné</Text>
          </Pressable>

          <Pressable
            style={[styles.toggleButton, status === 'PERDU' && styles.activeButton]}
            onPress={() => setStatus('PERDU')}
          >
            <Text style={styles.toggleText}>Perdu</Text>
          </Pressable>

          <Pressable
            style={[styles.toggleButton, status === 'BE' && styles.activeButton]}
            onPress={() => setStatus('BE')}
          >
            <Text style={styles.toggleText}>BE</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Notes du journal</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={note}
          onChangeText={setNote}
          placeholder="Justification, émotion, plan..."
          placeholderTextColor="#6B7280"
          multiline
        />

        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Enregistrer le trade</Text>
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
  },

  sectionTitle: {
    color: '#A1A1AA',
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
    marginTop: 16,
  },

  input: {
    backgroundColor: '#080B12',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 18,
    padding: 16,
    color: '#F8FAFC',
    fontSize: 16,
  },

  helperText: {
    color: '#9CA3AF',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },

  textArea: {
    minHeight: 110,
    textAlignVertical: 'top',
  },

  row: {
    flexDirection: 'row',
    gap: 10,
  },

  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  toggleButton: {
    flex: 1,
    backgroundColor: '#080B12',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },

  setupButton: {
    minWidth: '47%',
    backgroundColor: '#080B12',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
  },

  activeButton: {
    backgroundColor: '#FF6A2A',
    borderColor: '#FF6A2A',
  },

  toggleText: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },

  imageButton: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },

  imageButtonText: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
  },

  previewImage: {
    width: '100%',
    height: 180,
    borderRadius: 18,
    marginTop: 12,
    resizeMode: 'cover',
    borderWidth: 1,
    borderColor: '#2A1208',
  },

  saveButton: {
    backgroundColor: '#FF6A2A',
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 28,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 18,
  },

  footer: {
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 13,
    fontWeight: '700',
  },
});