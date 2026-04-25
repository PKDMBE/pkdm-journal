import { ScrollView, StyleSheet } from 'react-native';
import PageHeader from '../components/PageHeader';

export default function EditTrade() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PageHeader title="Modifier le trade" />

      {/* TON FORMULAIRE EXISTANT RESTE ICI */}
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
  },
});