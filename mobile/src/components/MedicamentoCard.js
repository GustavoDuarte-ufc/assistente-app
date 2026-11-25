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
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12
  },

  nome: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 8
  },

  dosagem: {
    fontSize: 15,
    color: '#64748B'
  },

  horario: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2563EB',
    marginTop: 10
  },

  observacoes: {
    fontSize: 14,
    color: '#64748B',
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
    backgroundColor: '#DBEAFE',
    borderRadius: 8,
    alignItems: 'center'
  },

  botaoExcluir: {
    flex: 1,
    padding: 12,
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    alignItems: 'center'
  },

  textoEditar: {
    color: '#1D4ED8',
    fontWeight: 'bold'
  },

  textoExcluir: {
    color: '#DC2626',
    fontWeight: 'bold'
  }

});
