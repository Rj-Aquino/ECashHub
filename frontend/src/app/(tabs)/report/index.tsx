import { StyleSheet } from 'react-native';

import { ThemedText, ThemedView } from '@/components/Themed';

export default function ReportsScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Reports</ThemedText>
      <ThemedText>Your reports and analytics will appear here.</ThemedText>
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
