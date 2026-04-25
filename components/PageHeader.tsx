import { View, Text, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import MenuDrawer from './MenuDrawer';

type PageHeaderProps = {
  title: string;
  showBack?: boolean;
};

export default function PageHeader({
  title,
  showBack = true,
}: PageHeaderProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.logoWhite}>PKDM</Text>
          <Text style={styles.logoOrange}>Journal</Text>
        </View>
        <MenuDrawer />
      </View>

      <View style={styles.titleRow}>
        {showBack ? (
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>← Retour</Text>
          </Pressable>
        ) : (
          <View style={styles.backPlaceholder} />
        )}

        <Text style={styles.pageTitle}>{title}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 22,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  logoWhite: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: '800',
  },
  logoOrange: {
    color: '#FF6A2A',
    fontSize: 24,
    fontWeight: '800',
    marginTop: -2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  backText: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },
  backPlaceholder: {
    width: 0,
  },
  pageTitle: {
    color: '#F8FAFC',
    fontSize: 32,
    fontWeight: '900',
    flexShrink: 1,
  },
});