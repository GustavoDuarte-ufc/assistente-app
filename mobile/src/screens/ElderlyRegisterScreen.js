import { spacing, radius, typography } from '../theme/tokens';
import React, { useState, useRef } from 'react';
import { useCare } from '../contexts/CareContext';

import {
    View,
    Text,
    TextInput,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { colors } from '../theme/colors';

import { verificarConexao } from '../services/networkService';
import { cadastrarIdoso } from '../services/idosoService';

import {
    formatarDataNascimento,
    validarIdoso
} from '../validators/idosoValidator';

export default function ElderlyRegisterScreen({ navigation }) {

    const { sessao } = useAuth();
    const { atualizarAmbiente } = useCare();

    const [nome, setNome] = useState('');
    const [dataNascimento, setDataNascimento] = useState('');
    const [observacoes, setObservacoes] = useState('');

    const [salvando, setSalvando] = useState(false);

    const operacaoRef = useRef(false);

    async function salvar() {

        if (operacaoRef.current) return;

        operacaoRef.current = true;
        setSalvando(true);

        try {
            const dados = validarIdoso({
                nome,
                dataNascimento,
                observacoes
            });

            const conectado = await verificarConexao();

            if (!conectado) {
                throw new Error(
                    'Você precisa de internet para criar um ambiente de cuidado.'
                );
            }

            if (!sessao?.token) {
                throw new Error('Sessão não encontrada.');
            }

            await cadastrarIdoso(sessao.token, dados);

            await atualizarAmbiente();

        } catch (erro) {

            if (erro.status === 401) {
                Alert.alert(
                    'Sessão expirada',
                    'Será necessário sair da conta e realizar o login novamente para criar o ambiente.'
                );

                return;
            }

            if (erro.status === 409) {
                Alert.alert(
                    'Vínculo existente',
                    'Você já possui um ambiente de cuidado.'
                );

                return;
            }

            Alert.alert('Atenção', erro.message);

        } finally {
            operacaoRef.current = false;
            setSalvando(false);
        }
    }

    return (
        <SafeAreaView style={styles.container}>

            <KeyboardAvoidingView
                style={styles.keyboardContainer}
                behavior={
                    Platform.OS === 'ios'
                        ? 'padding'
                        : undefined
                }
            >

                <ScrollView
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >

                    <View style={styles.header}>

                        <TouchableOpacity
                            accessibilityRole="button"
                            accessibilityLabel="Voltar"
                            onPress={() => navigation.goBack()}
                            disabled={salvando}
                            style={styles.backButton}
                        >
                            <MaterialCommunityIcons
                                name="arrow-left"
                                size={24}
                                color={colors.white}
                            />

                            <Text style={styles.backText}>
                                Criar ambiente
                            </Text>
                        </TouchableOpacity>

                        <Text style={styles.headerTitle}>
                            Quem vamos cuidar?
                        </Text>

                        <Text style={styles.headerDescription}>
                            Cadastre as informações da pessoa
                            que receberá os cuidados.
                        </Text>

                    </View>

                    <View style={styles.content}>

                        <View style={styles.profile}>

                            <View style={styles.avatar}>
                                <MaterialCommunityIcons
                                    name="account-outline"
                                    size={46}
                                    color={colors.primary}
                                />
                            </View>

                            <Text style={styles.profileTitle}>
                                Perfil da pessoa cuidada
                            </Text>

                        </View>

                        <View style={styles.form}>

                            <Text style={styles.label}>
                                Nome completo *
                            </Text>

                            <TextInput
                                testID="idoso-nome"
                                accessibilityLabel="Nome completo"
                                style={styles.input}
                                placeholder="Ex.: Maria da Silva"
                                placeholderTextColor={colors.textSecondary}
                                value={nome}
                                onChangeText={setNome}
                                autoCapitalize="words"
                                maxLength={150}
                                editable={!salvando}
                            />

                            <Text style={styles.label}>
                                Data de nascimento *
                            </Text>

                            <View style={styles.dateContainer}>

                                <TextInput
                                    testID="idoso-nascimento"
                                    accessibilityLabel="Data de nascimento"
                                    style={styles.dateInput}
                                    placeholder="DD/MM/AAAA"
                                    placeholderTextColor={colors.textSecondary}
                                    value={dataNascimento}
                                    onChangeText={valor =>
                                        setDataNascimento(
                                            formatarDataNascimento(valor)
                                        )
                                    }
                                    keyboardType="number-pad"
                                    maxLength={10}
                                    editable={!salvando}
                                />

                                <MaterialCommunityIcons
                                    name="calendar-month-outline"
                                    size={24}
                                    color={colors.primary}
                                />

                            </View>

                            <Text style={styles.label}>
                                Observações (opcional)
                            </Text>

                            <TextInput
                                testID="idoso-observacoes"
                                accessibilityLabel="Observações"
                                style={[
                                    styles.input,
                                    styles.textArea
                                ]}
                                placeholder="Informações importantes sobre a pessoa cuidada..."
                                placeholderTextColor={colors.textSecondary}
                                value={observacoes}
                                onChangeText={setObservacoes}
                                multiline
                                maxLength={1000}
                                editable={!salvando}
                            />

                            <Text style={styles.counter}>
                                {observacoes.length}/1000
                            </Text>

                        </View>

                        <View style={styles.infoCard}>

                            <MaterialCommunityIcons
                                name="shield-check-outline"
                                size={28}
                                color={colors.primary}
                            />

                            <View style={styles.infoContent}>

                                <Text style={styles.infoTitle}>
                                    Você será o administrador
                                </Text>

                                <Text style={styles.infoDescription}>
                                    Poderá convidar e gerenciar
                                    os cuidadores da equipe.
                                </Text>

                            </View>

                        </View>

                        <TouchableOpacity
                            testID="idoso-cadastrar"
                            accessibilityRole="button"
                            activeOpacity={0.8}
                            disabled={salvando}
                            onPress={salvar}
                            style={[
                                styles.button,
                                salvando && styles.disabledButton
                            ]}
                        >

                            {salvando ? (
                                <ActivityIndicator
                                    color={colors.white}
                                />
                            ) : (
                                <>
                                    <Text style={styles.buttonText}>
                                        Criar ambiente de cuidado
                                    </Text>

                                    <MaterialCommunityIcons
                                        name="arrow-right"
                                        size={22}
                                        color={colors.white}
                                    />
                                </>
                            )}

                        </TouchableOpacity>

                        <Text style={styles.requiredText}>
                            * Campos obrigatórios
                        </Text>

                    </View>

                </ScrollView>

            </KeyboardAvoidingView>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: colors.primary
    },

    keyboardContainer: {
        flex: 1
    },

    scrollContent: {
        flexGrow: 1,
        backgroundColor: colors.background
    },

    header: {
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.xl,
        paddingTop: 16,
        paddingBottom: 30,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28
    },

    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 26
    },

    backText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.white
    },

    headerTitle: {
        fontSize: typography.title,
        fontWeight: '700',
        color: colors.white,
        marginBottom: 10
    },

    headerDescription: {
        fontSize: typography.body,
        lineHeight: 22,
        color: colors.primaryLight
    },

    content: {
        flex: 1,
        padding: spacing.xl
    },

    profile: {
        alignItems: 'center',
        marginBottom: 24
    },

    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12
    },

    profileTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text
    },

    form: {
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 18,
        marginBottom: 18
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 8
    },

    input: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.md,
        paddingHorizontal: 14,
        paddingVertical: 13,
        minHeight: 50,
        fontSize: typography.body,
        color: colors.text,
        marginBottom: 20
    },

    dateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.md,
        paddingHorizontal: 14,
        marginBottom: 20
    },

    dateInput: {
        flex: 1,
        minHeight: 50,
        fontSize: typography.body,
        color: colors.text
    },

    textArea: {
        minHeight: 110,
        textAlignVertical: 'top',
        marginBottom: 6
    },

    counter: {
        fontSize: 12,
        color: colors.textSecondary,
        textAlign: 'right'
    },

    infoCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        backgroundColor: colors.primaryLight,
        padding: spacing.lg,
        borderRadius: radius.lg,
        marginBottom: 24
    },

    infoContent: {
        flex: 1
    },

    infoTitle: {
        color: colors.primary,
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 5
    },

    infoDescription: {
        color: colors.textSecondary,
        fontSize: typography.caption,
        lineHeight: 19
    },

    button: {
        backgroundColor: colors.primary,
        borderRadius: radius.md,
        minHeight: 54,
        padding: 14,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10
    },

    disabledButton: {
        opacity: 0.6
    },

    buttonText: {
        color: colors.white,
        fontSize: typography.body,
        fontWeight: '700'
    },

    requiredText: {
        textAlign: 'center',
        color: colors.textSecondary,
        fontSize: 12,
        marginTop: 16
    }
});