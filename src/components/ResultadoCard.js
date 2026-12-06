import { StyleSheet, View } from 'react-native';
import { Card, Icon, Text } from 'react-native-paper';
import { corStatus } from '../theme/tema';

const icones = { sucesso: 'check-circle', erro: 'alert-circle', aviso: 'information' };

// Mostra a mensagem de resultado (sucesso, erro ou aviso) de cada caso de teste
export default function ResultadoCard({ resultado }) {
  if (!resultado) return null;
  const cor = corStatus[resultado.tipo];

  return (
    <Card mode="outlined" style={[styles.card, { borderLeftColor: cor }]}>
      <View style={styles.linha}>
        <Icon source={icones[resultado.tipo]} size={24} color={cor} />
        <Text variant="bodyMedium" style={styles.texto}>{resultado.mensagem}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 12, borderLeftWidth: 5 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  texto: { flex: 1 },
});
