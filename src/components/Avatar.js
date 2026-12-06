import { View } from 'react-native';

// Opções que a pessoa pode escolher no editor
export const opcoesAvatar = {
  pele: ['#FFD9B8', '#F1B98C', '#C68856', '#8D5A36', '#5C3A22'],
  corCabelo: ['#2B1B10', '#6B3E1F', '#D9A441', '#C0392B', '#7B5CFF', '#F06292'],
  roupa: ['#5B3FD9', '#00A389', '#E5484D', '#F2994A', '#2D9CDB', '#333333'],
  estiloCabelo: [
    { valor: 'curto', rotulo: 'Curto' },
    { valor: 'longo', rotulo: 'Longo' },
    { valor: 'coque', rotulo: 'Coque' },
    { valor: 'cacheado', rotulo: 'Cacheado' },
    { valor: 'careca', rotulo: 'Sem cabelo' },
  ],
  acessorio: [
    { valor: 'nenhum', rotulo: 'Nenhum' },
    { valor: 'oculos', rotulo: 'Óculos' },
    { valor: 'bone', rotulo: 'Boné' },
    { valor: 'fone', rotulo: 'Fone' },
  ],
};

export const avatarPadrao = {
  nome: '',
  pele: '#F1B98C',
  corCabelo: '#2B1B10',
  roupa: '#5B3FD9',
  estiloCabelo: 'longo',
  acessorio: 'nenhum',
};

// Desenha o avatar só com Views (sem imagens), no tamanho pedido
export default function Avatar({ avatar = avatarPadrao, tamanho = 64 }) {
  const s = tamanho;
  const { pele, corCabelo, roupa, estiloCabelo, acessorio } = avatar;
  const cabeca = s * 0.52;
  const topoCabeca = s * 0.12;
  const esquerdaCabeca = (s - cabeca) / 2;
  const absoluto = (estilo) => ({ position: 'absolute', ...estilo });

  return (
    <View style={{ width: s, height: s }}>
      {/* Cabelo longo (atrás da cabeça) */}
      {estiloCabelo === 'longo' && (
        <View
          style={absoluto({
            width: cabeca * 1.18,
            height: cabeca * 1.15,
            left: (s - cabeca * 1.18) / 2,
            top: topoCabeca - s * 0.03,
            backgroundColor: corCabelo,
            borderTopLeftRadius: cabeca,
            borderTopRightRadius: cabeca,
            borderBottomLeftRadius: s * 0.12,
            borderBottomRightRadius: s * 0.12,
          })}
        />
      )}

      {/* Coque */}
      {estiloCabelo === 'coque' && (
        <View
          style={absoluto({
            width: s * 0.24,
            height: s * 0.24,
            borderRadius: s * 0.12,
            left: (s - s * 0.24) / 2,
            top: topoCabeca - s * 0.13,
            backgroundColor: corCabelo,
          })}
        />
      )}

      {/* Cacheado: bolinhas em volta da cabeça */}
      {estiloCabelo === 'cacheado' &&
        [-0.36, -0.22, 0, 0.22, 0.36].map((x, i) => (
          <View
            key={i}
            style={absoluto({
              width: s * 0.22,
              height: s * 0.22,
              borderRadius: s * 0.11,
              left: s / 2 + x * s - s * 0.11,
              top: topoCabeca - s * 0.06 + Math.abs(x) * s * 0.35,
              backgroundColor: corCabelo,
            })}
          />
        ))}

      {/* Corpo / camiseta */}
      <View
        style={absoluto({
          width: s * 0.72,
          height: s * 0.32,
          left: s * 0.14,
          bottom: 0,
          backgroundColor: roupa,
          borderTopLeftRadius: s * 0.3,
          borderTopRightRadius: s * 0.3,
        })}
      />

      {/* Cabeça */}
      <View
        style={absoluto({
          width: cabeca,
          height: cabeca,
          borderRadius: cabeca / 2,
          left: esquerdaCabeca,
          top: topoCabeca,
          backgroundColor: pele,
        })}
      />

      {/* Franja / topo do cabelo */}
      {estiloCabelo !== 'careca' && estiloCabelo !== 'cacheado' && (
        <View
          style={absoluto({
            width: cabeca * 1.04,
            height: cabeca * 0.45,
            left: (s - cabeca * 1.04) / 2,
            top: topoCabeca - s * 0.02,
            backgroundColor: corCabelo,
            borderTopLeftRadius: cabeca,
            borderTopRightRadius: cabeca,
            borderBottomLeftRadius: s * 0.04,
            borderBottomRightRadius: cabeca * 0.4,
          })}
        />
      )}

      {/* Olhos */}
      {[-1, 1].map((lado) => (
        <View
          key={lado}
          style={absoluto({
            width: s * 0.065,
            height: s * 0.075,
            borderRadius: s * 0.04,
            backgroundColor: '#2B1F33',
            left: s / 2 + lado * cabeca * 0.2 - s * 0.0325,
            top: topoCabeca + cabeca * 0.5,
          })}
        />
      ))}

      {/* Bochechas */}
      {[-1, 1].map((lado) => (
        <View
          key={`b${lado}`}
          style={absoluto({
            width: s * 0.08,
            height: s * 0.05,
            borderRadius: s * 0.03,
            backgroundColor: 'rgba(240,98,146,0.35)',
            left: s / 2 + lado * cabeca * 0.32 - s * 0.04,
            top: topoCabeca + cabeca * 0.66,
          })}
        />
      ))}

      {/* Sorriso */}
      <View
        style={absoluto({
          width: s * 0.14,
          height: s * 0.07,
          left: s / 2 - s * 0.07,
          top: topoCabeca + cabeca * 0.66,
          borderBottomWidth: Math.max(1.5, s * 0.025),
          borderColor: '#2B1F33',
          borderBottomLeftRadius: s * 0.08,
          borderBottomRightRadius: s * 0.08,
        })}
      />

      {/* Óculos */}
      {acessorio === 'oculos' && (
        <>
          {[-1, 1].map((lado) => (
            <View
              key={`o${lado}`}
              style={absoluto({
                width: s * 0.17,
                height: s * 0.17,
                borderRadius: s * 0.085,
                borderWidth: Math.max(1.5, s * 0.025),
                borderColor: '#2B1F33',
                left: s / 2 + lado * cabeca * 0.2 - s * 0.085,
                top: topoCabeca + cabeca * 0.5 - s * 0.05,
              })}
            />
          ))}
          <View
            style={absoluto({
              width: s * 0.06,
              height: Math.max(1.5, s * 0.025),
              backgroundColor: '#2B1F33',
              left: s / 2 - s * 0.03,
              top: topoCabeca + cabeca * 0.5 + s * 0.02,
            })}
          />
        </>
      )}

      {/* Boné */}
      {acessorio === 'bone' && (
        <>
          <View
            style={absoluto({
              width: cabeca * 1.06,
              height: cabeca * 0.42,
              left: (s - cabeca * 1.06) / 2,
              top: topoCabeca - s * 0.04,
              backgroundColor: '#2B1F66',
              borderTopLeftRadius: cabeca,
              borderTopRightRadius: cabeca,
            })}
          />
          <View
            style={absoluto({
              width: cabeca * 0.6,
              height: s * 0.07,
              left: s / 2,
              top: topoCabeca + cabeca * 0.3,
              backgroundColor: '#2B1F66',
              borderRadius: s * 0.04,
            })}
          />
        </>
      )}

      {/* Fone de ouvido */}
      {acessorio === 'fone' && (
        <>
          <View
            style={absoluto({
              width: cabeca * 1.2,
              height: cabeca * 0.7,
              left: (s - cabeca * 1.2) / 2,
              top: topoCabeca - s * 0.05,
              borderWidth: Math.max(2, s * 0.04),
              borderBottomWidth: 0,
              borderColor: '#2B1F66',
              borderTopLeftRadius: cabeca,
              borderTopRightRadius: cabeca,
            })}
          />
          {[-1, 1].map((lado) => (
            <View
              key={`f${lado}`}
              style={absoluto({
                width: s * 0.12,
                height: s * 0.18,
                borderRadius: s * 0.05,
                backgroundColor: '#00A389',
                left: s / 2 + lado * cabeca * 0.56 - s * 0.06,
                top: topoCabeca + cabeca * 0.35,
              })}
            />
          ))}
        </>
      )}
    </View>
  );
}
