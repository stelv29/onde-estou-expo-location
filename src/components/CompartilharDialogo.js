import { Linking, Platform, Share, StyleSheet, View } from 'react-native';
import { Button, Dialog, Icon, Portal, Text, TouchableRipple } from 'react-native-paper';

// Monta a mensagem com o link do Google Maps para a posição
export function mensagemLocalizacao(coords, nome) {
  const link = `https://www.google.com/maps?q=${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`;
  const quem = nome ? `${nome} está aqui` : 'Estou aqui';
  return `📍 ${quem}: ${link} (precisão de ± ${Math.round(coords.accuracy)} m) — enviado pelo app Onde Estou?`;
}

// Janela com as opções para enviar a localização
export default function CompartilharDialogo({ visivel, coords, nome, aoFechar, aoResultado }) {
  if (!coords) return null;
  const mensagem = mensagemLocalizacao(coords, nome);

  async function whatsapp() {
    aoFechar();
    try {
      await Linking.openURL(`https://wa.me/?text=${encodeURIComponent(mensagem)}`);
      aoResultado({ tipo: 'sucesso', mensagem: 'Abrindo o WhatsApp com a sua localização.' });
    } catch {
      aoResultado({ tipo: 'erro', mensagem: 'Não foi possível abrir o WhatsApp.' });
    }
  }

  async function compartilhar() {
    aoFechar();
    try {
      await Share.share({ message: mensagem, title: 'Minha localização' });
    } catch {
      // Muitos navegadores de computador não têm o menu de compartilhar:
      // então copiamos a mensagem para colar onde quiser.
      if (Platform.OS === 'web' && navigator?.clipboard) {
        try {
          await navigator.clipboard.writeText(mensagem);
          aoResultado({ tipo: 'aviso', mensagem: 'Este navegador não tem menu de compartilhar, então copiei a mensagem. É só colar onde quiser.' });
          return;
        } catch {}
      }
      aoResultado({ tipo: 'erro', mensagem: 'Não foi possível compartilhar neste dispositivo.' });
    }
  }

  return (
    <Portal>
      <Dialog visible={visivel} onDismiss={aoFechar} style={styles.dialogo}>
        <Dialog.Title>Compartilhar localização</Dialog.Title>
        <Dialog.Content>
          <View style={styles.previa}>
            <Text variant="bodyMedium">{mensagem}</Text>
          </View>
          <Opcao icone="whatsapp" cor="#25D366" titulo="Enviar pelo WhatsApp" onPress={whatsapp} />
          <Opcao icone="share-variant" cor="#5B3FD9" titulo="Outros apps / copiar" onPress={compartilhar} />
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={aoFechar}>Fechar</Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

function Opcao({ icone, cor, titulo, onPress }) {
  return (
    <TouchableRipple onPress={onPress} borderless style={styles.opcao}>
      <View style={styles.opcaoLinha}>
        <View style={[styles.opcaoIcone, { backgroundColor: cor }]}>
          <Icon source={icone} size={22} color="white" />
        </View>
        <Text variant="titleSmall">{titulo}</Text>
      </View>
    </TouchableRipple>
  );
}

const styles = StyleSheet.create({
  dialogo: { maxWidth: 480, width: '92%', alignSelf: 'center' },
  previa: { backgroundColor: '#F1EDFF', padding: 12, borderRadius: 12, marginBottom: 12 },
  opcao: { borderRadius: 12, marginTop: 4 },
  opcaoLinha: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8 },
  opcaoIcone: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
