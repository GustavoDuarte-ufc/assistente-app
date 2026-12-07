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
  obterCategoria,
  obterAcao,
  formatarHora,
} from '../../utils/careHistoryUtils';

export default function HistoryEventCard({
  evento,
  onPress,
  ultimo = false,
}) {
  const categoria = obterCategoria(
    evento.categoria
  );

  const acao = obterAcao(evento.acao);

  return (
    <View style={styles.container}>
      <View style={styles.timeline}>
        <View
          style={[
            styles.icone,
            {
              backgroundColor: categoria.fundo,
            },
          ]}
        >
          <MaterialCommunityIcons
            name={categoria.icone}
            size={22}
            color={categoria.cor}
          />
        </View>

        {!ultimo && (
          <View style={styles.linha} />
        )}
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={
          `${evento.titulo}, ${evento.usuarioNome}`
        }
        testID={`historico-evento-${evento.id}`}
        onPress={() => onPress(evento.id)}
        style={styles.card}
      >
        <View style={styles.header}>
          <Text
            style={[
              styles.categoria,
              {
                color: categoria.cor,
              },
            ]}
          >
            {categoria.nome}
          </Text>

          <Text style={styles.hora}>
            {formatarHora(evento.ocorridoEm)}
          </Text>
        </View>

        <Text style={styles.titulo}>
          {evento.titulo}
        </Text>

        <View style={styles.usuario}>
          <MaterialCommunityIcons
            name="account-outline"
            size={17}
            color="#64748B"
          />

          <Text style={styles.usuarioTexto}>
            {evento.usuarioNome}
          </Text>
        </View>

        <View style={styles.rodape}>
          <View
            style={[
              styles.acao,
              {
                backgroundColor: acao.fundo,
              },
            ]}
          >
            <Text
              style={[
                styles.acaoTexto,
                {
                  color: acao.cor,
                },
              ]}
            >
              {acao.nome}
            </Text>
          </View>

          <MaterialCommunityIcons
            name="chevron-right"
            size={23}
            color="#205B4E"
          />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
  },

  timeline: {
    width: 42,
    alignItems: 'center',
  },

  icone: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },

  linha: {
    width: 2,
    flex: 1,
    backgroundColor: '#D6E4DB',
  },

  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DFE7E2',
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    gap: 9,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  categoria: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
  },

  hora: {
    fontSize: 12,
    color: '#64748B',
  },

  titulo: {
    fontSize: 15,
    fontWeight: '700',
    color: '#183B32',
  },

  usuario: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  usuarioTexto: {
    flex: 1,
    color: '#64748B',
    fontSize: 13,
  },

  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  acao: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },

  acaoTexto: {
    fontSize: 11,
    fontWeight: '600',
  },
});