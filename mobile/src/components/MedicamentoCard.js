import { colors } from '../theme/colors';
import { spacing, radius, typography } from '../theme/tokens';
import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet
} from 'react-native';


export default function MedicamentoCard({
  medicamento,
  onEditar,
  onExcluir
}) {

  return (

    <View style={styles.card}>

      <Text style={styles.nome}>
        {medicamento.nome}
      </Text>

      <Text style={styles.dosagem}>
        Dosagem: {medicamento.dosagem}
      </Text>

      <Text style={styles.horario}>
        Horário: {medicamento.horario}
      </Text>

      <Text
        style={{
            color: medicamento.notificacao_id
            ? '#166534'
            : '#92400E',

            fontWeight: '600',

            marginTop: 10
        }}
        >

        {medicamento.notificacao_id
            ? 'Lembrete programado'
            : 'Lembrete pendente'}

        </Text>


      {medicamento.observacoes ? (

        <Text style={styles.observacoes}>
          {medicamento.observacoes}
        </Text>

      ) : null}


      <View style={styles.acoes}>

        <TouchableOpacity
          style={styles.botaoEditar}
          onPress={() => onEditar(medicamento.id)}
          testID={`medicamento-editar-${medicamento.id}`}
          accessibilityRole="button"
          accessibilityLabel={`Editar ${medicamento.nome}`}
        >

          <Text style={styles.textoEditar}>
            Editar
          </Text>

        </TouchableOpacity>


        <TouchableOpacity
          style={styles.botaoExcluir}
          onPress={() => onExcluir(medicamento.id)}
          testID={`medicamento-excluir-${medicamento.id}`}
          accessibilityRole="button"
          accessibilityLabel={`Excluir ${medicamento.nome}`}
        >

          <Text style={styles.textoExcluir}>
            Excluir
          </Text>

        </TouchableOpacity>

      </View>

    </View>

  );

}


const styles = StyleSheet.create({

  card: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    marginBottom: 12
  },

  nome: {
    fontSize: typography.heading,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8
  },

  dosagem: {
    fontSize: typography.body,
    color: colors.textSecondary
  },

  horario: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginTop: 10
  },

  observacoes: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 10
  },

  acoes: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 15
  },

  botaoEditar: {
    flex: 1,
    padding: 12,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.sm,
    alignItems: 'center'
  },

  botaoExcluir: {
    flex: 1,
    padding: 12,
    backgroundColor: '#FEE2E2',
    borderRadius: radius.sm,
    alignItems: 'center'
  },

  textoEditar: {
    color: colors.primary,
    fontWeight: 'bold'
  },

  textoExcluir: {
    color: '#DC2626',
    fontWeight: 'bold'
  }

});
