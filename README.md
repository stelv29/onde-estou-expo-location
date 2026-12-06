# Onde Estou? — expo-location

**Aluna:** Stéphany Lima Vital  
**Disciplina:** Desenvolvimento de Aplicativos Móveis Avançado — Prof. Renato de Sousa Gomide  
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
| Dados de entrada | Nenhum (a posição vem do navegador). No teste: latitude -16,6497 e longitude -49,4889 (Trindade-GO). |
| Resultado esperado | O chip muda para "concedida", aparece a mensagem "Localização obtida com sucesso!" e o card mostra latitude, longitude, precisão e horário. |
| Resultado obtido | O chip mudou para "concedida", a mensagem de sucesso apareceu e o card mostrou latitude -16.649700, longitude -49.488900 e precisão ± 20 m. Captura: `screenshots/02-ct01-localizacao-obtida.png`. |
| Situação | **Aprovado** |

### CT02 – Permissão de localização negada (cenário de exceção)

| Campo | Descrição |
|---|---|
| Identificador e título | CT02 – Permissão de localização negada |
| Objetivo | Verificar se o app mostra uma mensagem amigável, sem travar, quando o usuário bloqueia a localização. |
| Pré-condições | App executando com `npm run web` no Chrome; localização **bloqueada** para o site (cadeado da barra de endereço › Localização › Bloquear). |
| Passos | 1) Recarregar a página.<br>2) Clicar em "Obter minha localização". |
| Dados de entrada | Permissão do navegador = "Bloquear". |
| Resultado esperado | O chip mostra "negada" e aparece a mensagem de erro explicando como liberar a localização. Nenhuma coordenada é mostrada e o app continua funcionando. |
| Resultado obtido | O chip ficou vermelho com "negada" e apareceu: "Permissão de localização negada. Para usar o app, clique no cadeado ao lado do endereço do site, permita a 'Localização' e recarregue a página." O app não travou. Captura: `screenshots/03-ct02-permissao-negada.png`. |
| Situação | **Aprovado** |

### CT03 – Acompanhar a posição em tempo real (cenário normal)

| Campo | Descrição |
|---|---|
| Identificador e título | CT03 – Acompanhar a posição em tempo real |
| Objetivo | Verificar se o `watchPositionAsync` atualiza as coordenadas na tela quando a posição muda e se o acompanhamento para ao clicar no botão. |
| Pré-condições | App executando com `npm run web` no Chrome; permissão concedida. Para simular o movimento no computador: DevTools (F12) › menu ⋮ › More tools › **Sensors** › Location. |
| Passos | 1) Clicar em "Acompanhar em tempo real".<br>2) Mudar a localização (andar com o celular ou trocar as coordenadas em Sensors) três vezes.<br>3) Clicar em "Parar acompanhamento". |
| Dados de entrada | Posições: (-16,6497; -49,4889) → (-16,6493; -49,4886) → (-16,6489; -49,4883) → (-16,6485; -49,4880). |
| Resultado esperado | O contador "Atualizações" aumenta e a latitude/longitude mudam a cada nova posição. Ao parar, aparece a mensagem "Acompanhamento parado depois de N atualização(ões)". |
| Resultado obtido | O contador chegou a 4 atualizações e o card mostrou a última posição (-16.648500; -49.488000). Ao clicar em "Parar acompanhamento" apareceu "Acompanhamento parado depois de 4 atualização(ões)." Capturas: `screenshots/04-ct03-acompanhando.png` e `screenshots/04b-ct03-parado.png`. |
| Situação | **Aprovado** |

### CT04 – Buscar endereço no navegador (cenário de exceção: recurso indisponível)

| Campo | Descrição |
|---|---|
| Identificador e título | CT04 – Buscar endereço (reverseGeocodeAsync) na Web |
| Objetivo | Verificar se o app avisa que a conversão de coordenadas em endereço não existe na Web, em vez de travar. |
| Pré-condições | App executando com `npm run web` no Chrome; localização já obtida (CT01). |
| Passos | 1) Clicar em "Obter minha localização".<br>2) Clicar em "Buscar endereço". |
| Dados de entrada | Coordenadas obtidas no passo 1 (-16,6497; -49,4889). |
| Resultado esperado | Aparece um aviso (laranja) dizendo que buscar endereço não está disponível no navegador, só no Android e no iOS. As coordenadas continuam na tela. |
| Resultado obtido | O `reverseGeocodeAsync` devolveu uma lista vazia e o app mostrou: "Não foi possível encontrar o endereço. Buscar endereço (reverseGeocodeAsync) não está disponível no navegador, só no Android e no iOS." Captura: `screenshots/05-ct04-endereco-indisponivel-web.png`. |
| Situação | **Aprovado** |

> **Observação:** se o botão "Buscar endereço" for clicado antes de obter a localização, o app mostra "Primeiro obtenha a localização para depois buscar o endereço." (entrada vazia).

---

## Parte 3 — Aplicativo

**Onde Estou?** é um app de uma tela que mostra a localização atual, acompanha a posição em tempo real e trata permissão negada e recurso indisponível.

### Como executar

```bash
npm install
npm run web
```

Abra **http://localhost:8081** no **Google Chrome** (não use o IP da máquina, porque o navegador só libera a localização em contexto seguro). Para testar no celular: `npx expo start` e ler o QR Code com o Expo Go.

### Estrutura de pastas

```
App.js
src/
├── components/
│   └── ResultadoCard.js
├── screens/
│   └── LocalizacaoScreen.js
└── theme/
    └── tema.js
```

### Recursos do expo-location usados no código

| Método / hook | Onde | Para quê |
|---|---|---|
| `useForegroundPermissions()` | `src/screens/LocalizacaoScreen.js` | Guardar o status da permissão (chip "concedida/negada") e pedir a permissão. |
| `hasServicesEnabledAsync()` | `garantirPermissao()` | Conferir se o navegador tem serviço de localização. |
| `getCurrentPositionAsync()` | `handleObterLocalizacao()` | CT01 e CT02. |
| `watchPositionAsync()` + `remove()` | `handleAcompanhar()` | CT03. |
| `reverseGeocodeAsync()` | `handleEndereco()` | CT04. |

**Tratamento de erros:** todas as chamadas ficam em `try/catch`, e antes de pegar a posição o app confere o `status` da permissão. A função `mensagemDeErro()` traduz os códigos da Geolocation API (1 = negada, 2 = posição indisponível, 3 = tempo esgotado) em mensagens amigáveis, mostradas na tela com `useState`. A interface usa o React Native Paper, com o mesmo tema da atividade anterior.

### Capturas de tela

As capturas foram feitas no Google Chrome com o app rodando em `npm run web`. Para que os testes tivessem sempre o mesmo resultado, a posição foi simulada pelo próprio Chrome (o mesmo recurso de DevTools › Sensors), com coordenadas de Trindade-GO.

| Tela inicial | CT01 – Localização obtida | CT02 – Permissão negada |
|---|---|---|
| ![Tela inicial](screenshots/01-tela-inicial.png) | ![CT01](screenshots/02-ct01-localizacao-obtida.png) | ![CT02](screenshots/03-ct02-permissao-negada.png) |

| CT03 – Acompanhando | CT03 – Parado | CT04 – Endereço indisponível na Web |
|---|---|---|
| ![CT03](screenshots/04-ct03-acompanhando.png) | ![CT03 parado](screenshots/04b-ct03-parado.png) | ![CT04](screenshots/05-ct04-endereco-indisponivel-web.png) |
