import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

// Três "blocos" com números do acompanhamento em tempo real
export default function Estatisticas({ itens }) {
  return (
    <View style={styles.linha}>
      {itens.map((item) => (
        <View key={item.rotulo} style={styles.bloco}>
          <Icon source={item.icone} size={20} color="#5B3FD9" />
          <Text variant="titleMedium" style={styles.valor}>{item.valor}</Text>
          <Text variant="labelSmall" style={styles.rotulo}>{item.rotulo}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', gap: 8, marginTop: 12 },
  bloco: { flex: 1, backgroundColor: '#F1EDFF', borderRadius: 12, paddingVertical: 10, alignItems: 'center', gap: 2 },
  valor: { fontWeight: 'bold', color: '#2B1F66' },
  rotulo: { color: 'gray', textAlign: 'center' },
});
