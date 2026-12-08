
import React from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

const configuracoesStatus = {
    pendente: {
        titulo: 'Pendente',
        cor: '#A16207',
        fundo: '#FEF3C7'
    },

    aceito: {
        titulo: 'Aceito',
        cor: '#205B4E',
        fundo: '#DCFCE7'
    },

    cancelado: {
        titulo: 'Cancelado',
        cor: '#64748B',
        fundo: '#E2E8F0'
    },

    expirado: {
        titulo: 'Expirado',
        cor: '#B91C1C',
        fundo: '#FEE2E2'
    }
};

function formatarData(valor) {

    if (!valor) {
        return 'Não informada';
    }

    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) {
        return 'Data inválida';
    }

    return data.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

export default function InvitationCard({
    convite,
    administrador = false,
    onCancelar,
    cancelando = false,
    desabilitado = false
}) {

    if (!convite) {
        return null;
    }

    const status = configuracoesStatus[convite.status] || {
        titulo: 'Desconhecido',
        cor: '#64748B',
        fundo: '#E2E8F0'
    };

    const podeCancelar =
        administrador &&
        convite.status === 'pendente' &&
        typeof onCancelar === 'function';

    const bloqueado = cancelando || desabilitado;

    function solicitarCancelamento() {

        if (!podeCancelar || bloqueado) {
            return;
        }

        onCancelar(convite);
    }

    return (
        <View
            style={styles.card}
            testID={`convite-card-${convite.id}`}
        >

            <View style={styles.header}>

                <View style={styles.iconeContainer}>
                    <Ionicons
                        name="mail-outline"
                        size={23}
                        color="#205B4E"
                    />
                </View>

                <View style={styles.informacoes}>

                    <Text style={styles.email}>
                        {convite.email}
                    </Text>

                    <Text style={styles.data}>
                        Enviado em: {formatarData(convite.criadoEm)}
                    </Text>

                </View>

                <View
                    style={[
                        styles.status,
                        { backgroundColor: status.fundo }
                    ]}
                >
                    <Text
                        style={[
                            styles.statusTexto,
                            { color: status.cor }
                        ]}
                    >
                        {status.titulo}
                    </Text>
                </View>

            </View>

            {convite.status === 'pendente' && (
                <View style={styles.detalhe}>

                    <Ionicons
                        name="time-outline"
                        size={17}
                        color="#64748B"
                    />

                    <Text style={styles.detalheTexto}>
                        Expira em: {formatarData(convite.expiraEm)}
                    </Text>

                </View>
            )}

            {convite.status === 'aceito' && (
                <View style={styles.detalhe}>

                    <Ionicons
                        name="checkmark-circle-outline"
                        size={17}
                        color="#205B4E"
                    />

                    <Text style={styles.detalheTexto}>
                        Aceito em: {formatarData(convite.aceitoEm)}
                    </Text>

                </View>
            )}

            {convite.status === 'expirado' && (
                <View style={styles.detalhe}>

                    <Ionicons
                        name="calendar-outline"
                        size={17}
                        color="#B91C1C"
                    />

                    <Text style={styles.detalheTexto}>
                        Expirou em: {formatarData(convite.expiraEm)}
                    </Text>

                </View>
            )}

            {podeCancelar && (
                <View style={styles.footer}>

                    <TouchableOpacity
                        style={[
                            styles.botaoCancelar,
                            bloqueado && styles.botaoDesabilitado
                        ]}
                        onPress={solicitarCancelamento}
                        disabled={bloqueado}
                        accessibilityRole="button"
                        accessibilityLabel={
                            `Cancelar convite de ${convite.email}`
                        }
                        accessibilityState={{
                            disabled: bloqueado,
                            busy: cancelando
                        }}
                        testID={`cancelar-convite-${convite.id}`}
                    >

                        {cancelando ? (
                            <ActivityIndicator
                                size="small"
                                color="#B91C1C"
                            />
                        ) : (
                            <Ionicons
                                name="close-circle-outline"
                                size={19}
                                color="#B91C1C"
                            />
                        )}

                        <Text style={styles.botaoTexto}>
                            {cancelando
                                ? 'Cancelando...'
                                : 'Cancelar convite'}
                        </Text>

                    </TouchableOpacity>

                </View>
            )}

        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 15,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E2E8E5'
    },

    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10
    },

    iconeContainer: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: '#E8F2ED',
        alignItems: 'center',
        justifyContent: 'center'
    },

    informacoes: {
        flex: 1
    },

    email: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1E293B',
        marginBottom: 5
    },

    data: {
        fontSize: 12,
        color: '#64748B',
        lineHeight: 18
    },

    status: {
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 5
    },

    statusTexto: {
        fontSize: 11,
        fontWeight: '600'
    },

    detalhe: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 12
    },

    detalheTexto: {
        flex: 1,
        fontSize: 12,
        color: '#64748B'
    },

    footer: {
        borderTopWidth: 1,
        borderTopColor: '#E2E8E5',
        marginTop: 14,
        paddingTop: 6,
        alignItems: 'flex-end'
    },

    botaoCancelar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        minHeight: 44,
        paddingHorizontal: 8
    },

    botaoTexto: {
        fontSize: 13,
        fontWeight: '600',
        color: '#B91C1C'
    },

    botaoDesabilitado: {
        opacity: 0.5
    }
});