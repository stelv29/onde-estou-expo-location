import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, Dialog, Icon, IconButton, Portal, Text, TextInput, TouchableRipple } from 'react-native-paper';
import { direcaoEntre, distanciaEntre, formatarDistancia, nomeDirecao } from '../utils/geo';

export const iconesLocal = [
  { icone: 'home', rotulo: 'Casa' },
  { icone: 'school', rotulo: 'Escola' },
  { icone: 'car', rotulo: 'Carro' },
  { icone: 'briefcase', rotulo: 'Trabalho' },
  { icone: 'silverware-fork-knife', rotulo: 'Comida' },
  { icone: 'heart', rotulo: 'Favorito' },
  { icone: 'star', rotulo: 'Outro' },
];

// Lista de lugares salvos com a distância e a direção até cada um
export default function LocaisSalvos({ locais, pontoAtual, destinoId, aoEscolherDestino, aoRemover }) {
  if (locais.length === 0) return null;

  return (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.titulo}>
          <Icon source="map-marker-multiple" size={22} color="#5B3FD9" />
          <Text variant="titleMedium" style={styles.tituloTexto}>Meus lugares</Text>
          <Text variant="labelMedium" style={{ color: 'gray' }}>({locais.length})</Text>
        </View>

        {locais.map((local) => {
          const destino = local.id === destinoId;
          const dist = pontoAtual ? distanciaEntre(pontoAtual, local) : null;
          const dir = pontoAtual ? direcaoEntre(pontoAtual, local) : 0;
          return (
            <TouchableRipple key={local.id} onPress={() => aoEscolherDestino(destino ? null : local.id)} borderless style={[styles.item, destino && styles.itemDestino]}>
              <View style={styles.itemLinha}>
                <View style={[styles.iconeLocal, { backgroundColor: destino ? '#E5484D' : '#5B3FD9' }]}>
                  <Icon source={local.icone} size={20} color="white" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall" style={{ color: '#2B1F66' }}>{local.nome}</Text>
                  <Text variant="bodySmall" style={{ color: 'gray' }}>
                    {dist == null ? 'Obtenha a localização para ver a distância' : dist < 5 ? 'Você está aqui 🎉' : `${formatarDistancia(dist)} · ${nomeDirecao(dir)}`}
                  </Text>
                </View>
                {dist != null && dist >= 5 && (
                  <View style={{ transform: [{ rotate: `${dir}deg` }] }}>
                    <Icon source="navigation" size={20} color={destino ? '#E5484D' : '#8A80B8'} />
                  </View>
                )}
                <IconButton icon="delete-outline" size={20} iconColor="#E5484D" onPress={() => aoRemover(local.id)} accessibilityLabel={`Excluir ${local.nome}`} />
              </View>
            </TouchableRipple>
          );
        })}
        <Text variant="labelSmall" style={styles.dica}>Toque num lugar para usá-lo como destino.</Text>
      </Card.Content>
    </Card>
  );
}

// Janela para dar nome e ícone ao lugar antes de salvar
export function DialogoNovoLocal({ visivel, aoFechar, aoSalvar }) {
  const [nome, setNome] = useState('');
  const [icone, setIcone] = useState('home');
  const [erro, setErro] = useState(false);

  function salvar() {
    if (nome.trim() === '') {
      setErro(true);
      return;
    }
    aoSalvar({ nome: nome.trim(), icone });
    setNome('');
    setIcone('home');
    setErro(false);
  }

  return (
    <Portal>
      <Dialog visible={visivel} onDismiss={aoFechar} style={styles.dialogo}>
        <Dialog.Title>Salvar este lugar</Dialog.Title>
        <Dialog.Content>
          <TextInput
            mode="outlined"
            label="Nome do lugar"
            placeholder="Ex.: Casa, IF Goiano, Onde estacionei"
            value={nome}
            onChangeText={(t) => setNome(t.slice(0, 30))}
            error={erro}
            dense
          />
          {erro && <Text style={{ color: '#E5484D', marginTop: 4 }}>Dê um nome para o lugar.</Text>}
          <View style={styles.icones}>
            {iconesLocal.map((i) => (
              <TouchableRipple key={i.icone} onPress={() => setIcone(i.icone)} borderless style={[styles.opcaoIcone, icone === i.icone && styles.opcaoEscolhida]}>
                <View style={{ alignItems: 'center' }}>
                  <Icon source={i.icone} size={24} color={icone === i.icone ? 'white' : '#5B3FD9'} />
                  <Text variant="labelSmall" style={{ color: icone === i.icone ? 'white' : '#5B3FD9' }}>{i.rotulo}</Text>
                </View>
              </TouchableRipple>
            ))}
          </View>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={aoFechar}>Cancelar</Button>
          <Button mode="contained" icon="content-save" onPress={salvar}>Salvar</Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 16, backgroundColor: 'white' },
  titulo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  tituloTexto: { fontWeight: 'bold', color: '#2B1F66' },
  item: { borderRadius: 12, marginTop: 6 },
  itemDestino: { backgroundColor: '#FFF1F1' },
  itemLinha: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 8, paddingVertical: 4 },
  iconeLocal: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  dica: { color: '#A39BC9', marginTop: 8, textAlign: 'center' },
  dialogo: { maxWidth: 480, width: '92%', alignSelf: 'center' },
  icones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  opcaoIcone: { width: 76, paddingVertical: 10, borderRadius: 12, backgroundColor: '#F1EDFF' },
  opcaoEscolhida: { backgroundColor: '#5B3FD9' },
});
