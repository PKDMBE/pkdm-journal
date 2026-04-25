import { View, Text, StyleSheet } from 'react-native';

export default function LoadingScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>PKDM</Text>
      <Text style={styles.sub}>Trading Journal</Text>
      <Text style={styles.loading}>Chargement...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    color: '#FF6B00',
    fontSize: 40,
    fontWeight: '900',
  },
  sub: {
    color: '#fff',
    fontSize: 18,
    marginTop: 10,
  },
  loading: {
    color: '#9CA3AF',
    marginTop: 30,
  },
});