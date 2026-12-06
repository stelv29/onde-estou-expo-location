import { StyleSheet, View } from 'react-native';
import { Icon, Text, TouchableRipple } from 'react-native-paper';
import Avatar from './Avatar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const nomeStatus = {
  granted: 'Permissão concedida',
  denied: 'Permissão negada',
  undetermined: 'Permissão não solicitada',
};

// Cabeçalho roxo com o título, o status da permissão e a qualidade do sinal
export default function Cabecalho({ permissao, sinal, avatar, aoEditarAvatar }) {
  const insets = useSafeAreaInsets();
  const status = permissao?.status;
  const corChip = status === 'granted' ? '#C8F5EA' : status === 'denied' ? '#FFE0E1' : '#FFFFFF';
  const corTexto = status === 'granted' ? '#00664F' : status === 'denied' ? '#B4232A' : '#5B3FD9';

  return (
    <View style={[styles.fundo, { paddingTop: insets.top + 20 }]}>
      <View style={styles.circulo1} />
      <View style={styles.circulo2} />

      <View style={styles.conteudo}>
        <View style={styles.linhaTitulo}>
          <View style={styles.logo}>
            <Icon source="map-marker-radius" size={28} color="#5B3FD9" />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="headlineSmall" style={styles.titulo}>Onde Estou?</Text>
            <Text variant="bodyMedium" style={styles.subtitulo}>Sua posição em tempo real com expo-location</Text>
          </View>
          <TouchableRipple onPress={aoEditarAvatar} borderless style={styles.botaoAvatar} accessibilityLabel={avatar ? 'Editar avatar' : 'Criar avatar'}>
            <View style={{ alignItems: 'center' }}>
              {avatar ? (
                <View style={styles.avatarCirculo}>
                  <Avatar avatar={avatar} tamanho={46} />
                </View>
              ) : (
                <View style={[styles.avatarCirculo, styles.avatarVazio]}>
                  <Icon source="account-plus" size={26} color="white" />
                </View>
              )}
              <Text variant="labelSmall" style={styles.avatarRotulo}>{avatar ? 'Editar' : 'Criar avatar'}</Text>
            </View>
          </TouchableRipple>
        </View>

        <View style={styles.linhaChips}>
          <View style={[styles.chip, { backgroundColor: corChip }]} testID="status-permissao">
            <Icon source={status === 'granted' ? 'shield-check' : status === 'denied' ? 'shield-off' : 'shield-outline'} size={16} color={corTexto} />
            <Text variant="labelMedium" style={{ color: corTexto }}>{nomeStatus[status] ?? 'Verificando...'}</Text>
          </View>

          {sinal && (
            <View style={[styles.chip, { backgroundColor: 'rgba(255,255,255,0.18)' }]}>
              <View style={styles.barras}>
                {[1, 2, 3].map((b) => (
                  <View
                    key={b}
                    style={[styles.barra, { height: 4 + b * 4, backgroundColor: b <= sinal.barras ? 'white' : 'rgba(255,255,255,0.35)' }]}
                  />
                ))}
              </View>
              <Text variant="labelMedium" style={{ color: 'white' }}>Sinal {sinal.rotulo.toLowerCase()}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fundo: {
    backgroundColor: '#5B3FD9',
    paddingBottom: 28,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  circulo1: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.08)', right: -60, top: -80 },
  circulo2: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(0,163,137,0.35)', left: -50, bottom: -70 },
  conteudo: { width: '100%', maxWidth: 600, alignSelf: 'center' },
  linhaTitulo: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  logo: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center' },
  titulo: { color: 'white', fontWeight: 'bold' },
  botaoAvatar: { borderRadius: 16, padding: 4 },
  avatarCirculo: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#E7E0FF', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden', borderWidth: 2, borderColor: 'white' },
  avatarVazio: { backgroundColor: 'rgba(255,255,255,0.18)', justifyContent: 'center', borderStyle: 'dashed' },
  avatarRotulo: { color: 'white', marginTop: 4 },
  subtitulo: { color: 'rgba(255,255,255,0.85)' },
  linhaChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 18 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  barras: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  barra: { width: 4, borderRadius: 1 },
});
