import { StyleSheet } from 'react-native';

import { ThemedText, ThemedView } from '@/components/Themed';

export default function TransactionsScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Transactions</ThemedText>
      <ThemedText>Your transaction history will appear here.</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
});
