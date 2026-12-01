
import React, { useState, useRef } from 'react';

import {
    Modal,
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    Alert
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import {
    copiarCodigoConvite,
    compartilharConvite
} from '../services/conviteShareService';

import { colors } from '../theme/colors';

export default function InvitationSuccessModal({
    visivel,
    convite,
    onFechar
}) {

    const [copiado, setCopiado] = useState(false);
    const [ocupado, setOcupado] = useState(false);
    const [erro, setErro] = useState(null);

    const operacaoRef = useRef(false);

    if (!convite) {
        return null;
    }

    async function copiar() {

        if (operacaoRef.current) return;

        operacaoRef.current = true;
        setOcupado(true);
        setErro(null);

        try {

            await copiarCodigoConvite(convite.codigo);

            setCopiado(true);

        } catch {

            setErro('Não foi possível copiar o código.');

        } finally {

            operacaoRef.current = false;
            setOcupado(false);
        }
    }

    async function compartilhar() {

        if (operacaoRef.current) return;

        operacaoRef.current = true;
        setOcupado(true);
        setErro(null);

        try {

            await compartilharConvite(convite);

        } catch {

            setErro('Não foi possível compartilhar o convite.');

        } finally {

            operacaoRef.current = false;
            setOcupado(false);
        }
    }

    function solicitarFechamento() {

        if (operacaoRef.current) return;

        Alert.alert(
            'Concluir convite?',
            'Certifique-se de ter copiado ou compartilhado o código. Ele não poderá ser consultado novamente.',
            [
                {
                    text: 'Voltar',
                    style: 'cancel'
                },
                {
                    text: 'Concluir',
                    onPress: onFechar
                }
            ]
        );
    }

    const expiracao = new Date(
        convite.expiraEm
    ).toLocaleString('pt-BR');

    return (

        <Modal
            visible={visivel}
            transparent
            animationType="fade"
            onRequestClose={solicitarFechamento}
        >

            <View style={styles.overlay}>

                <View style={styles.modal}>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                    >

                        <View style={styles.iconeContainer}>

                            <MaterialCommunityIcons
                                name="check-circle-outline"
                                size={44}
                                color={colors.primary}
                            />

                        </View>

                        <Text style={styles.titulo}>
                            Convite criado com sucesso!
                        </Text>

                        <Text style={styles.descricao}>
                            Compartilhe o código com o cuidador convidado.
                        </Text>

                        <View style={styles.informacoes}>

                            <Text style={styles.label}>
                                Destinatário
                            </Text>

                            <Text style={styles.valor}>
                                {convite.email}
                            </Text>

                            <View style={styles.divisor} />

                            <Text style={styles.label}>
                                Código do convite
                            </Text>

                            <Text
                                selectable
                                style={styles.codigo}
                                testID="codigo-convite"
                            >
                                {convite.codigo}
                            </Text>

                            <View style={styles.divisor} />

                            <Text style={styles.label}>
                                Válido até
                            </Text>

                            <Text style={styles.valor}>
                                {expiracao}
                            </Text>

                        </View>

                        {erro && (

                            <Text
                                style={styles.erro}
                                testID="erro-compartilhamento"
                            >
                                {erro}
                            </Text>

                        )}

                        <TouchableOpacity
                            style={[
                                styles.botaoPrincipal,
                                ocupado && styles.desabilitado
                            ]}
                            onPress={copiar}
                            disabled={ocupado}
                            accessibilityRole="button"
                            testID="copiar-codigo-convite"
                        >

                            <MaterialCommunityIcons
                                name={
                                    copiado
                                        ? 'check'
                                        : 'content-copy'
                                }
                                size={22}
                                color="#FFFFFF"
                            />

                            <Text style={styles.textoPrincipal}>
                                {copiado
                                    ? 'Código copiado!'
                                    : 'Copiar código'}
                            </Text>

                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.botaoSecundario,
                                ocupado && styles.desabilitado
                            ]}
                            onPress={compartilhar}
                            disabled={ocupado}
                            accessibilityRole="button"
                            testID="compartilhar-convite"
                        >

                            <MaterialCommunityIcons
                                name="share-variant-outline"
                                size={22}
                                color={colors.primary}
                            />

                            <Text style={styles.textoSecundario}>
                                Compartilhar convite
                            </Text>

                        </TouchableOpacity>

                        {ocupado && (

                            <ActivityIndicator
                                color={colors.primary}
                                style={styles.carregamento}
                            />

                        )}

                        <View style={styles.aviso}>

                            <MaterialCommunityIcons
                                name="alert-outline"
                                size={22}
                                color="#A16207"
                            />

                            <Text style={styles.textoAviso}>
                                O código não poderá ser consultado
                                novamente após fechar esta janela.
                            </Text>

                        </View>

                        <TouchableOpacity
                            style={styles.botaoConcluir}
                            onPress={solicitarFechamento}
                            disabled={ocupado}
                            accessibilityRole="button"
                            testID="concluir-convite"
                        >

                            <Text style={styles.textoSecundario}>
                                Concluir
                            </Text>

                        </TouchableOpacity>

                    </ScrollView>

                </View>

            </View>

        </Modal>
    );
}

const styles = StyleSheet.create({

    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },

    modal: {
        width: '100%',
        maxWidth: 420,
        maxHeight: '90%',
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 24
    },

    iconeContainer: {
        width: 76,
        height: 76,
        borderRadius: 38,
        backgroundColor: '#DCFCE7',
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16
    },

    titulo: {
        fontSize: 21,
        fontWeight: '700',
        color: colors.primary,
        textAlign: 'center'
    },

    descricao: {
        fontSize: 14,
        color: colors.textSecondary,
        textAlign: 'center',
        marginTop: 8,
        marginBottom: 20,
        lineHeight: 21
    },

    informacoes: {
        backgroundColor: '#F0F5F2',
        borderRadius: 14,
        padding: 16,
        marginBottom: 18
    },

    label: {
        fontSize: 12,
        color: colors.textSecondary,
        marginBottom: 5
    },

    valor: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text
    },

    codigo: {
        fontSize: 13,
        lineHeight: 21,
        fontWeight: '600',
        color: colors.primary
    },

    divisor: {
        height: 1,
        backgroundColor: '#DDE7E1',
        marginVertical: 12
    },

    botaoPrincipal: {
        backgroundColor: colors.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        padding: 15,
        borderRadius: 12,
        marginBottom: 10
    },

    textoPrincipal: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '600'
    },

    botaoSecundario: {
        borderWidth: 1,
        borderColor: colors.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        padding: 15,
        borderRadius: 12
    },

    textoSecundario: {
        color: colors.primary,
        fontSize: 15,
        fontWeight: '600'
    },

    aviso: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        backgroundColor: '#FFFBEB',
        padding: 12,
        borderRadius: 10,
        marginTop: 18
    },

    textoAviso: {
        flex: 1,
        fontSize: 12,
        lineHeight: 18,
        color: '#A16207'
    },

    botaoConcluir: {
        padding: 16,
        alignItems: 'center',
        marginTop: 6
    },

    desabilitado: {
        opacity: 0.5
    },

    carregamento: {
        marginTop: 12
    },

    erro: {
        color: '#B91C1C',
        fontSize: 13,
        marginBottom: 12
    }

});
