import { useEffect, useRef, useState } from 'react';
import { Animated, Image, Platform, StyleSheet, View } from 'react-native';
import { Icon, IconButton, Text } from 'react-native-paper';
import { metrosPorPixel, paraBloco, TAMANHO_BLOCO } from '../utils/geo';
import AvatarAnimado from './AvatarAnimado';

const ALTURA = 260;

// Mapa simples feito com os blocos de imagem do OpenStreetMap (sem chave de API).
// Mostra o avatar (ou o pino) na posição atual, o círculo de precisão, o rastro e os locais salvos.
export default function MapaPreview({ posicao, precisao, rastro = [], locais = [], destinoId, avatar, andando, direcao }) {
  const [largura, setLargura] = useState(0);
  const [zoom, setZoom] = useState(16);
  const pulso = useRef(new Animated.Value(0)).current;

  // Animação de "pulso" em volta do pino
  useEffect(() => {
    const animacao = Animated.loop(
      Animated.timing(pulso, { toValue: 1, duration: 1800, useNativeDriver: Platform.OS !== 'web' })
    );
    animacao.start();
    return () => animacao.stop();
  }, [pulso]);

  const centro = paraBloco(posicao.latitude, posicao.longitude, zoom);
  const blocoX = Math.floor(centro.x);
  const blocoY = Math.floor(centro.y);

  // Converte um ponto (lat/lon) para pixels dentro do mapa
  function paraTela(ponto) {
    const p = paraBloco(ponto.latitude, ponto.longitude, zoom);
    return {
      left: largura / 2 + (p.x - centro.x) * TAMANHO_BLOCO,
      top: ALTURA / 2 + (p.y - centro.y) * TAMANHO_BLOCO,
    };
  }

  const blocos = [];
  if (largura > 0) {
    const raioX = Math.ceil(largura / 2 / TAMANHO_BLOCO) + 1;
    for (let dx = -raioX; dx <= raioX; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        blocos.push({
          chave: `${zoom}-${blocoX + dx}-${blocoY + dy}`,
          url: `https://tile.openstreetmap.org/${zoom}/${blocoX + dx}/${blocoY + dy}.png`,
          left: largura / 2 + (blocoX + dx - centro.x) * TAMANHO_BLOCO,
          top: ALTURA / 2 + (blocoY + dy - centro.y) * TAMANHO_BLOCO,
        });
      }
    }
  }

  const raioPrecisao = Math.min(precisao / metrosPorPixel(posicao.latitude, zoom), ALTURA);
  const escala = pulso.interpolate({ inputRange: [0, 1], outputRange: [0.6, 2.4] });
  const opacidade = pulso.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] });

  return (
    <View style={styles.mapa} onLayout={(e) => setLargura(e.nativeEvent.layout.width)}>
      {blocos.map((b) => (
        <Image
          key={b.chave}
          source={{ uri: b.url }}
          style={[styles.bloco, { left: b.left, top: b.top }]}
          accessibilityIgnoresInvertColors
        />
      ))}

      {largura > 0 && (
        <>
          {/* Rastro do acompanhamento em tempo real */}
          {rastro.map((ponto, i) => {
            const t = paraTela(ponto);
            return <View key={i} style={[styles.rastro, { left: t.left - 4, top: t.top - 4 }]} />;
          })}

          {/* Locais salvos (o destino escolhido fica em vermelho e maior) */}
          {locais.map((local) => {
            const t = paraTela(local);
            const destino = local.id === destinoId;
            const tam = destino ? 30 : 22;
            return (
              <View key={local.id} style={[styles.marcador, { left: t.left - tam / 2 - 4, top: t.top - tam - 8, backgroundColor: destino ? '#E5484D' : '#5B3FD9' }]}>
                <Icon source={local.icone} size={tam - 8} color="white" />
              </View>
            );
          })}

          {/* Círculo de precisão */}
          <View
            style={[
              styles.precisao,
              {
                width: raioPrecisao * 2,
                height: raioPrecisao * 2,
                borderRadius: raioPrecisao,
                left: largura / 2 - raioPrecisao,
                top: ALTURA / 2 - raioPrecisao,
              },
            ]}
          />

          {/* Pulso em volta da posição */}
          <Animated.View
            style={[styles.pulso, { left: largura / 2 - 15, top: ALTURA / 2 - 15, opacity: opacidade, transform: [{ scale: escala }] }]}
          />
          {avatar ? (
            <View style={{ position: 'absolute', left: largura / 2 - 26, top: ALTURA / 2 - 56, alignItems: 'center' }} pointerEvents="none">
              <AvatarAnimado avatar={avatar} tamanho={52} andando={andando} direcao={direcao} />
              {!!avatar.nome && (
                <View style={styles.nome}>
                  <Text style={styles.nomeTexto}>{avatar.nome}</Text>
                </View>
              )}
            </View>
          ) : (
            <>
              <View style={[styles.pino, { left: largura / 2 - 9, top: ALTURA / 2 - 9 }]} />
              {direcao != null && (
                <View style={{ position: 'absolute', left: largura / 2 - 13, top: ALTURA / 2 - 13 - 22, transform: [{ translateY: 22 }, { rotate: `${direcao}deg` }, { translateY: -22 }] }}>
                  <Icon source="navigation" size={26} color="#00A389" />
                </View>
              )}
            </>
          )}
        </>
      )}

      <View style={styles.zoom}>
        <IconButton icon="plus" size={18} mode="contained" onPress={() => setZoom(Math.min(zoom + 1, 19))} accessibilityLabel="Aproximar" />
        <IconButton icon="minus" size={18} mode="contained" onPress={() => setZoom(Math.max(zoom - 1, 3))} accessibilityLabel="Afastar" />
      </View>

      <Text style={styles.creditos}>© colaboradores do OpenStreetMap</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  mapa: { height: ALTURA, overflow: 'hidden', backgroundColor: '#E8E4F3', borderRadius: 12 },
  bloco: { position: 'absolute', width: TAMANHO_BLOCO, height: TAMANHO_BLOCO },
  precisao: { position: 'absolute', backgroundColor: 'rgba(91,63,217,0.15)', borderWidth: 1, borderColor: 'rgba(91,63,217,0.5)' },
  pulso: { position: 'absolute', width: 30, height: 30, borderRadius: 15, backgroundColor: '#5B3FD9' },
  pino: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#5B3FD9',
    borderWidth: 3,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  rastro: { position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: '#00A389', borderWidth: 1, borderColor: 'white' },
  marcador: { position: 'absolute', padding: 4, borderRadius: 20, borderWidth: 2, borderColor: 'white', elevation: 3 },
  nome: { position: 'absolute', top: -20, backgroundColor: '#2B1F66', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  nomeTexto: { color: 'white', fontSize: 11, fontWeight: 'bold' },
  zoom: { position: 'absolute', right: 2, top: 2 },
  creditos: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    fontSize: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderTopLeftRadius: 6,
  },
});
