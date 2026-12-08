
import React, { useState } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Modal,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../theme/colors';

export default function CreateInvitationModal({
    visivel,
    criando,
    erro,
    onFechar,
    onCriar
}) {

    const [email, setEmail] = useState('');

    function fechar() {

        if (criando) return;

        setEmail('');
        onFechar();
    }

    function enviar() {

        if (criando) return;

        onCriar(email);
    }

    return (

        <Modal
            visible={visivel}
            transparent
            animationType="fade"
            onRequestClose={fechar}
        >

            <KeyboardAvoidingView
                style={styles.fundo}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >

                <ScrollView
                    contentContainerStyle={styles.area}
                    keyboardShouldPersistTaps="handled"
                >

                    <View style={styles.modal}>

                        <View style={styles.cabecalho}>

                            <View style={styles.icone}>

                                <MaterialCommunityIcons
                                    name="account-plus-outline"
                                    size={30}
                                    color={colors.primary}
                                />

                            </View>

                            <TouchableOpacity
                                onPress={fechar}
                                disabled={criando}
                                accessibilityRole="button"
                                accessibilityLabel="Fechar formulário"
                            >

                                <MaterialCommunityIcons
                                    name="close"
                                    size={26}
                                    color={colors.textSecondary}
                                />

                            </TouchableOpacity>

                        </View>

                        <Text style={styles.titulo}>
                            Novo convite
                        </Text>

                        <Text style={styles.descricao}>
                            Informe o e-mail cadastrado do cuidador
                            que deseja adicionar à sua equipe.
                        </Text>

                        <Text style={styles.label}>
                            E-mail do cuidador
                        </Text>

                        <View style={styles.campo}>

                            <MaterialCommunityIcons
                                name="email-outline"
                                size={22}
                                color={colors.textSecondary}
                            />

                            <TextInput
                                style={styles.input}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="cuidador@exemplo.com"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                editable={!criando}
                                accessibilityLabel="E-mail do cuidador"
                                testID="email-convite"
                            />

                        </View>

                        {erro ? (

                            <Text
                                style={styles.erro}
                                accessibilityLiveRegion="polite"
                                testID="erro-criacao-convite"
                            >
                                {erro}
                            </Text>

                        ) : null}

                        <View style={styles.orientacao}>

                            <MaterialCommunityIcons
                                name="information-outline"
                                size={22}
                                color={colors.primary}
                            />

                            <Text style={styles.textoOrientacao}>
                                O cuidador precisa possuir uma conta
                                e não pode estar vinculado a outro
                                ambiente de cuidado.
                            </Text>

                        </View>

                        <TouchableOpacity
                            style={[
                                styles.botao,
                                criando && styles.desabilitado
                            ]}
                            onPress={enviar}
                            disabled={criando}
                            accessibilityRole="button"
                            accessibilityState={{
                                disabled: criando,
                                busy: criando
                            }}
                            testID="confirmar-criacao-convite"
                        >

                            {criando ? (

                                <ActivityIndicator
                                    color={colors.white}
                                />

                            ) : (

                                <Text style={styles.textoBotao}>
                                    Gerar convite
                                </Text>

                            )}

                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.botaoCancelar}
                            onPress={fechar}
                            disabled={criando}
                            accessibilityRole="button"
                            testID="cancelar-formulario-convite"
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
        backgroundColor: 'rgba(0,0,0,0.5)'
    },

    area: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 22
    },

    modal: {
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 24
    },

    cabecalho: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20
    },

    icone: {
        backgroundColor: colors.primaryLight,
        padding: 14,
        borderRadius: 14
    },

    titulo: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.primary,
        marginBottom: 10
    },

    descricao: {
        fontSize: 14,
        color: colors.textSecondary,
        lineHeight: 21,
        marginBottom: 22
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 8
    },

    campo: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 12,
        paddingHorizontal: 12,
        gap: 10
    },

    input: {
        flex: 1,
        fontSize: 14,
        color: colors.text,
        paddingVertical: 14
    },

    erro: {
        color: '#B91C1C',
        fontSize: 13,
        lineHeight: 19,
        marginTop: 10
    },

    orientacao: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: colors.primaryLight,
        padding: 14,
        borderRadius: 12,
        marginVertical: 20,
        gap: 10
    },

    textoOrientacao: {
        flex: 1,
        fontSize: 12,
        lineHeight: 19,
        color: colors.primary
    },

    botao: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 50,
        padding: 14
    },

    textoBotao: {
        color: colors.white,
        fontWeight: '700',
        fontSize: 15
    },

    desabilitado: {
        opacity: 0.6
    },

    botaoCancelar: {
        alignItems: 'center',
        padding: 15,
        marginTop: 5
    },

    textoCancelar: {
        color: colors.textSecondary,
        fontWeight: '600',
        fontSize: 14
    }

});
