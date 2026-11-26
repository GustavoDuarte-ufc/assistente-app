import React from 'react';

import {
    View,
    Text,
    StyleSheet
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useCare } from '../contexts/CareContext';
import { colors } from '../theme/colors';

export default function CareProfileCard() {

    const {
        idoso,
        papel,
        possuiVinculo,
        modoOffline,
        atualizadoEm,
        erro
    } = useCare();

    if (!possuiVinculo || !idoso) {
        return null;
    }

    const administrador = papel === 'administrador';

    const nomePerfil = administrador
        ? 'Administrador'
        : 'Cuidador';

    const ultimaAtualizacao = atualizadoEm
        ? new Date(atualizadoEm).toLocaleString('pt-BR')
        : 'Indisponível';

    return (
        <View style={styles.card}>

            <View style={styles.header}>

                <View style={styles.avatar}>

                    <MaterialCommunityIcons
                        name="account-outline"
                        size={30}
                        color={colors.primary}
                    />

                </View>

                <View style={styles.profile}>

                    <Text style={styles.label}>
                        Ambiente de cuidado
                    </Text>

                    <Text style={styles.name}>
                        {idoso.nome}
                    </Text>

                </View>

            </View>

            <View style={styles.divider} />

            <View style={styles.role}>

                <MaterialCommunityIcons
                    name={
                        administrador
                            ? 'shield-check-outline'
                            : 'account-group-outline'
                    }
                    size={22}
                    color={colors.primary}
                />

                <Text style={styles.roleText}>
                    {nomePerfil}
                </Text>

            </View>

            {modoOffline ? (

                <View style={styles.offlineBox}>

                    <View style={styles.statusRow}>

                        <MaterialCommunityIcons
                            name="wifi-off"
                            size={20}
                            color="#946200"
                        />

                        <Text style={styles.offlineTitle}>
                            Modo offline
                        </Text>

                    </View>

                    <Text style={styles.offlineText}>
                        Vínculo não verificado.
                    </Text>

                    <Text style={styles.offlineText}>
                        Última consulta: {ultimaAtualizacao}
                    </Text>

                </View>

            ) : (

                <View style={styles.statusRow}>

                    <MaterialCommunityIcons
                        name="check-circle-outline"
                        size={20}
                        color={colors.success}
                    />

                    <Text style={styles.onlineText}>
                        Vínculo verificado
                    </Text>

                </View>

            )}

            {!modoOffline && erro && (

                <Text style={styles.offlineText}>
                    {erro}
                </Text>

            )}

        </View>
    );
}

const styles = StyleSheet.create({

    card: {
        backgroundColor: colors.surface,
        borderRadius: 16,
        padding: 18,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: 16,
        gap: 14
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },

    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center'
    },

    profile: {
        flex: 1
    },

    label: {
        fontSize: 12,
        color: colors.textSecondary,
        marginBottom: 4
    },

    name: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.text
    },

    divider: {
        height: 1,
        backgroundColor: colors.border
    },

    role: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },

    roleText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.primary
    },

    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },

    onlineText: {
        fontSize: 13,
        color: colors.success
    },

    offlineBox: {
        backgroundColor: '#FFF4DB',
        borderRadius: 10,
        padding: 12,
        gap: 6
    },

    offlineTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#946200'
    },

    offlineText: {
        fontSize: 12,
        color: '#946200',
        lineHeight: 18
    }
});