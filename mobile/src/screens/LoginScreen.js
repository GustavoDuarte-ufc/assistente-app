import { colors } from '../theme/colors';
import { spacing, radius, typography } from '../theme/tokens';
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
  Platform,
  ScrollView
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
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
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
          placeholderTextColor={colors.textSecondary}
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
          onPress={entrar}
          disabled={carregando}
          accessibilityRole="button"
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

  formulario: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border
  },

  titulo: {
    fontSize: typography.title,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center'
  },

  subtitulo: {
    fontSize: typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 30,
    marginTop: 8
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
    color: colors.primary,
    textAlign: 'center',
    marginTop: 22
  }
});
