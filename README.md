# Onde Estou? — expo-location

**Aluna:** Stéphany Lima Vital  
**Disciplina:** Desenvolvimento de Aplicativos Móveis — Prof. Renato de Sousa Gomide  
**Atividade:** Recursos do dispositivo com o Expo SDK

---

## Parte 1 — Pesquisa sobre o módulo

### 1. Identificação

| Item | Informação |
|---|---|
| Nome | **expo-location** |
| Documentação oficial | https://docs.expo.dev/versions/latest/sdk/location/ |
| Página no npm | https://www.npmjs.com/package/expo-location |
| Versão usada | `~58.0.24` (compatível com o Expo SDK 58 do projeto) |
| Comando de instalação | `npx expo install expo-location` |

### 2. Recurso do dispositivo acessado

O `expo-location` dá acesso à **localização do dispositivo** (latitude, longitude, altitude, precisão, velocidade e direção). No celular a posição vem do GPS, do Wi-Fi e das redes móveis; no computador o navegador costuma estimar a posição pelo Wi-Fi ou pelo IP.

**Exemplos de uso em aplicativos reais:**
- **Uber / 99:** pegar o ponto de partida do passageiro e acompanhar o motorista em tempo real.
- **iFood:** sugerir o endereço de entrega e mostrar restaurantes próximos.
- **Google Maps / Waze:** navegação passo a passo, que atualiza a posição o tempo todo.
- **Strava:** registrar o percurso de uma corrida ou pedalada.
- **Apps de clima:** mostrar a previsão da cidade onde a pessoa está.

### 3. Plataformas suportadas e limitações na Web

Pela tabela *Platform Compatibility* da documentação, o módulo funciona em **Android, iOS e Web**.

**API do navegador usada por baixo:** na Web o Expo usa a **[Geolocation API](https://developer.mozilla.org/pt-BR/docs/Web/API/Geolocation_API)** (`navigator.geolocation.getCurrentPosition` e `watchPosition`) e a **[Permissions API](https://developer.mozilla.org/en-US/docs/Web/API/Permissions_API)** (`navigator.permissions.query({ name: 'geolocation' })`) para saber o status da permissão. Confirmei isso lendo o arquivo `node_modules/expo-location/build/ExpoLocation.web.js`.

**O que não funciona ou funciona diferente no navegador:**

| Recurso | Na Web |
|---|---|
| `reverseGeocodeAsync` / `geocodeAsync` (endereço ↔ coordenadas) | **Não funciona.** Desde o SDK 49 a função só mostra um aviso e devolve uma lista vazia `[]`. |
| `getHeadingAsync` / `watchHeadingAsync` (bússola) | Não suportado. |
| Localização em segundo plano (`requestBackgroundPermissionsAsync`, `startLocationUpdatesAsync`) e *geofencing* | Não suportado (precisa do `expo-task-manager`, que é só nativo). |
| `getLastKnownPositionAsync` | Só devolve a última posição obtida **na mesma sessão** (fica em memória), não a do sistema. |
| `canAskAgain` | Sempre `true`. Se o usuário bloquear, o navegador não pergunta de novo: é preciso liberar no cadeado da barra de endereço. |
| Contexto seguro | Só funciona em **HTTPS** ou **localhost**. Pelo IP da máquina (`http://192.168.x.x`) o navegador bloqueia. |
| Precisão | No computador, sem GPS, a precisão costuma ser de dezenas a milhares de metros. |

### 4. Permissões necessárias

| Plataforma | Permissão |
|---|---|
| Android | `ACCESS_COARSE_LOCATION` (aproximada) e `ACCESS_FINE_LOCATION` (precisa) |
| iOS | `NSLocationWhenInUseUsageDescription` no `Info.plist` (texto que explica o motivo) |
| Web | Permissão de **Localização** do site, pedida pelo próprio navegador |

**Como pedir:**
- `Location.requestForegroundPermissionsAsync()` — mostra a janela do sistema/navegador pedindo acesso.
- `Location.getForegroundPermissionsAsync()` — só consulta o status, sem perguntar.
- Hook `Location.useForegroundPermissions()` — devolve `[status, pedirPermissao, consultarPermissao]` e atualiza o componente quando o status muda. **É o que uso no app.**

**Quando o usuário nega:** a função devolve `{ status: 'denied', granted: false }` e não lança erro. Se o app chamar `getCurrentPositionAsync` mesmo assim, a promessa é rejeitada (na Web com o erro `GeolocationPositionError` de código `1 — PERMISSION_DENIED`). Por isso o app confere o `status` antes e mostra uma mensagem explicando como liberar o acesso.

### 5. Principais métodos, hooks e eventos

| Método / hook | Parâmetros | Retorno | Descrição |
|---|---|---|---|
| `useForegroundPermissions()` | — | `[LocationPermissionResponse \| null, request(), get()]` | Hook que guarda o status da permissão e dá a função para pedi-la. |
| `requestForegroundPermissionsAsync()` | — | `Promise<LocationPermissionResponse>` (`status`, `granted`, `canAskAgain`, `expires`) | Pede a permissão de localização com o app aberto. |
| `getCurrentPositionAsync(options)` | `{ accuracy }` — `Accuracy.Lowest` a `Accuracy.BestForNavigation` | `Promise<LocationObject>` com `coords` (`latitude`, `longitude`, `altitude`, `accuracy`, `speed`, `heading`) e `timestamp` | Obtém a posição atual uma vez. |
| `watchPositionAsync(options, callback, errorHandler?)` | `{ accuracy, timeInterval, distanceInterval }` e uma função chamada a cada nova posição | `Promise<LocationSubscription>` — objeto com `remove()` para parar | Acompanha a posição em tempo real (evento de mudança de localização). |
| `hasServicesEnabledAsync()` | — | `Promise<boolean>` | Diz se o serviço de localização está ligado (na Web, se o navegador tem `navigator.geolocation`). |
| `reverseGeocodeAsync(location)` | `{ latitude, longitude }` | `Promise<LocationGeocodedAddress[]>` (`street`, `city`, `region`, `country`...) | Converte coordenadas em endereço. Só Android/iOS. |
| `watchHeadingAsync(callback)` | função que recebe `{ trueHeading, magHeading, accuracy }` | `Promise<LocationSubscription>` | Lê a bússola do aparelho (para onde ele está apontado). Só Android/iOS. |

**Fontes:** [Documentação do expo-location](https://docs.expo.dev/versions/latest/sdk/location/) · [npm expo-location](https://www.npmjs.com/package/expo-location) · [MDN — Geolocation API](https://developer.mozilla.org/pt-BR/docs/Web/API/Geolocation_API) · [MDN — GeolocationPositionError](https://developer.mozilla.org/en-US/docs/Web/API/GeolocationPositionError) · [MDN — Permissions API](https://developer.mozilla.org/en-US/docs/Web/API/Permissions_API) · [MDN — Contextos seguros](https://developer.mozilla.org/pt-BR/docs/Web/Security/Secure_Contexts)

---

## Parte 2 — Casos de teste

### CT01 – Obter a localização atual (cenário normal)

| Campo | Descrição |
|---|---|
| Identificador e título | CT01 – Obter a localização atual |
| Objetivo | Verificar se o app pede a permissão e mostra a latitude, a longitude e a precisão da posição atual. |
| Pré-condições | App executando com `npm run web` no Google Chrome em `http://localhost:8081`; permissão de localização concedida (ou ainda não solicitada). |
| Passos | 1) Clicar em "Obter minha localização".<br>2) Se o Chrome perguntar, clicar em "Permitir".<br>3) Observar o card "Sua localização". |
| Dados de entrada | Nenhum (a posição vem do navegador). No teste: latitude -16,6799 e longitude -49,2550 (Praça Cívica, Goiânia — um lugar público, usado só para simular). |
| Resultado esperado | O chip do cabeçalho muda para "Permissão concedida", aparece a mensagem "Localização obtida com sucesso!" e o card "Sua localização" mostra o mapa com a posição, a latitude, a longitude, a precisão e o horário. |
| Resultado obtido | O chip mudou para "Permissão concedida", a mensagem de sucesso apareceu e o card mostrou o mapa centralizado na posição, latitude -16.679900, longitude -49.255000 e precisão ± 20 m (sinal "excelente"). Captura: `screenshots/02-ct01-localizacao-obtida.png`. |
| Situação | **Aprovado** |

### CT02 – Permissão de localização negada (cenário de exceção)

| Campo | Descrição |
|---|---|
| Identificador e título | CT02 – Permissão de localização negada |
| Objetivo | Verificar se o app mostra uma mensagem amigável, sem travar, quando o usuário bloqueia a localização. |
| Pré-condições | App executando com `npm run web` no Chrome; localização **bloqueada** para o site (cadeado da barra de endereço › Localização › Bloquear). |
| Passos | 1) Recarregar a página.<br>2) Clicar em "Obter minha localização". |
| Dados de entrada | Permissão do navegador = "Bloquear". |
| Resultado esperado | O chip do cabeçalho mostra "Permissão negada" e aparece a mensagem de erro explicando como liberar a localização. Nenhuma coordenada é mostrada e o app continua funcionando. |
| Resultado obtido | O chip ficou vermelho com "Permissão negada" e apareceu: "Permissão de localização negada. Para usar o app, clique no cadeado ao lado do endereço do site, permita a 'Localização' e recarregue a página." O app não travou. Captura: `screenshots/03-ct02-permissao-negada.png`. |
| Situação | **Aprovado** |

### CT03 – Acompanhar a posição em tempo real (cenário normal)

| Campo | Descrição |
|---|---|
| Identificador e título | CT03 – Acompanhar a posição em tempo real |
| Objetivo | Verificar se o `watchPositionAsync` atualiza as coordenadas na tela quando a posição muda e se o acompanhamento para ao clicar no botão. |
| Pré-condições | App executando com `npm run web` no Chrome; permissão concedida. Para simular o movimento no computador: DevTools (F12) › menu ⋮ › More tools › **Sensors** › Location. |
| Passos | 1) Clicar em "Acompanhar em tempo real".<br>2) Mudar a localização (andar com o celular ou trocar as coordenadas em Sensors) três vezes.<br>3) Clicar em "Parar acompanhamento". |
| Dados de entrada | Posições: (-16,6799; -49,2550) → (-16,6795; -49,2547) → (-16,6791; -49,2544) → (-16,6787; -49,2541). |
| Resultado esperado | Aparece a etiqueta "AO VIVO", o contador "Atualizações" e a distância "Percorrido" aumentam, a latitude/longitude mudam a cada nova posição e o rastro aparece no mapa. Ao parar, aparece a mensagem "Acompanhamento parado depois de N atualização(ões). Distância percorrida: X m." |
| Resultado obtido | O contador chegou a 4 atualizações, a distância percorrida a 164 m, o rastro apareceu no mapa e o card mostrou a última posição (-16.678700; -49.254100) com a direção "Nordeste (36°) · movimento". Ao clicar em "Parar acompanhamento" apareceu "Acompanhamento parado depois de 4 atualização(ões). Distância percorrida: 164 m." Capturas: `screenshots/04-ct03-acompanhando.png` e `screenshots/04b-ct03-parado.png`. |
| Situação | **Aprovado** |

### CT04 – Buscar endereço no navegador (cenário de exceção: recurso indisponível)

| Campo | Descrição |
|---|---|
| Identificador e título | CT04 – Buscar endereço (reverseGeocodeAsync) na Web |
| Objetivo | Verificar se o app avisa que a conversão de coordenadas em endereço não existe na Web, em vez de travar. |
| Pré-condições | App executando com `npm run web` no Chrome; localização já obtida (CT01). |
| Passos | 1) Clicar em "Obter minha localização".<br>2) Clicar em "Buscar endereço". |
| Dados de entrada | Coordenadas obtidas no passo 1 (-16,6799; -49,2550). |
| Resultado esperado | Aparece um aviso (laranja) dizendo que buscar endereço não está disponível no navegador, só no Android e no iOS. As coordenadas continuam na tela. |
| Resultado obtido | O `reverseGeocodeAsync` devolveu uma lista vazia e o app mostrou: "Não foi possível encontrar o endereço. Buscar endereço (reverseGeocodeAsync) não está disponível no navegador, só no Android e no iOS." Captura: `screenshots/05-ct04-endereco-indisponivel-web.png`. |
| Situação | **Aprovado** |

> **Observação:** se o botão "Buscar endereço" for clicado antes de obter a localização, o app mostra "Primeiro obtenha a localização para depois buscar o endereço." (entrada vazia).

---

## Parte 3 — Aplicativo

**Onde Estou?** é um app de uma tela que mostra a sua localização num mapa, acompanha a posição em tempo real e trata permissão negada e recurso indisponível. Além do que a atividade pede, ele tem um avatar personalizável que anda no mapa, lugares salvos com distância e direção, e compartilhamento da localização.

### Como executar

Requisitos: [Node.js](https://nodejs.org/) na versão LTS e o Google Chrome.

```bash
git clone https://github.com/stelv29/onde-estou-expo-location.git
cd onde-estou-expo-location
npm install
npm run web
```

1. Abra **http://localhost:8081** no **Google Chrome**. Não use o IP da máquina (ex.: `http://192.168.0.10:8081`), porque o navegador só libera a localização em contexto seguro (HTTPS ou localhost).
2. Clique em **"Obter minha localização"** e, quando o Chrome perguntar, clique em **"Permitir"**.
3. Para simular movimento no computador (CT03 e avatar andando): DevTools (F12) › menu ⋮ › More tools › **Sensors** › Location, e troque as coordenadas com o "Acompanhar em tempo real" ligado.

Para testar no celular: `npx expo start` e ler o QR Code com o app **Expo Go**. No celular também funcionam a bússola e a busca de endereço.

### Como executar cada caso de teste

| Caso | O que fazer no app |
|---|---|
| CT01 | Clicar em "Obter minha localização" e permitir. |
| CT02 | Bloquear a localização no cadeado da barra de endereço, recarregar e clicar em "Obter minha localização". |
| CT03 | Clicar em "Acompanhar em tempo real", mudar a posição (andando ou em Sensors) e depois clicar em "Parar acompanhamento". |
| CT04 | Obter a localização e clicar em "Buscar endereço". |

### Funcionalidades

**Pedidas na atividade**
- Pedir a permissão de localização e mostrar o status no cabeçalho ("Permissão concedida", "negada" ou "não solicitada").
- Obter a localização atual, com mapa, latitude, longitude, precisão e horário.
- Acompanhar a posição em tempo real, com contador de atualizações, distância percorrida, velocidade e rastro no mapa.
- Mensagens amigáveis para permissão negada, serviço indisponível, tempo esgotado e busca de endereço sem suporte na Web.

**Diferenciais**
- **Mapa dentro do app**, montado com as imagens do OpenStreetMap (sem chave de API), com zoom, círculo de precisão e pino pulsando.
- **Avatar personalizável** (apelido, pele, cabelo, roupa e acessório). Ele substitui o pino no mapa, pula e balança quando você anda e vira para o lado do movimento.
- **Seta de direção** num anel nos pés do avatar. No celular ela segue a bússola (`watchHeadingAsync`); no navegador, que não tem bússola, segue a direção do último movimento. O card mostra a direção por escrito, ex.: "Nordeste (36°) · movimento".
- **Medidor de sinal** (Excelente, Boa ou Aproximada), calculado a partir da precisão devolvida pelo expo-location.
- **Vários lugares salvos**, com nome e ícone (Casa, Escola, Carro...). O app mostra a distância e a direção até cada um, e o lugar escolhido como destino ganha uma bússola: "Siga para o sul, 214 m".
- **Compartilhar a localização** pelo WhatsApp ou pelo menu de compartilhar do aparelho (no computador sem esse menu, o app copia a mensagem).
- **Coordenadas em decimal ou em graus, minutos e segundos.**
- O avatar e os lugares ficam **guardados no aparelho** (AsyncStorage, que na Web usa o `localStorage`), mesmo depois de fechar o app.
- **Correção de um comportamento do expo-location na Web:** por padrão ele usa `maximumAge: Infinity`, então clicar de novo em "Obter minha localização" devolvia a posição antiga. O app passa `maximumAge: 0` para sempre buscar uma posição nova.

### Recursos do expo-location usados no código

| Método / hook | Onde | Para quê |
|---|---|---|
| `useForegroundPermissions()` | `src/screens/LocalizacaoScreen.js` | Guardar o status da permissão (chip do cabeçalho) e pedir a permissão. |
| `hasServicesEnabledAsync()` | `garantirPermissao()` | Conferir se o aparelho/navegador tem serviço de localização. |
| `getCurrentPositionAsync()` | `handleObterLocalizacao()` | CT01 e CT02. |
| `watchPositionAsync()` + `remove()` | `handleAcompanhar()` | CT03, rastro, distância percorrida e avatar andando. |
| `reverseGeocodeAsync()` | `handleEndereco()` | CT04. |
| `watchHeadingAsync()` | `useEffect` da bússola | Seta de direção no celular (não é chamada na Web). |

**Tratamento de erros:** todas as chamadas ficam em `try/catch`, e antes de pegar a posição o app confere o `status` da permissão. A função `mensagemDeErro()` traduz os códigos da Geolocation API (1 = negada, 2 = posição indisponível, 3 = tempo esgotado) em mensagens amigáveis, mostradas na tela com `useState`.

### Tecnologias

- [Expo SDK 58](https://docs.expo.dev/) e React Native, rodando na Web com `react-native-web`
- [`expo-location`](https://docs.expo.dev/versions/latest/sdk/location/), o módulo pesquisado
- [React Native Paper](https://callstack.github.io/react-native-paper/) para os componentes visuais
- [`@react-native-async-storage/async-storage`](https://react-native-async-storage.github.io/async-storage/) para guardar o avatar e os lugares
- Imagens do mapa do [OpenStreetMap](https://www.openstreetmap.org/copyright) (© colaboradores do OpenStreetMap)

### Estrutura de pastas

```
App.js                        # Providers (área segura e tema) e a tela
src/
├── screens/
│   └── LocalizacaoScreen.js  # Tela única: usa o expo-location e junta tudo
├── components/
│   ├── Cabecalho.js          # Título, status da permissão, sinal e botão do avatar
│   ├── MapaPreview.js        # Mapa do OpenStreetMap com avatar, rastro e lugares
│   ├── Avatar.js             # Desenho do avatar (só com Views)
│   ├── AvatarAnimado.js      # Animação de andar e seta de direção
│   ├── EditorAvatar.js       # Janela para criar o avatar
│   ├── LocaisSalvos.js       # Lista de lugares e janela para salvar um lugar
│   ├── CompartilharDialogo.js# Compartilhar pelo WhatsApp ou outros apps
│   ├── Estatisticas.js       # Atualizações, distância percorrida e velocidade
│   └── ResultadoCard.js      # Mensagem de sucesso, erro ou aviso
├── storage/
│   └── armazenamento.js      # Salvar e ler dados no aparelho
├── theme/
│   └── tema.js               # Cores do app
└── utils/
    └── geo.js                # Distância, direção, graus/min/seg e contas do mapa
```

### Capturas de tela

As capturas foram feitas no Google Chrome com o app rodando em `npm run web`, todas no mesmo tamanho (420 × 1100 px de tela). Para que os testes tivessem sempre o mesmo resultado e para não expor nenhuma localização pessoal, a posição foi simulada pelo próprio Chrome (o mesmo recurso de DevTools › Sensors) num lugar público, a Praça Cívica, em Goiânia. O avatar usa o apelido "Teste".

**Casos de teste**

<table>
<tr>
<td align="center" width="33%"><img src="screenshots/01-tela-inicial.png" width="250" alt="Tela inicial"><br><sub>Tela inicial</sub></td>
<td align="center" width="33%"><img src="screenshots/02-ct01-localizacao-obtida.png" width="250" alt="CT01 – Localização obtida"><br><sub>CT01 – Localização obtida</sub></td>
<td align="center" width="33%"><img src="screenshots/03-ct02-permissao-negada.png" width="250" alt="CT02 – Permissão negada"><br><sub>CT02 – Permissão negada</sub></td>
</tr>
<tr>
<td align="center" width="33%"><img src="screenshots/04-ct03-acompanhando.png" width="250" alt="CT03 – Acompanhando ao vivo"><br><sub>CT03 – Acompanhando ao vivo</sub></td>
<td align="center" width="33%"><img src="screenshots/04b-ct03-parado.png" width="250" alt="CT03 – Acompanhamento parado"><br><sub>CT03 – Acompanhamento parado</sub></td>
<td align="center" width="33%"><img src="screenshots/05-ct04-endereco-indisponivel-web.png" width="250" alt="CT04 – Endereço indisponível na Web"><br><sub>CT04 – Endereço indisponível na Web</sub></td>
</tr>
</table>

**Diferenciais**

<table>
<tr>
<td align="center" width="33%"><img src="screenshots/07-extra-editor-avatar.png" width="250" alt="Criar avatar"><br><sub>Criar avatar</sub></td>
<td align="center" width="33%"><img src="screenshots/08-extra-avatar-andando.png" width="250" alt="Avatar andando com a seta"><br><sub>Avatar andando com a seta</sub></td>
<td align="center" width="33%"><img src="screenshots/06-extra-locais-salvos.png" width="250" alt="Lugar salvo e graus/min/seg"><br><sub>Lugar salvo e graus/min/seg</sub></td>
</tr>
<tr>
<td align="center" width="33%"><img src="screenshots/09-extra-compartilhar.png" width="250" alt="Compartilhar localização"><br><sub>Compartilhar localização</sub></td>
</tr>
</table>
