import React from 'react';

import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function SharedMedicationCard({
  medicamento,
  administrador = false,
  ocupado = false,
  onEditar,
  onExcluir,
  onLembrete,
  onResolverConflito,
}) {
  const conflito = medicamento.estado === 'conflito';

  const pendente =
    medicamento.estado === 'pendente' ||
    medicamento.estado === 'erro';

  const excluido = Boolean(medicamento.excluido_em);

  const podeAlterar =
    administrador &&
    !excluido &&
    ['sincronizado', 'pendente'].includes(medicamento.estado);

  return (
    <View style={styles.card}>

      {/* Horário */}
      <View style={styles.header}>
        <Text style={styles.horario}>
          {medicamento.horario}
        </Text>
      </View>

      {/* Informações do medicamento */}
      <Text style={styles.nome}>
        {medicamento.nome}
      </Text>

      <Text style={styles.dosagem}>
        {medicamento.dosagem}
      </Text>

      {!!medicamento.observacoes && (
        <Text style={styles.observacoes}>
          {medicamento.observacoes}
        </Text>
      )}

      {/* Sincronização pendente */}
      {pendente && (
        <Text style={styles.pendente}>
          Aguardando atualização
        </Text>
      )}

      {/* Resolução de conflitos */}
      {conflito && (
        <View style={styles.aviso}>
          <Text style={styles.avisoTexto}>
            Existem alterações divergentes neste medicamento.
            Confirme o horário e a dosagem com o responsável.
          </Text>

          {administrador && (
            <TouchableOpacity
              accessibilityRole="button"
              disabled={ocupado}
              onPress={() => onResolverConflito(medicamento)}
            >
              <Text style={styles.resolver}>
                Resolver conflito
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Lembrete individual */}
      {!excluido && (
        <View style={styles.lembrete}>
          <View style={styles.lembreteTitulo}>
            <MaterialCommunityIcons
              name="bell-outline"
              size={20}
              color="#205B4E"
            />

            <Text style={styles.lembreteTexto}>
              Lembrete
            </Text>
          </View>

          <Switch
            accessibilityLabel={`Lembrete de ${medicamento.nome}`}
            value={Boolean(medicamento.lembreteAtivo)}
            disabled={ocupado}
            onValueChange={ativo =>
              onLembrete(medicamento, ativo)
            }
            trackColor={{
              false: '#CBD5E1',
              true: '#8BBBA8',
            }}
            thumbColor={
              medicamento.lembreteAtivo
                ? '#205B4E'
                : '#FFFFFF'
            }
          />
        </View>
      )}

      {/* Ações exclusivas do administrador */}
      {podeAlterar && (
        <View style={styles.acoes}>

          {/* Botão Editar */}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`Editar ${medicamento.nome}`}
            disabled={ocupado}
            style={[
              styles.botaoAcao,
              styles.botaoEditar,
              ocupado && styles.botaoDesabilitado,
            ]}
            onPress={() => onEditar(medicamento)}
          >
            <MaterialCommunityIcons
              name="pencil-outline"
              size={20}
              color="#205B4E"
            />

            <Text style={styles.textoEditar}>
              Editar
            </Text>
          </TouchableOpacity>

          {/* Botão Excluir */}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`Excluir ${medicamento.nome}`}
            disabled={ocupado}
            style={[
              styles.botaoAcao,
              styles.botaoExcluir,
              ocupado && styles.botaoDesabilitado,
            ]}
            onPress={() => onExcluir(medicamento)}
          >
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={20}
              color="#B91C1C"
            />

            <Text style={styles.textoExcluir}>
              Excluir
            </Text>
          </TouchableOpacity>

        </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  horario: {
    color: '#205B4E',
    fontSize: 30,
    fontWeight: '700',
  },

  nome: {
    fontSize: 19,
    fontWeight: '600',
    color: '#183B32',
    marginTop: 5,
  },

  dosagem: {
    color: '#64748B',
    fontSize: 15,
    marginTop: 4,
  },

  observacoes: {
    color: '#64748B',
    fontSize: 14,
    marginTop: 10,
    lineHeight: 21,
  },

  pendente: {
    color: '#92400E',
    fontSize: 12,
    marginTop: 10,
  },

  aviso: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
  },

  avisoTexto: {
    color: '#92400E',
    fontSize: 13,
    lineHeight: 19,
  },

  resolver: {
    color: '#92400E',
    fontWeight: '700',
    paddingVertical: 12,
  },

  lembrete: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    marginTop: 14,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  lembreteTitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  lembreteTexto: {
    color: '#183B32',
    fontSize: 14,
  },

  acoes: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },

  botaoAcao: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    borderRadius: 10,
    paddingVertical: 12,
  },

  botaoEditar: {
    backgroundColor: '#E5F1EB',
  },

  botaoExcluir: {
    backgroundColor: '#FEE2E2',
  },

  textoEditar: {
    color: '#205B4E',
    fontSize: 14,
    fontWeight: '600',
  },

  textoExcluir: {
    color: '#B91C1C',
    fontSize: 14,
    fontWeight: '600',
  },

  botaoDesabilitado: {
    opacity: 0.5,
  },
});