import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, Dialog, Portal, Text, TextInput } from 'react-native-paper';
import { avatarPadrao, opcoesAvatar } from './Avatar';
import AvatarAnimado from './AvatarAnimado';

// Janela para montar o avatar que representa a pessoa no mapa
export default function EditorAvatar({ visivel, avatarAtual, aoFechar, aoSalvar }) {
  const [avatar, setAvatar] = useState(avatarAtual ?? avatarPadrao);
  const [previaAndando, setPreviaAndando] = useState(false);

  useEffect(() => {
    if (visivel) setAvatar(avatarAtual ?? avatarPadrao);
  }, [visivel]);

  const mudar = (campo, valor) => setAvatar({ ...avatar, [campo]: valor });

  return (
    <Portal>
      <Dialog visible={visivel} onDismiss={aoFechar} style={styles.dialogo}>
        <Dialog.Title>Crie seu avatar</Dialog.Title>
        <Dialog.ScrollArea style={{ paddingHorizontal: 0 }}>
          <ScrollView contentContainerStyle={styles.conteudo}>
            <View style={styles.previa}>
              <AvatarAnimado avatar={avatar} tamanho={110} andando={previaAndando} direcao={previaAndando ? 90 : null} />
              <Chip
                compact
                icon={previaAndando ? 'pause' : 'walk'}
                onPress={() => setPreviaAndando(!previaAndando)}
                style={{ marginTop: 12 }}
              >
                {previaAndando ? 'Parar' : 'Ver andando'}
              </Chip>
            </View>

            <TextInput
              mode="outlined"
              label="Apelido"
              value={avatar.nome}
              onChangeText={(t) => mudar('nome', t.slice(0, 16))}
              left={<TextInput.Icon icon="account" />}
              dense
            />

            <Secao titulo="Pele">
              <Cores cores={opcoesAvatar.pele} valor={avatar.pele} aoEscolher={(c) => mudar('pele', c)} />
            </Secao>

            <Secao titulo="Cabelo">
              <Opcoes opcoes={opcoesAvatar.estiloCabelo} valor={avatar.estiloCabelo} aoEscolher={(v) => mudar('estiloCabelo', v)} />
              <Cores cores={opcoesAvatar.corCabelo} valor={avatar.corCabelo} aoEscolher={(c) => mudar('corCabelo', c)} />
            </Secao>

            <Secao titulo="Roupa">
              <Cores cores={opcoesAvatar.roupa} valor={avatar.roupa} aoEscolher={(c) => mudar('roupa', c)} />
            </Secao>

            <Secao titulo="Acessório">
              <Opcoes opcoes={opcoesAvatar.acessorio} valor={avatar.acessorio} aoEscolher={(v) => mudar('acessorio', v)} />
            </Secao>
          </ScrollView>
        </Dialog.ScrollArea>
        <Dialog.Actions>
          <Button onPress={aoFechar}>Cancelar</Button>
          <Button mode="contained" icon="check" onPress={() => aoSalvar(avatar)}>Usar avatar</Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

function Secao({ titulo, children }) {
  return (
    <View style={{ marginTop: 16, gap: 8 }}>
      <Text variant="titleSmall" style={{ color: '#2B1F66' }}>{titulo}</Text>
      {children}
    </View>
  );
}

function Cores({ cores, valor, aoEscolher }) {
  return (
    <View style={styles.linha}>
      {cores.map((cor) => (
        <Pressable
          key={cor}
          onPress={() => aoEscolher(cor)}
          accessibilityLabel={`Cor ${cor}`}
          style={[styles.cor, { backgroundColor: cor }, valor === cor && styles.corEscolhida]}
        />
      ))}
    </View>
  );
}

function Opcoes({ opcoes, valor, aoEscolher }) {
  return (
    <View style={styles.linha}>
      {opcoes.map((o) => (
        <Chip key={o.valor} compact selected={valor === o.valor} showSelectedCheck={false} onPress={() => aoEscolher(o.valor)}
          style={valor === o.valor ? { backgroundColor: '#E7E0FF' } : null}>
          {o.rotulo}
        </Chip>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dialogo: { maxWidth: 480, width: '92%', alignSelf: 'center', maxHeight: '90%' },
  conteudo: { paddingHorizontal: 24, paddingBottom: 16 },
  previa: { alignItems: 'center', paddingVertical: 20, marginBottom: 8, backgroundColor: '#F1EDFF', borderRadius: 16, marginTop: 8 },
  linha: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cor: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: 'white', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 3, elevation: 2 },
  corEscolhida: { borderColor: '#5B3FD9', borderWidth: 3, transform: [{ scale: 1.12 }] },
});
