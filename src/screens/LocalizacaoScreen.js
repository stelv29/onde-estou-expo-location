import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { Linking, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Divider, Icon, SegmentedButtons, Text, TouchableRipple } from 'react-native-paper';
import Cabecalho from '../components/Cabecalho';
import CompartilharDialogo from '../components/CompartilharDialogo';
import EditorAvatar from '../components/EditorAvatar';
import LocaisSalvos, { DialogoNovoLocal } from '../components/LocaisSalvos';
import { carregarAvatar, carregarLocais, salvarAvatar, salvarLocais } from '../storage/armazenamento';
import Estatisticas from '../components/Estatisticas';
import MapaPreview from '../components/MapaPreview';
import ResultadoCard from '../components/ResultadoCard';
import {
  direcaoEntre,
  distanciaEntre,
  formatarDistancia,
  nomeDirecao,
  paraGMS,
  qualidadeSinal,
} from '../utils/geo';

export default function LocalizacaoScreen() {
  // Hook do expo-location: guarda o status da permissão e a função para pedir
  const [permissao, pedirPermissao] = Location.useForegroundPermissions();

  const [localizacao, setLocalizacao] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [formato, setFormato] = useState('decimal');

  // Acompanhamento em tempo real
  const [assinatura, setAssinatura] = useState(null);
  const [atualizacoes, setAtualizacoes] = useState(0);
  const [rastro, setRastro] = useState([]);
  const [distanciaPercorrida, setDistanciaPercorrida] = useState(0);
  const ultimoPonto = useRef(null);

  const [endereco, setEndereco] = useState(null);

  // Avatar que anda no mapa
  const [avatar, setAvatar] = useState(null);
  const [editorAberto, setEditorAberto] = useState(false);
  const [andando, setAndando] = useState(false);
  const [direcaoMovimento, setDirecaoMovimento] = useState(null);
  const [bussola, setBussola] = useState(null);
  const timerParado = useRef(null);

  // Vários lugares salvos
  const [locais, setLocais] = useState([]);
  const [destinoId, setDestinoId] = useState(null);
  const [dialogoLocal, setDialogoLocal] = useState(false);

  const [compartilhando, setCompartilhando] = useState(false);

  // Carrega o avatar e os lugares guardados no aparelho
  useEffect(() => {
    carregarAvatar().then(setAvatar);
    carregarLocais().then(setLocais);
  }, []);

  // Para de acompanhar a posição quando a tela é desmontada
  useEffect(() => {
    return () => assinatura?.remove();
  }, [assinatura]);

  useEffect(() => () => clearTimeout(timerParado.current), []);

  // Bússola do celular (watchHeadingAsync). Não existe na Web: lá a direção
  // vem do movimento da pessoa.
  useEffect(() => {
    if (Platform.OS === 'web' || !permissao?.granted) return;
    let assinaturaBussola = null;
    let ativo = true;
    Location.watchHeadingAsync((leitura) => {
      const graus = leitura.trueHeading >= 0 ? leitura.trueHeading : leitura.magHeading;
      // Só atualiza quando muda pelo menos 3°, para a seta não ficar tremendo
      setBussola((anterior) => (anterior == null || Math.abs(anterior - graus) >= 3 ? Math.round(graus) : anterior));
    })
      .then((nova) => (ativo ? (assinaturaBussola = nova) : nova.remove()))
      .catch(() => setBussola(null));
    return () => {
      ativo = false;
      assinaturaBussola?.remove();
    };
  }, [permissao?.granted]);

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
        // Na Web o expo-location reaproveita a última posição (maximumAge: Infinity).
        // Com 0 o navegador sempre busca uma posição nova.
        maximumAge: 0,
      });
      // Se a pessoa andou desde a última leitura, descobre para onde ela foi
      if (localizacao) {
        const antes = { latitude: localizacao.coords.latitude, longitude: localizacao.coords.longitude };
        const agora = { latitude: posicao.coords.latitude, longitude: posicao.coords.longitude };
        if (distanciaEntre(antes, agora) > 3) setDirecaoMovimento(direcaoEntre(antes, agora));
      }
      setLocalizacao(posicao);
      setEndereco(null);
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
      setAndando(false);
      setResultado({
        tipo: 'aviso',
        mensagem: `Acompanhamento parado depois de ${atualizacoes} atualização(ões). Distância percorrida: ${formatarDistancia(distanciaPercorrida)}.`,
      });
      return;
    }

    setResultado(null);
    try {
      const pode = await garantirPermissao();
      if (!pode) return;

      setAtualizacoes(0);
      setRastro([]);
      setDistanciaPercorrida(0);
      ultimoPonto.current = null;

      const nova = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 2000, distanceInterval: 0 },
        (posicao) => {
          const ponto = { latitude: posicao.coords.latitude, longitude: posicao.coords.longitude };
          if (ultimoPonto.current) {
            const trecho = distanciaEntre(ultimoPonto.current, ponto);
            setDistanciaPercorrida((total) => total + trecho);
            // Se andou, o avatar "anda" e vira para a direção do movimento
            if (trecho > 1) {
              setDirecaoMovimento(direcaoEntre(ultimoPonto.current, ponto));
              setAndando(true);
              clearTimeout(timerParado.current);
              timerParado.current = setTimeout(() => setAndando(false), 4000);
            }
          }
          ultimoPonto.current = ponto;
          setLocalizacao(posicao);
          setRastro((anterior) => [...anterior, ponto].slice(-60));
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

  // Diferencial — guardar o ponto atual com nome e ícone (fica salvo no aparelho)
  function handleSalvarLocal({ nome, icone }) {
    const novo = {
      id: String(Date.now()),
      nome,
      icone,
      latitude: localizacao.coords.latitude,
      longitude: localizacao.coords.longitude,
      horario: new Date(localizacao.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };
    const lista = [novo, ...locais];
    setLocais(lista);
    salvarLocais(lista);
    setDestinoId(novo.id);
    setDialogoLocal(false);
    setResultado({ tipo: 'sucesso', mensagem: `"${nome}" salvo! Agora o app mostra a distância e a direção até ele.` });
  }

  function handleRemoverLocal(id) {
    const lista = locais.filter((l) => l.id !== id);
    setLocais(lista);
    salvarLocais(lista);
    if (destinoId === id) setDestinoId(null);
  }

  function handleSalvarAvatar(novo) {
    setAvatar(novo);
    salvarAvatar(novo);
    setEditorAberto(false);
    setResultado({ tipo: 'sucesso', mensagem: `Avatar ${novo.nome ? `de ${novo.nome} ` : ''}criado! Ele aparece no mapa e anda com você.` });
  }

  function abrirNoMapa() {
    const { latitude, longitude } = localizacao.coords;
    Linking.openURL(`https://www.google.com/maps?q=${latitude},${longitude}`);
  }

  const coords = localizacao?.coords;
  const sinal = coords ? qualidadeSinal(coords.accuracy) : null;
  const pontoAtual = coords ? { latitude: coords.latitude, longitude: coords.longitude } : null;
  // Direção para onde a pessoa está virada/indo, na ordem de confiança:
  // bússola do celular > direção informada pelo GPS > direção do último movimento
  let direcaoAtual = null;
  if (bussola != null) direcaoAtual = { graus: bussola, fonte: 'bússola' };
  else if (coords?.heading != null && coords.heading >= 0 && (coords.speed ?? 0) > 0.5) direcaoAtual = { graus: coords.heading, fonte: 'GPS' };
  else if (direcaoMovimento != null) direcaoAtual = { graus: direcaoMovimento, fonte: 'movimento' };

  const destino = locais.find((l) => l.id === destinoId);
  const ateSalvo =
    destino && pontoAtual
      ? { distancia: distanciaEntre(pontoAtual, destino), direcao: direcaoEntre(pontoAtual, destino) }
      : null;

  const latitudeTexto = coords && (formato === 'decimal' ? coords.latitude.toFixed(6) : paraGMS(coords.latitude, true));
  const longitudeTexto = coords && (formato === 'decimal' ? coords.longitude.toFixed(6) : paraGMS(coords.longitude, false));
  const velocidade = coords?.speed != null && coords.speed >= 0 ? `${(coords.speed * 3.6).toFixed(1).replace('.', ',')} km/h` : '—';

  return (
    <View style={styles.container}>
      <Cabecalho permissao={permissao} sinal={sinal} avatar={avatar} aoEditarAvatar={() => setEditorAberto(true)} />

      <ScrollView contentContainerStyle={styles.conteudo}>
        <Card style={styles.cardAcoes}>
          <Card.Content>
            <Button
              mode="contained"
              icon="crosshairs-gps"
              contentStyle={styles.botaoConteudo}
              onPress={handleObterLocalizacao}
              disabled={carregando}
            >
              Obter minha localização
            </Button>

            <View style={styles.linhaBotoes}>
              <Button
                mode={assinatura ? 'contained' : 'contained-tonal'}
                buttonColor={assinatura ? '#E5484D' : '#C8F5EA'}
                textColor={assinatura ? 'white' : '#00664F'}
                icon={assinatura ? 'stop' : 'map-marker-path'}
                style={{ flex: 1 }}
                contentStyle={styles.botaoConteudo}
                onPress={handleAcompanhar}
              >
                {assinatura ? 'Parar acompanhamento' : 'Acompanhar em tempo real'}
              </Button>
            </View>

            <Button mode="outlined" icon="home-search" style={styles.botao} contentStyle={styles.botaoConteudo} onPress={handleEndereco}>
              Buscar endereço
            </Button>
          </Card.Content>
        </Card>

        {carregando && <ActivityIndicator style={{ marginTop: 16 }} />}

        <ResultadoCard resultado={resultado} />

        {!coords && !carregando && (
          <View style={styles.vazio}>
            <View style={styles.vazioIcone}>
              <Icon source="map-search-outline" size={44} color="#5B3FD9" />
            </View>
            <Text variant="titleMedium" style={styles.vazioTitulo}>Vamos descobrir onde você está?</Text>
            <Text variant="bodyMedium" style={styles.vazioTexto}>
              Toque em "Obter minha localização" e permita o acesso quando o navegador perguntar.
            </Text>
          </View>
        )}

        {coords && (
          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.tituloCard}>
                <Text variant="titleMedium" style={styles.tituloTexto}>Sua localização</Text>
                {assinatura && (
                  <View style={styles.aoVivo}>
                    <View style={styles.aoVivoPonto} />
                    <Text variant="labelSmall" style={{ color: '#E5484D', fontWeight: 'bold' }}>AO VIVO</Text>
                  </View>
                )}
              </View>

              <MapaPreview
                posicao={pontoAtual}
                precisao={coords.accuracy}
                rastro={assinatura ? rastro : []}
                locais={locais}
                destinoId={destinoId}
                avatar={avatar}
                andando={andando}
                direcao={direcaoAtual?.graus ?? null}
              />

              {assinatura && (
                <Estatisticas
                  itens={[
                    { icone: 'counter', valor: String(atualizacoes), rotulo: 'Atualizações' },
                    { icone: 'map-marker-distance', valor: formatarDistancia(distanciaPercorrida), rotulo: 'Percorrido' },
                    { icone: 'speedometer', valor: velocidade, rotulo: 'Velocidade' },
                  ]}
                />
              )}

              <SegmentedButtons
                value={formato}
                onValueChange={setFormato}
                density="small"
                style={styles.formato}
                buttons={[
                  { value: 'decimal', label: 'Decimal' },
                  { value: 'gms', label: 'Graus° min\' seg"' },
                ]}
              />

              <Linha icone="latitude" rotulo="Latitude" valor={latitudeTexto} />
              <Linha icone="longitude" rotulo="Longitude" valor={longitudeTexto} />
              <Linha
                icone="compass-outline"
                rotulo="Direção"
                valor={
                  direcaoAtual
                    ? `${primeiraMaiuscula(nomeDirecao(direcaoAtual.graus))} (${Math.round(direcaoAtual.graus)}°) · ${direcaoAtual.fonte}`
                    : Platform.OS === 'web'
                      ? 'Ande alguns passos para descobrir'
                      : 'Procurando a bússola...'
                }
              />
              <Linha icone="target" rotulo="Precisão" valor={`± ${Math.round(coords.accuracy)} m`} cor={sinal.cor} />
              <Linha icone="clock-outline" rotulo="Horário" valor={new Date(localizacao.timestamp).toLocaleTimeString('pt-BR')} />
              {endereco && <Linha icone="home-map-marker" rotulo="Endereço" valor={endereco} />}
            </Card.Content>
            <View style={styles.acoesLocal}>
              <Acao icone="flag-variant" rotulo="Salvar este local" cor="#5B3FD9" fundo="#F1EDFF" onPress={() => setDialogoLocal(true)} />
              <Acao icone="share-variant" rotulo="Compartilhar" cor="white" fundo="#00A389" onPress={() => setCompartilhando(true)} />
              <Acao icone="google-maps" rotulo="Ver no mapa" cor="#00664F" fundo="#C8F5EA" onPress={abrirNoMapa} />
            </View>
          </Card>
        )}

        {ateSalvo && (
          <Card style={styles.card}>
            <Card.Content style={styles.salvoConteudo}>
              <View style={styles.bussola}>
                <View style={{ transform: [{ rotate: `${ateSalvo.direcao}deg` }] }}>
                  <Icon source="navigation" size={34} color="#E5484D" />
                </View>
                <Text style={styles.bussolaN}>N</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="labelLarge" style={{ color: 'gray' }}>Indo para: {destino.nome} (salvo às {destino.horario})</Text>
                <Text variant="headlineSmall" style={styles.salvoDistancia}>{formatarDistancia(ateSalvo.distancia)}</Text>
                <Text variant="bodyMedium">
                  {ateSalvo.distancia < 5 ? 'Você está no local salvo 🎉' : `Siga para o ${nomeDirecao(ateSalvo.direcao)} (${Math.round(ateSalvo.direcao)}°)`}
                </Text>
              </View>
            </Card.Content>
            <Card.Actions>
              <Button icon="close" onPress={() => setDestinoId(null)}>Parar navegação</Button>
            </Card.Actions>
          </Card>
        )}

        <LocaisSalvos
          locais={locais}
          pontoAtual={pontoAtual}
          destinoId={destinoId}
          aoEscolherDestino={setDestinoId}
          aoRemover={handleRemoverLocal}
        />

        <Text variant="labelSmall" style={styles.rodape}>
          Desenvolvimento de Aplicativos Móveis Avançado · IF Goiano – Campus Trindade
        </Text>
      </ScrollView>

      <EditorAvatar visivel={editorAberto} avatarAtual={avatar} aoFechar={() => setEditorAberto(false)} aoSalvar={handleSalvarAvatar} />
      <DialogoNovoLocal visivel={dialogoLocal} aoFechar={() => setDialogoLocal(false)} aoSalvar={handleSalvarLocal} />
      <CompartilharDialogo
        visivel={compartilhando}
        coords={coords}
        nome={avatar?.nome}
        aoFechar={() => setCompartilhando(false)}
        aoResultado={setResultado}
      />
    </View>
  );
}

// Botão em forma de bloco (ícone em cima, texto embaixo)
function Acao({ icone, rotulo, cor, fundo, onPress }) {
  return (
    <TouchableRipple onPress={onPress} borderless style={[styles.acao, { backgroundColor: fundo }]} accessibilityRole="button">
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Icon source={icone} size={22} color={cor} />
        <Text variant="labelMedium" style={{ color: cor, fontWeight: 'bold', textAlign: 'center' }}>{rotulo}</Text>
      </View>
    </TouchableRipple>
  );
}

function Linha({ icone, rotulo, valor, cor }) {
  return (
    <>
      <View style={styles.linha}>
        <View style={styles.linhaRotulo}>
          <Icon source={icone} size={18} color="#8A80B8" />
          <Text variant="labelLarge" style={{ color: 'gray' }}>{rotulo}</Text>
        </View>
        <Text variant="bodyLarge" style={[styles.valor, cor && { color: cor }]}>{valor}</Text>
      </View>
      <Divider />
    </>
  );
}

const primeiraMaiuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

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
  cardAcoes: { marginTop: -8, backgroundColor: 'white' },
  botaoConteudo: { paddingVertical: 4 },
  linhaBotoes: { flexDirection: 'row', gap: 10, marginTop: 10 },
  botao: { marginTop: 10 },
  card: { marginTop: 16, backgroundColor: 'white' },
  tituloCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  tituloTexto: { fontWeight: 'bold', color: '#2B1F66' },
  aoVivo: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFE0E1', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  aoVivoPonto: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E5484D' },
  formato: { marginTop: 14, marginBottom: 4 },
  linha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, gap: 12 },
  linhaRotulo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  valor: { fontWeight: 'bold', flexShrink: 1, textAlign: 'right', color: '#2B1F66' },
  vazio: { alignItems: 'center', marginTop: 28, paddingHorizontal: 24 },
  vazioIcone: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#E7E0FF', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  vazioTitulo: { fontWeight: 'bold', color: '#2B1F66', textAlign: 'center' },
  vazioTexto: { color: 'gray', textAlign: 'center', marginTop: 6 },
  salvoConteudo: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  bussola: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: '#E7E0FF', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FBFAFF' },
  bussolaN: { position: 'absolute', top: 2, fontSize: 10, fontWeight: 'bold', color: '#8A80B8' },
  salvoDistancia: { fontWeight: 'bold', color: '#2B1F66' },
  acoesLocal: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 16, paddingTop: 4 },
  acao: { flex: 1, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 4 },
  rodape: { textAlign: 'center', color: '#A39BC9', marginTop: 24 },
});
