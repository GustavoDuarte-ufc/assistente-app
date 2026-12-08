import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import {
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import {
  CATEGORIAS,
} from '../../utils/careHistoryUtils';

export default function HistorySummary({
  resumo,
  categoriaSelecionada,
  onSelecionarCategoria,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.banner}>
        <View style={styles.header}>
          <Text style={styles.titulo}>
            Histórico de cuidados
          </Text>

          <MaterialCommunityIcons
            name="history"
            size={30}
            color="#FFFFFF"
          />
        </View>

        <Text style={styles.subtitulo}>
          Acompanhe as atividades da equipe.
        </Text>

        <Text style={styles.total}>
          {resumo?.total ?? '—'}
        </Text>

        <Text style={styles.subtitulo}>
          Acontecimentos registrados
        </Text>
      </View>

      <View style={styles.grid}>
        {Object.entries(CATEGORIAS).map(
          ([chave, categoria]) => {
            const selecionado =
              categoriaSelecionada === chave;

            return (
              <TouchableOpacity
                key={chave}
                accessibilityRole="button"
                accessibilityState={{
                  selected: selecionado,
                }}
                accessibilityLabel={
                  `${categoria.nome}, ${
                    resumo?.categorias?.[chave] ?? 0
                  } acontecimentos`
                }
                testID={`historico-resumo-${chave}`}
                onPress={() =>
                  onSelecionarCategoria(
                    selecionado ? '' : chave
                  )
                }
                style={[
                  styles.card,
                  selecionado &&
                    styles.cardSelecionado,
                ]}
              >
                <View
                  style={[
                    styles.icone,
                    {
                      backgroundColor:
                        categoria.fundo,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={categoria.icone}
                    size={23}
                    color={categoria.cor}
                  />
                </View>

                <Text style={styles.numero}>
                  {resumo?.categorias?.[chave] ?? '—'}
                </Text>

                <Text style={styles.categoria}>
                  {categoria.nome}
                </Text>
              </TouchableOpacity>
            );
          }
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
    marginBottom: 16,
  },

  banner: {
    backgroundColor: '#205B4E',
    borderRadius: 20,
    padding: 20,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  titulo: {
    flex: 1,
    fontSize: 21,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  subtitulo: {
    fontSize: 13,
    color: '#E5F1EB',
    marginTop: 6,
  },

  total: {
    fontSize: 38,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 20,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },

  card: {
    flexBasis: '45%',
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DFE7E2',
    gap: 8,
  },

  cardSelecionado: {
    borderColor: '#205B4E',
    backgroundColor: '#F0F8F3',
  },

  icone: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  numero: {
    fontSize: 25,
    fontWeight: '700',
    color: '#183B32',
  },

  categoria: {
    fontSize: 13,
    color: '#526C61',
  },
});