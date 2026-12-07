import React, { useEffect, useState } from 'react';

import { formatarHorario } from '../utils/horarioUtils';

import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';

export default function SharedMedicationForm({
  visivel,
  medicamento,
  ocupado,
  onSalvar,
  onFechar,
}) {
  const [nome, setNome] = useState('');
  const [dosagem, setDosagem] = useState('');
  const [horario, setHorario] = useState('');
  const [observacoes, setObservacoes] = useState('');

  useEffect(() => {
    if (visivel) {
      setNome(medicamento?.nome ?? '');
      setDosagem(medicamento?.dosagem ?? '');
      setHorario(medicamento?.horario ?? '');
      setObservacoes(medicamento?.observacoes ?? '');
    }
  }, [visivel, medicamento]);

  function salvar() {
    if (ocupado) return;

    onSalvar?.({
      nome: nome.trim(),
      dosagem: dosagem.trim(),
      horario: horario.trim(),
      observacoes: observacoes.trim(),
    });
  }

  return (
    <Modal
      visible={visivel}
      transparent
      animationType="slide"
      onRequestClose={() => {
        if (!ocupado) onFechar?.();
      }}
    >
      <KeyboardAvoidingView
        style={styles.fundo}
        behavior={
          Platform.OS === 'ios' ? 'padding' : 'height'
        }
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.container}
        >
          <View style={styles.formulario}>
            <Text style={styles.titulo}>
              {medicamento
                ? 'Editar medicamento'
                : 'Novo medicamento'}
            </Text>

            <Text style={styles.label}>Nome</Text>

            <TextInput
              accessibilityLabel="Nome do medicamento"
              style={styles.input}
              value={nome}
              editable={!ocupado}
              onChangeText={setNome}
              placeholder="Nome do medicamento"
            />

            <Text style={styles.label}>Dosagem</Text>

            <TextInput
              accessibilityLabel="Dosagem"
              style={styles.input}
              value={dosagem}
              editable={!ocupado}
              onChangeText={setDosagem}
              placeholder="Dosagem prescrita"
            />

            <Text style={styles.label}>Horário</Text>

            <TextInput
              accessibilityLabel="Horário"
              style={styles.input}
              value={horario}
              editable={!ocupado}
              onChangeText={valor =>
                setHorario(formatarHorario(valor))
              }
              placeholder="HH:MM"
              keyboardType="number-pad"
              maxLength={5}
            />

            <Text style={styles.label}>
              Observações
            </Text>

            <TextInput
              accessibilityLabel="Observações"
              style={[styles.input, styles.multiline]}
              value={observacoes}
              editable={!ocupado}
              onChangeText={setObservacoes}
              multiline
              placeholder="Informações adicionais"
            />

            <TouchableOpacity
              accessibilityRole="button"
              disabled={ocupado}
              style={styles.salvar}
              onPress={salvar}
            >
              <Text style={styles.textoSalvar}>
                {ocupado ? 'Salvando...' : 'Salvar'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              disabled={ocupado}
              style={styles.cancelar}
              onPress={onFechar}
            >
              <Text style={styles.textoCancelar}>
                Cancelar
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  formulario: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
  },
  titulo: {
    fontSize: 22,
    fontWeight: '700',
    color: '#205B4E',
    marginBottom: 20,
  },
  label: {
    color: '#334155',
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    color: '#1E293B',
  },
  multiline: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  salvar: {
    backgroundColor: '#205B4E',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  textoSalvar: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  cancelar: {
    padding: 16,
    alignItems: 'center',
  },
  textoCancelar: {
    color: '#205B4E',
    fontWeight: '600',
  },
});