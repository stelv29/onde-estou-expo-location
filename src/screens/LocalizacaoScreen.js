import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Appbar, Avatar, Button, Card, Chip, Divider, Text } from 'react-native-paper';
import ResultadoCard from '../components/ResultadoCard';

// Traduz o status da permissão para mostrar na tela
const nomeStatus = {
  granted: 'concedida',
  denied: 'negada',
  undetermined: 'ainda não solicitada',
};

export default function LocalizacaoScreen() {
  // Hook do expo-location: guarda o status da permissão e a função para pedir
  const [permissao, pedirPermissao] = Location.useForegroundPermissions();

  const [localizacao, setLocalizacao] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [resultado, setResultado] = useState(null);

  const [assinatura, setAssinatura] = useState(null);
  const [atualizacoes, setAtualizacoes] = useState(0);

  const [endereco, setEndereco] = useState(null);

  // Para de acompanhar a posição quando a tela é desmontada
  useEffect(() => {
    return () => assinatura?.remove();
  }, [assinatura]);

  // Verifica se o serviço existe e se a permissão foi concedida.
  // Devolve true quando pode continuar.
  async function garantirPermissao() {
    const servicoAtivo = await Location.hasServicesEnabledAsync();
    if (!servicoAtivo) {
      setResultado({ tipo: 'erro', mensagem: 'Este navegador/dispositivo não tem serviço de localização disponível.' });
      return false;
    }

    let status = permissao?.status;
    if (status !== 'granted') {
      const resposta = await pedirPermissao();
      status = resposta.status;
    }

    if (status !== 'granted') {
      setResultado({
        tipo: 'erro',
        mensagem:
          'Permissão de localização negada. Para usar o app, clique no cadeado ao lado do endereço do site, permita a "Localização" e recarregue a página.',
      });
      return false;
    }
    return true;
  }

  // CT01 e CT02 — pedir permissão e obter a localização atual
  async function handleObterLocalizacao() {
    setCarregando(true);
    setResultado(null);
    try {
      const pode = await garantirPermissao();
      if (!pode) return;

      const posicao = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 15000,
      });
      setLocalizacao(posicao);
      setResultado({ tipo: 'sucesso', mensagem: 'Localização obtida com sucesso!' });
    } catch (erro) {
      setResultado({ tipo: 'erro', mensagem: mensagemDeErro(erro) });
    } finally {
      setCarregando(false);
    }
  }

  // CT03 — acompanhar a posição em tempo real
  async function handleAcompanhar() {
    if (assinatura) {
      assinatura.remove();
      setAssinatura(null);
      setResultado({ tipo: 'aviso', mensagem: `Acompanhamento parado depois de ${atualizacoes} atualização(ões).` });
      return;
    }

    setResultado(null);
    try {
      const pode = await garantirPermissao();
      if (!pode) return;

      setAtualizacoes(0);
      const nova = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 2000, distanceInterval: 0 },
        (posicao) => {
          setLocalizacao(posicao);
          setAtualizacoes((total) => total + 1);
        }
      );
      setAssinatura(nova);
      setResultado({ tipo: 'sucesso', mensagem: 'Acompanhando a posição em tempo real...' });
    } catch (erro) {
      setResultado({ tipo: 'erro', mensagem: mensagemDeErro(erro) });
    }
  }

  // CT04 — tentar descobrir o endereço (não funciona na Web)
  async function handleEndereco() {
    setResultado(null);
    setEndereco(null);
    if (!localizacao) {
      setResultado({ tipo: 'aviso', mensagem: 'Primeiro obtenha a localização para depois buscar o endereço.' });
      return;
    }
    try {
      const lista = await Location.reverseGeocodeAsync({
        latitude: localizacao.coords.latitude,
        longitude: localizacao.coords.longitude,
      });
      // Na Web o expo-location não tem geocodificador: devolve uma lista vazia
      if (lista.length === 0) {
        setResultado({
          tipo: 'aviso',
          mensagem:
            'Não foi possível encontrar o endereço. Buscar endereço (reverseGeocodeAsync) não está disponível no navegador, só no Android e no iOS.',
        });
        return;
      }
      const item = lista[0];
      setEndereco(`${item.street ?? ''} ${item.streetNumber ?? ''}, ${item.city ?? item.subregion ?? ''} - ${item.region ?? ''}`);
      setResultado({ tipo: 'sucesso', mensagem: 'Endereço encontrado!' });
    } catch (erro) {
      setResultado({ tipo: 'aviso', mensagem: mensagemDeErro(erro) });
    }
  }

  function abrirNoMapa() {
    const { latitude, longitude } = localizacao.coords;
    Linking.openURL(`https://www.google.com/maps?q=${latitude},${longitude}`);
  }

  const coords = localizacao?.coords;

  return (
    <View style={styles.container}>
      <Appbar.Header mode="center-aligned" elevated>
        <Appbar.Content title="Onde Estou?" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.conteudo}>
        <Card mode="contained" style={styles.cardTopo}>
          <Card.Title
            title="Permissão de localização"
            subtitle="Módulo expo-location"
            right={() => (
              <Chip
                compact
                icon={permissao?.granted ? 'check' : 'lock'}
                style={{ marginRight: 16, backgroundColor: permissao?.status === 'denied' ? '#FFE0E1' : '#C8F5EA' }}
                testID="status-permissao"
              >
                {nomeStatus[permissao?.status] ?? 'verificando...'}
              </Chip>
            )}
          />
        </Card>

        <Button
          mode="contained"
          icon="crosshairs-gps"
          style={styles.botao}
          onPress={handleObterLocalizacao}
          disabled={carregando}
        >
          Obter minha localização
        </Button>

        <Button
          mode={assinatura ? 'contained-tonal' : 'outlined'}
          icon={assinatura ? 'stop' : 'map-marker-path'}
          style={styles.botao}
          onPress={handleAcompanhar}
        >
          {assinatura ? 'Parar acompanhamento' : 'Acompanhar em tempo real'}
        </Button>

        <Button mode="outlined" icon="home-search" style={styles.botao} onPress={handleEndereco}>
          Buscar endereço
        </Button>

        {carregando && <ActivityIndicator style={{ marginTop: 16 }} />}

        <ResultadoCard resultado={resultado} />

        {coords && (
          <Card style={styles.cardLocal}>
            <Card.Title title="Sua localização" left={(props) => <Avatar.Icon {...props} icon="map-marker" />} />
            <Card.Content>
              <Linha rotulo="Latitude" valor={coords.latitude.toFixed(6)} />
              <Linha rotulo="Longitude" valor={coords.longitude.toFixed(6)} />
              <Linha rotulo="Precisão" valor={`± ${Math.round(coords.accuracy)} m`} />
              <Linha rotulo="Horário" valor={new Date(localizacao.timestamp).toLocaleTimeString('pt-BR')} />
              {assinatura && <Linha rotulo="Atualizações" valor={String(atualizacoes)} />}
              {endereco && <Linha rotulo="Endereço" valor={endereco} />}
            </Card.Content>
            <Card.Actions>
              <Button icon="map" onPress={abrirNoMapa}>Ver no mapa</Button>
            </Card.Actions>
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

function Linha({ rotulo, valor }) {
  return (
    <>
      <View style={styles.linha}>
        <Text variant="labelLarge" style={{ color: 'gray' }}>{rotulo}</Text>
        <Text variant="bodyLarge" style={styles.valor}>{valor}</Text>
      </View>
      <Divider />
    </>
  );
}

// Converte os erros do navegador/expo em mensagens amigáveis
function mensagemDeErro(erro) {
  if (erro?.code === 'E_NO_GEOCODER') {
    return 'Buscar endereço (reverseGeocodeAsync) não está disponível no navegador, só no Android e no iOS.';
  }
  // Códigos da Geolocation API: 1 = negada, 2 = indisponível, 3 = tempo esgotado
  if (erro?.code === 1) return 'Permissão de localização negada pelo navegador.';
  if (erro?.code === 2) return 'Não foi possível descobrir sua posição. Verifique o GPS/Wi-Fi e tente de novo.';
  if (erro?.code === 3) return 'Demorou demais para obter a localização. Tente novamente.';
  return 'Erro ao acessar a localização: ' + (erro?.message ?? 'erro desconhecido');
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F5FF' },
  conteudo: { padding: 16, paddingBottom: 40, width: '100%', maxWidth: 600, alignSelf: 'center' },
  cardTopo: { backgroundColor: '#E7E0FF', marginBottom: 8 },
  botao: { marginTop: 10 },
  cardLocal: { marginTop: 16 },
  linha: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, gap: 12 },
  valor: { fontWeight: 'bold', flexShrink: 1, textAlign: 'right' },
});
