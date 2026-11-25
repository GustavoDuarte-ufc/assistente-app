import React, { useState } from 'react';
import { cadastrar } from '../services/authService';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert
} from 'react-native';

export default function RegisterScreen({ navigation }) {

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  
  async function cadastrarUsuario() {

    if (!nome.trim() || !email.trim() || !senha) {

      Alert.alert('Atenção', 'Preencha todos os campos.');

      return;

    }

    if (senha.length < 8) {

      Alert.alert(
        'Atenção',
        'A senha precisa ter pelo menos 8 caracteres.'
      );

      return;

    }

    if (carregando) return;

    try {

      setCarregando(true);

      const resultado = await cadastrar(
        nome,
        email,
        senha
      );

      Alert.alert(
        'Sucesso',
        resultado.mensagem,
        [
          {
            text: 'Voltar ao login',
            onPress: () => navigation.goBack()
          }
        ]
      );

    } catch (erro) {

      Alert.alert('Erro no cadastro', erro.message);

    } finally {

      setCarregando(false);

    }

  }


  return (
    <View style={styles.container}>

      <Text style={styles.titulo}>Criar conta</Text>

      <TextInput
        testID="cadastro-nome"
        accessibilityLabel="Nome"
        style={styles.input}
        placeholder="Nome completo"
        value={nome}
        onChangeText={setNome}
      />

      <TextInput
        testID="cadastro-email"
        accessibilityLabel="E-mail"
        style={styles.input}
        placeholder="E-mail"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        testID="cadastro-senha"
        accessibilityLabel="Senha"
        style={styles.input}
        placeholder="Senha"
        secureTextEntry
        value={senha}
        onChangeText={setSenha}
      />

      <TouchableOpacity
        style={[
          styles.botao,
          carregando && { opacity: 0.5 }
        ]}
        onPress={cadastrarUsuario}
        disabled={carregando}
        testID="cadastro-confirmar"
      >
        <Text style={styles.textoBotao}>
          {carregando ? 'Cadastrando...' : 'Cadastrar'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.link}>Voltar ao login</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
    justifyContent: 'center',
    padding: 24
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#1E293B'
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    fontSize: 16
  },
  botao: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center'
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold'
  },
  link: {
    textAlign: 'center',
    marginTop: 20,
    color: '#2563EB'
  }
});
