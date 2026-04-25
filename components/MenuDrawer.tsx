import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';

export default function MenuDrawer() {
  const [visible, setVisible] = useState(false);

  function goTo(path: string) {
    setVisible(false);
    router.push(path as any);
  }

  return (
    <>
      <Pressable style={styles.menuButton} onPress={() => setVisible(true)}>
        <Text style={styles.menuIcon}>☰</Text>
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.drawer}>
            <View style={styles.header}>
              <View>
                <Text style={styles.logoWhite}>PKDM</Text>
                <Text style={styles.logoOrange}>Journal</Text>
              </View>

              <Pressable
                style={styles.closeButton}
                onPress={() => setVisible(false)}
              >
                <Text style={styles.closeText}>✕</Text>
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              <Text style={styles.sectionTitle}>Trading</Text>

              <Pressable style={styles.linkButton} onPress={() => goTo('/(tabs)')}>
                <Text style={styles.linkText}>Dashboard</Text>
              </Pressable>

              <Pressable style={styles.linkButton} onPress={() => goTo('/new-trade')}>
                <Text style={styles.linkText}>Nouveau Trade</Text>
              </Pressable>

              <Pressable style={styles.linkButton} onPress={() => goTo('/all-trades')}>
                <Text style={styles.linkText}>Historique</Text>
              </Pressable>

              <Pressable style={styles.linkButton} onPress={() => goTo('/analysis')}>
                <Text style={styles.linkText}>Analyse complète</Text>
              </Pressable>

              <Text style={styles.sectionTitle}>Capital</Text>

              <Pressable style={styles.linkButton} onPress={() => goTo('/capital')}>
                <Text style={styles.linkText}>Capital / Retraits</Text>
              </Pressable>

              <Pressable
                style={styles.linkButton}
                onPress={() => goTo('/capital-history')}
              >
                <Text style={styles.linkText}>Historique du capital</Text>
              </Pressable>

              <Text style={styles.sectionTitle}>Réglages</Text>

              <Pressable style={styles.linkButton} onPress={() => goTo('/settings')}>
                <Text style={styles.linkText}>Paramètres</Text>
              </Pressable>

              <Text style={styles.footer}>PKDM Trading ©</Text>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  menuButton: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    justifyContent: 'center',
    alignItems: 'center',
  },

  menuIcon: {
    color: '#FF6A2A',
    fontSize: 28,
    fontWeight: '900',
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
  },

  drawer: {
    width: '78%',
    height: '100%',
    backgroundColor: '#05070D',
    borderLeftWidth: 1,
    borderLeftColor: '#2A1208',
    paddingTop: 42,
    paddingHorizontal: 20,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 26,
  },

  logoWhite: {
    color: '#F8FAFC',
    fontSize: 26,
    fontWeight: '900',
  },

  logoOrange: {
    color: '#FF6A2A',
    fontSize: 26,
    fontWeight: '900',
    marginTop: -2,
  },

  closeButton: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    justifyContent: 'center',
    alignItems: 'center',
  },

  closeText: {
    color: '#F8FAFC',
    fontSize: 26,
    fontWeight: '900',
  },

  scrollContent: {
    paddingBottom: 40,
  },

  sectionTitle: {
    color: '#FF6A2A',
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 10,
    marginTop: 12,
  },

  linkButton: {
    backgroundColor: '#0B0F19',
    borderWidth: 1,
    borderColor: '#2A1208',
    borderRadius: 22,
    paddingVertical: 22,
    paddingHorizontal: 20,
    marginBottom: 14,
  },

  linkText: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '900',
  },

  footer: {
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 18,
    fontSize: 13,
    fontWeight: '700',
  },
});