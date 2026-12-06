import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { Icon } from 'react-native-paper';
import Avatar from './Avatar';

const nativo = Platform.OS !== 'web';

// Avatar com movimento:
// - parado: "respira" devagar
// - andando: pula, balança e vira para o lado do movimento
// - seta: fica num anel no chão, na frente do boneco, apontando a direção
//   (0° = norte, 90° = leste). Sem direção conhecida, a seta não aparece.
export default function AvatarAnimado({ avatar, tamanho = 64, andando = false, direcao = null }) {
  const passo = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    passo.setValue(0);
    const animacao = Animated.loop(
      Animated.sequence([
        Animated.timing(passo, { toValue: 1, duration: andando ? 220 : 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: nativo }),
        Animated.timing(passo, { toValue: 0, duration: andando ? 220 : 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: nativo }),
      ])
    );
    animacao.start();
    return () => animacao.stop();
  }, [andando, passo]);

  const pulo = passo.interpolate({ inputRange: [0, 1], outputRange: [0, andando ? -tamanho * 0.14 : -tamanho * 0.03] });
  const balanco = passo.interpolate({ inputRange: [0, 1], outputRange: andando ? ['-7deg', '7deg'] : ['0deg', '0deg'] });
  const sombra = passo.interpolate({ inputRange: [0, 1], outputRange: [1, andando ? 0.7 : 0.95] });

  const temDirecao = direcao != null;
  // Vira o boneco para a esquerda quando a direção é para o oeste
  const virado = temDirecao && direcao > 180 ? -1 : 1;

  // Anel no chão, centralizado nos pés do boneco
  const raio = tamanho * 0.62;
  const pesY = tamanho * 1.05;
  const tamSeta = Math.max(20, tamanho * 0.42);

  return (
    <View style={{ width: tamanho, height: tamanho * 1.15, alignItems: 'center' }}>
      {temDirecao && (
        <View
          pointerEvents="none"
          style={[
            styles.anel,
            {
              width: raio * 2,
              height: raio * 2,
              borderRadius: raio,
              left: tamanho / 2 - raio,
              top: pesY - raio,
              transform: [{ rotate: `${direcao}deg` }],
            },
          ]}
        >
          {/* Cone suave na frente, como uma "lanterna" da direção */}
          <View style={[styles.cone, { borderTopWidth: raio, borderLeftWidth: raio * 0.5, borderRightWidth: raio * 0.5, left: raio * 0.5, top: 0 }]} />
          <View style={[styles.seta, { left: raio - tamSeta / 2, top: -tamSeta * 0.62 }]} testID="seta-direcao">
            <Icon source="navigation" size={tamSeta} color="#00A389" />
          </View>
        </View>
      )}

      <Animated.View
        style={[
          styles.sombra,
          { width: tamanho * 0.6, height: tamanho * 0.14, borderRadius: tamanho * 0.07, top: tamanho * 0.98, transform: [{ scaleX: sombra }] },
        ]}
      />
      <Animated.View style={{ transform: [{ translateY: pulo }, { rotate: balanco }, { scaleX: virado }] }}>
        <Avatar avatar={avatar} tamanho={tamanho} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  anel: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: 'rgba(0,163,137,0.55)',
    backgroundColor: 'rgba(0,163,137,0.10)',
  },
  cone: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: 'rgba(0,163,137,0.25)',
  },
  seta: {
    position: 'absolute',
    backgroundColor: 'white',
    borderRadius: 40,
    padding: 1,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 3,
  },
  sombra: { position: 'absolute', backgroundColor: 'rgba(43,31,102,0.25)' },
});
