import { colors } from '../theme/colors';
import { spacing, radius, typography } from '../theme/tokens';
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';

import {
  useAuth
} from '../contexts/AuthContext';

import * as medicamentoService
  from '../services/medicamentoService';


export default function MedicamentoScreen({
  navigation,
  route
}) {

  const { usuario } = useAuth();

  const medicamentoId = route.params?.medicamentoId;

  const editando = medicamentoId != null;


  const [nome, setNome] = useState('');

  const [dosagem, setDosagem] = useState('');

  const [horario, setHorario] = useState('');

  const [observacoes, setObservacoes] = useState('');

  const [carregando, setCarregando] = useState(editando);

  const [salvando, setSalvando] = useState(false);

  const [erroCarga, setErroCarga] = useState(false);


  // CARREGAR DADOS PARA EDIÇÃO

  useEffect(() => {

    navigation.setOptions({

      title: editando
        ? 'Editar medicamento'
        : 'Novo medicamento'

    });

    if (!editando) return;


    async function carregarMedicamento() {

      try {

        setCarregando(true);

        setErroCarga(false);

        const dados = await medicamentoService.buscar(
          usuario.id,
          medicamentoId
        );

        setNome(dados.nome);

        setDosagem(dados.dosagem);

        setHorario(dados.horario);

        setObservacoes(dados.observacoes ?? '');

      } catch (erro) {

        setErroCarga(true);

        Alert.alert('Erro', erro.message);

      } finally {

        setCarregando(false);

      }

    }

    carregarMedicamento();

  }, [
    medicamentoId,
    editando,
    usuario.id,
    navigation
  ]);


  // SALVAR MEDICAMENTO

  
  async function salvar() {

    if (salvando || carregando || erroCarga) return;


    const dados = {

        nome,

        dosagem,

        horario,

        observacoes

    };


    try {

        setSalvando(true);

        let resultado;


        if (editando) {

        resultado = await medicamentoService.editar(
            usuario.id,
            medicamentoId,
            dados
        );

        } else {

        resultado = await medicamentoService.cadastrar(
            usuario.id,
            dados
        );

        }


        if (!resultado.lembreteAgendado) {

        Alert.alert(

            'Medicamento salvo',

            'O medicamento foi salvo, mas o lembrete não foi programado. Verifique as notificações na agenda.',

            [

            {

                text: 'OK',

                onPress: () => navigation.goBack()

            }

            ],

            { cancelable: false }

        );

        return;

        }


        navigation.goBack();

    } catch (erro) {

        Alert.alert('Atenção', erro.message);

    } finally {

        setSalvando(false);

    }

    }



  if (carregando) {

    return (

      <View style={styles.centralizado}>

        <ActivityIndicator
          size="large"
          color="#2563EB"
        />

      </View>

    );

  }


  if (erroCarga) {

    return (

      <View style={styles.centralizado}>

        <Text>Não foi possível carregar o medicamento.</Text>

        <TouchableOpacity
          style={styles.botao}
          onPress={() => navigation.goBack()}
        >

          <Text style={styles.textoBotao}>
            Voltar
          </Text>

        </TouchableOpacity>

      </View>

    );

  }
  

  return (

    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      keyboardShouldPersistTaps="handled"
    >

      <Text style={styles.label}>
        Nome do medicamento
      </Text>

      <TextInput
        testID="medicamento-nome"
        accessibilityLabel="Nome do medicamento"
        style={styles.input}
        placeholder="Nome do medicamento"
        value={nome}
        onChangeText={setNome}
        maxLength={100}
      />


      <Text style={styles.label}>
        Dosagem
      </Text>

      <TextInput
        testID="medicamento-dosagem"
        accessibilityLabel="Dosagem"
        style={styles.input}
        placeholder="Ex.: 500 mg"
        value={dosagem}
        onChangeText={setDosagem}
        maxLength={50}
      />


      <Text style={styles.label}>
        Horário diário
      </Text>

      <TextInput
        testID="medicamento-horario"
        accessibilityLabel="Horário"    
        style={styles.input}
        placeholder="HH:MM"
        value={horario}
        onChangeText={setHorario}
        keyboardType="numbers-and-punctuation"
        maxLength={5}
      />


      <Text style={styles.label}>
        Observações
      </Text>

      <TextInput
        testID="medicamento-observacoes"
        accessibilityLabel="Observações"
        style={[
          styles.input,
          styles.inputObservacoes
        ]}
        placeholder="Informações adicionais"
        value={observacoes}
        onChangeText={setObservacoes}
        multiline
        maxLength={500}
      />


      <TouchableOpacity
        testID="medicamento-salvar"
        style={[
          styles.botao,
          salvando && { opacity: 0.5 }
        ]}
        onPress={salvar}
        disabled={salvando}
      >

        <Text style={styles.textoBotao}>

          {salvando
            ? 'Salvando...'
            : editando
              ? 'Salvar alterações'
              : 'Cadastrar medicamento'}

        </Text>

      </TouchableOpacity>

    </ScrollView>

  );

}


const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: colors.background
  },

  conteudo: {
    padding: spacing.xl,
    paddingBottom: 40
  },

  centralizado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl
  },

  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8
  },

  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: 14,
    fontSize: 16,
    marginBottom: 20
  },

  inputObservacoes: {
    height: 100,
    textAlignVertical: 'top'
  },

  botao: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    marginTop: 10
  },

  textoBotao: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: 'bold'
  }

});
