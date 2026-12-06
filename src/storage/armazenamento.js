import AsyncStorage from '@react-native-async-storage/async-storage';

// Guarda dados no aparelho (na Web usa o localStorage do navegador)
const CHAVE_AVATAR = '@ondeestou:avatar';
const CHAVE_LOCAIS = '@ondeestou:locais';

async function ler(chave, padrao) {
  try {
    const texto = await AsyncStorage.getItem(chave);
    return texto ? JSON.parse(texto) : padrao;
  } catch {
    return padrao;
  }
}

async function salvar(chave, valor) {
  try {
    await AsyncStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Se não der para salvar, o app continua funcionando só na memória
  }
}

export const carregarAvatar = () => ler(CHAVE_AVATAR, null);
export const salvarAvatar = (avatar) => salvar(CHAVE_AVATAR, avatar);

export const carregarLocais = () => ler(CHAVE_LOCAIS, []);
export const salvarLocais = (locais) => salvar(CHAVE_LOCAIS, locais);
