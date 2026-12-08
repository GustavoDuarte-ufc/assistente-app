import { colors } from '../theme/colors';
import { spacing, radius, typography } from '../theme/tokens';
import React, { useState } from 'react';
import { cadastrar } from '../services/authService';

import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView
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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >

      <Text style={styles.titulo}>Criar conta</Text>

      <TextInput
        testID="cadastro-nome"
        accessibilityLabel="Nome"
        style={styles.input}
          placeholderTextColor={colors.textSecondary}
        placeholder="Nome completo"
        value={nome}
        onChangeText={setNome}
      />

      <TextInput
        testID="cadastro-email"
        accessibilityLabel="E-mail"
        style={styles.input}
          placeholderTextColor={colors.textSecondary}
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
          placeholderTextColor={colors.textSecondary}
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
        accessibilityRole="button"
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

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  scroll: {
    flex: 1
  },
  conteudo: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    paddingBottom: spacing.xl * 2
  },
  titulo: {
    fontSize: typography.title,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: colors.text
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
    color: colors.text,
    marginBottom: 15,
    fontSize: 16
  },
  botao: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center'
  },
  textoBotao: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: 'bold'
  },
  link: {
    textAlign: 'center',
    marginTop: 20,
    color: colors.primary
  }
});
