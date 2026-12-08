import React, {
  useState,
  useEffect,
} from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import {
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import {
  CATEGORIAS,
  ACOES,
  FILTROS_INICIAIS,
  formatarCampoData,
  validarFiltros,
  contarFiltros,
} from '../../utils/careHistoryUtils';

function Opcao({
  titulo,
  selecionado,
  onPress,
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{
        selected: selecionado,
      }}
      onPress={onPress}
      style={[
        styles.opcao,
        selecionado &&
          styles.opcaoSelecionada,
      ]}
    >
      <Text
        style={[
          styles.opcaoTexto,
          selecionado &&
            styles.opcaoTextoSelecionado,
        ]}
      >
        {titulo}
      </Text>
    </TouchableOpacity>
  );
}

export default function HistoryFilters({
  filtros,
  onAplicar,
}) {
  const [expandido, setExpandido] =
    useState(false);

  const [rascunho, setRascunho] =
    useState(filtros);

  const [erro, setErro] = useState('');

  useEffect(() => {
    setRascunho(filtros);
    setErro('');
  }, [filtros]);

  const quantidade = contarFiltros(filtros);

  function alterar(campo, valor) {
    setRascunho(anterior => ({
      ...anterior,
      [campo]: valor,
    }));

    setErro('');
  }

  function aplicar() {
    try {
      validarFiltros(rascunho);

      onAplicar({
        ...rascunho,
      });

      setErro('');
      setExpandido(false);

    } catch (e) {
      setErro(e.message);
    }
  }

  function limpar() {
    const novos = {
      ...FILTROS_INICIAIS,
    };

    setRascunho(novos);
    setErro('');

    onAplicar(novos);
    setExpandido(false);
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{
          expanded: expandido,
        }}
        testID="historico-abrir-filtros"
        style={styles.header}
        onPress={() =>
          setExpandido(valor => !valor)
        }
      >
        <MaterialCommunityIcons
          name="filter-variant"
          size={23}
          color="#205B4E"
        />

        <Text style={styles.titulo}>
          Filtrar acontecimentos
        </Text>

        {quantidade > 0 && (
          <View style={styles.contador}>
            <Text style={styles.contadorTexto}>
              {quantidade}
            </Text>
          </View>
        )}

        <MaterialCommunityIcons
          name={
            expandido
              ? 'chevron-up'
              : 'chevron-down'
          }
          size={24}
          color="#205B4E"
        />
      </TouchableOpacity>

      {expandido && (
        <View style={styles.conteudo}>
          <Text style={styles.label}>
            Categoria
          </Text>

          <View style={styles.opcoes}>
            <Opcao
              titulo="Todas"
              selecionado={!rascunho.categoria}
              onPress={() =>
                alterar('categoria', '')
              }
            />

            {Object.entries(CATEGORIAS).map(
              ([chave, categoria]) => (
                <Opcao
                  key={chave}
                  titulo={categoria.nome}
                  selecionado={
                    rascunho.categoria === chave
                  }
                  onPress={() =>
                    alterar('categoria', chave)
                  }
                />
              )
            )}
          </View>

          <Text style={styles.label}>
            Tipo de acontecimento
          </Text>

          <View style={styles.opcoes}>
            <Opcao
              titulo="Todos"
              selecionado={!rascunho.acao}
              onPress={() =>
                alterar('acao', '')
              }
            />

            {Object.entries(ACOES).map(
              ([chave, acao]) => (
                <Opcao
                  key={chave}
                  titulo={acao.nome}
                  selecionado={
                    rascunho.acao === chave
                  }
                  onPress={() =>
                    alterar('acao', chave)
                  }
                />
              )
            )}
          </View>

          <View style={styles.datas}>
            <View style={styles.campo}>
              <Text style={styles.label}>
                Data inicial
              </Text>

              <TextInput
                accessibilityLabel="Data inicial"
                testID="historico-data-inicio"
                style={styles.input}
                value={rascunho.dataInicio}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                maxLength={10}
                onChangeText={valor =>
                  alterar(
                    'dataInicio',
                    formatarCampoData(valor)
                  )
                }
              />
            </View>

            <View style={styles.campo}>
              <Text style={styles.label}>
                Data final
              </Text>

              <TextInput
                accessibilityLabel="Data final"
                testID="historico-data-fim"
                style={styles.input}
                value={rascunho.dataFim}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                maxLength={10}
                onChangeText={valor =>
                  alterar(
                    'dataFim',
                    formatarCampoData(valor)
                  )
                }
              />
            </View>
          </View>

          {Boolean(erro) && (
            <Text
              accessibilityRole="alert"
              style={styles.erro}
            >
              {erro}
            </Text>
          )}

          <View style={styles.botoes}>
            <TouchableOpacity
              accessibilityRole="button"
              style={styles.botaoSecundario}
              onPress={limpar}
            >
              <Text style={styles.textoSecundario}>
                Limpar
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              testID="historico-aplicar-filtros"
              style={styles.botaoPrimario}
              onPress={aplicar}
            >
              <Text style={styles.textoPrimario}>
                Aplicar filtros
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DFE7E2',
    marginBottom: 20,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 16,
  },

  titulo: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#183B32',
  },

  contador: {
    backgroundColor: '#E5F1EB',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
  },

  contadorTexto: {
    color: '#205B4E',
    fontWeight: '700',
  },

  conteudo: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#DFE7E2',
    gap: 14,
  },

  label: {
    color: '#183B32',
    fontWeight: '600',
    fontSize: 13,
  },

  opcoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  opcao: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#F3F7F5',
  },

  opcaoSelecionada: {
    backgroundColor: '#205B4E',
  },

  opcaoTexto: {
    fontSize: 12,
    color: '#205B4E',
  },

  opcaoTextoSelecionado: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  datas: {
    flexDirection: 'row',
    gap: 10,
  },

  campo: {
    flex: 1,
    gap: 8,
  },

  input: {
    backgroundColor: '#F8FAF9',
    borderWidth: 1,
    borderColor: '#DFE7E2',
    borderRadius: 10,
    padding: 12,
    color: '#183B32',
    fontSize: 14,
  },

  botoes: {
    flexDirection: 'row',
    gap: 10,
  },

  botaoPrimario: {
    flex: 1,
    padding: 13,
    backgroundColor: '#205B4E',
    borderRadius: 10,
    alignItems: 'center',
  },

  botaoSecundario: {
    flex: 1,
    padding: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#205B4E',
    alignItems: 'center',
  },

  textoPrimario: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  textoSecundario: {
    color: '#205B4E',
    fontWeight: '600',
  },

  erro: {
    color: '#B91C1C',
    fontSize: 13,
  },
});