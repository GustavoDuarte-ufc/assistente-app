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

import * as Clipboard from 'expo-clipboard';

import { useAuth } from '../contexts/AuthContext';
import { colors } from '../theme/colors';

import { verificarConexao } from '../services/networkService';
import { aceitarConvite } from '../services/conviteService';

import {
    validarCodigoConvite
} from '../validators/conviteValidator';

export default function AcceptInvitationScreen({ navigation }) {

    const { sessao, usuario } = useAuth();
    const { atualizarAmbiente } = useCare();

    const [codigo, setCodigo] = useState('');
    const [salvando, setSalvando] = useState(false);

    const operacaoRef = useRef(false);
    const colagemRef = useRef(false);

    async function colarCodigo() {

        if (operacaoRef.current || colagemRef.current) return;
        colagemRef.current = true;

        try {
            const texto = await Clipboard.getStringAsync();

            if (operacaoRef.current) return;

            if (!texto.trim()) {
                Alert.alert(
                    'Atenção',
                    'Nenhum código encontrado na área de transferência.'
                );

                return;
            }

            setCodigo(validarCodigoConvite(texto));

        } catch (erro) {
            Alert.alert('Atenção', erro.message);
        } finally {
            colagemRef.current = false;
        }
    }

    async function participarEquipe() {

        if (operacaoRef.current) return;

        operacaoRef.current = true;
        setSalvando(true);

        try {

            const codigoValidado = validarCodigoConvite(codigo);

            const conectado = await verificarConexao();

            if (!conectado) {
                throw new Error(
                    'Você precisa de internet para participar de uma equipe.'
                );
            }

            if (!sessao?.token) {
                throw new Error('Sessão não encontrada.');
            }

            await aceitarConvite(
                sessao.token,
                codigoValidado
            );

            setCodigo('');

            // O AppNavigator troca o grupo de telas quando o vínculo é atualizado.
            // Não faça reset para Home a partir de uma tela que pode ser desmontada.
            try {
                await atualizarAmbiente();
            } catch {
                Alert.alert('Convite aceito', 'O vínculo foi criado. Entre novamente na conta para atualizar o ambiente.');
            }

        } catch (erro) {

            switch (erro.status) {

                case 401:
                    Alert.alert(
                        'Sessão expirada',
                        'Saia da conta e realize o login novamente.'
                    );
                    break;

                case 404:
                    Alert.alert(
                        'Convite não encontrado',
                        'Verifique o código e se o convite foi enviado para o e-mail da sua conta.'
                    );
                    break;

                case 409:
                    Alert.alert(
                        'Convite indisponível',
                        erro.message
                    );
                    break;

                case 410:
                    Alert.alert(
                        'Convite expirado',
                        'Solicite um novo convite ao administrador.'
                    );
                    break;

                default:
                    Alert.alert(
                        'Atenção',
                        erro.message
                    );
            }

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
                            style={styles.backButton}
                            onPress={() => navigation.goBack()}
                            disabled={salvando}
                        >

                            <MaterialCommunityIcons
                                name="arrow-left"
                                size={24}
                                color={colors.white}
                            />

                            <Text style={styles.backText}>
                                Participar de uma equipe
                            </Text>

                        </TouchableOpacity>

                        <Text style={styles.headerTitle}>
                            O cuidado é compartilhado.
                        </Text>

                        <Text style={styles.headerDescription}>
                            Ingresse em uma equipe e ajude a
                            cuidar de quem precisa.
                        </Text>

                    </View>

                    <View style={styles.content}>

                        <View style={styles.presentation}>

                            <View style={styles.iconContainer}>

                                <MaterialCommunityIcons
                                    name="email-check-outline"
                                    size={42}
                                    color={colors.primary}
                                />

                            </View>

                            <Text style={styles.title}>
                                Você recebeu um convite?
                            </Text>

                            <Text style={styles.description}>
                                Insira o código enviado pelo
                                administrador do ambiente de cuidado.
                            </Text>

                        </View>

                        <View style={styles.form}>

                            <Text style={styles.label}>
                                Código do convite
                            </Text>

                            <TextInput
                                testID="convite-codigo"
                                accessibilityLabel="Código do convite"
                                style={styles.input}
                                placeholder="Cole o código recebido..."
                                placeholderTextColor={colors.textSecondary}
                                value={codigo}
                                onChangeText={setCodigo}
                                autoCapitalize="none"
                                autoCorrect={false}
                                spellCheck={false}
                                multiline
                                maxLength={64}
                                editable={!salvando}
                            />

                            <View style={styles.inputActions}>

                                <TouchableOpacity
                                    testID="convite-colar"
                                    accessibilityRole="button"
                                    style={styles.clipboardButton}
                                    onPress={colarCodigo}
                                    disabled={salvando}
                                >

                                    <MaterialCommunityIcons
                                        name="clipboard-outline"
                                        size={20}
                                        color={colors.primary}
                                    />

                                    <Text style={styles.clipboardText}>
                                        Colar código
                                    </Text>

                                </TouchableOpacity>

                                <Text style={styles.counter}>
                                    {codigo.length}/64
                                </Text>

                            </View>

                        </View>

                        <View style={styles.accountCard}>

                            <MaterialCommunityIcons
                                name="account-circle-outline"
                                size={28}
                                color={colors.primary}
                            />

                            <View style={styles.infoContent}>

                                <Text style={styles.infoTitle}>
                                    Sua conta
                                </Text>

                                <Text style={styles.infoDescription}>
                                    {usuario?.email}
                                </Text>

                            </View>

                        </View>

                        <View style={styles.infoCard}>

                            <MaterialCommunityIcons
                                name="information-outline"
                                size={26}
                                color={colors.primary}
                            />

                            <View style={styles.infoContent}>

                                <Text style={styles.infoTitle}>
                                    Informações importantes
                                </Text>

                                <Text style={styles.infoDescription}>
                                    O convite é individual, possui
                                    validade de 24 horas e deve estar
                                    associado ao e-mail da sua conta.
                                </Text>

                            </View>

                        </View>

                        <TouchableOpacity
                            testID="convite-aceitar"
                            accessibilityRole="button"
                            activeOpacity={0.8}
                            onPress={participarEquipe}
                            disabled={salvando}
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
                                        Participar da equipe
                                    </Text>

                                    <MaterialCommunityIcons
                                        name="arrow-right"
                                        size={22}
                                        color={colors.white}
                                    />
                                </>

                            )}

                        </TouchableOpacity>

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
        color: colors.white,
        fontSize: 16,
        fontWeight: '600'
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

    presentation: {
        alignItems: 'center',
        marginBottom: 24
    },

    iconContainer: {
        width: 84,
        height: 84,
        borderRadius: 42,
        backgroundColor: colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 18
    },

    title: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.text,
        textAlign: 'center',
        marginBottom: 10
    },

    description: {
        fontSize: 14,
        lineHeight: 21,
        color: colors.textSecondary,
        textAlign: 'center'
    },

    form: {
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 18,
        marginBottom: 16
    },

    label: {
        fontSize: typography.body,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 12
    },

    input: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.md,
        padding: 14,
        minHeight: 100,
        fontSize: typography.body,
        color: colors.text,
        textAlignVertical: 'top',
        marginBottom: 14
    },

    inputActions: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },

    clipboardButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 8
    },

    clipboardText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.primary
    },

    counter: {
        fontSize: 12,
        color: colors.textSecondary
    },

    accountCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.lg,
        padding: spacing.lg,
        marginBottom: 16
    },

    infoCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        backgroundColor: colors.primaryLight,
        borderRadius: radius.lg,
        padding: spacing.lg,
        marginBottom: 24
    },

    infoContent: {
        flex: 1
    },

    infoTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.primary,
        marginBottom: 5
    },

    infoDescription: {
        fontSize: typography.caption,
        lineHeight: 19,
        color: colors.textSecondary
    },

    button: {
        backgroundColor: colors.primary,
        borderRadius: radius.md,
        minHeight: 54,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10
    },

    buttonText: {
        color: colors.white,
        fontSize: typography.body,
        fontWeight: '700'
    },

    disabledButton: {
        opacity: 0.6
    }
});