import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';

export default function LoginScreen({ navigation }) {

  const { fazerLogin } = useAuth();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  
  async function entrar() {

    if (!email.trim() || !senha) {

      Alert.alert(
        'Atenção',
        'Preencha todos os campos.'
      );

      return;

    }

    if (carregando) return;

    try {

      setCarregando(true);

      await fazerLogin(email, senha);

    } catch (erro) {

      Alert.alert(
        'Erro no login',
        erro.message
      );

    } finally {

      setCarregando(false);

    }

  }



  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.formulario}>

        <Text style={styles.titulo}>Minha Agenda</Text>

        <Text style={styles.subtitulo}>
          Entre para acessar seus horários
        </Text>

        <TextInput
          testID="login-email"
          accessibilityLabel="E-mail"
          style={styles.input}
          placeholder="E-mail"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          testID="login-senha"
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
          onPress={entrar}
          disabled={carregando}
          testID="login-entrar"
        >
          <Text style={styles.textoBotao}>
            {carregando ? 'Entrando...' : 'Entrar'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Cadastro')}
        >
          <Text style={styles.link}>
            Não possui uma conta? Cadastre-se
          </Text>
        </TouchableOpacity>

      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
    justifyContent: 'center',
    padding: 24
  },

  formulario: {
    width: '100%'
  },

  titulo: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#1E293B',
    textAlign: 'center'
  },

  subtitulo: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 30,
    marginTop: 8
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
    color: '#2563EB',
    textAlign: 'center',
    marginTop: 22
  }
});
