
import React from 'react';

import {
    View,
    Text,
    StyleSheet
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

const categorias = [
    {
        chave: 'pendentes',
        titulo: 'Pendentes',
        icone: 'time-outline',
        cor: '#A16207',
        fundo: '#FEF3C7'
    },
    {
        chave: 'aceitos',
        titulo: 'Aceitos',
        icone: 'checkmark-circle-outline',
        cor: '#205B4E',
        fundo: '#DCFCE7'
    },
    {
        chave: 'cancelados',
        titulo: 'Cancelados',
        icone: 'close-circle-outline',
        cor: '#64748B',
        fundo: '#E2E8F0'
    },
    {
        chave: 'expirados',
        titulo: 'Expirados',
        icone: 'calendar-outline',
        cor: '#B91C1C',
        fundo: '#FEE2E2'
    }
];

export default function InvitationSummary({ resumo }) {

    if (!resumo) {
        return null;
    }

    return (
        <View style={styles.container}>

            <Text style={styles.titulo}>
                Resumo dos convites
            </Text>

            <View style={styles.grid}>

                {categorias.map(categoria => (
                    <View
                        key={categoria.chave}
                        style={styles.card}
                        testID={`resumo-${categoria.chave}`}
                        accessible
                        accessibilityLabel={
                            `${categoria.titulo}: ${resumo[categoria.chave]}`
                        }
                    >
                        <View style={styles.cardHeader}>

                            <View
                                style={[
                                    styles.iconeContainer,
                                    {
                                        backgroundColor: categoria.fundo
                                    }
                                ]}
                            >
                                <Ionicons
                                    name={categoria.icone}
                                    size={23}
                                    color={categoria.cor}
                                />
                            </View>

                            <Text
                                style={[
                                    styles.quantidade,
                                    { color: categoria.cor }
                                ]}
                            >
                                {resumo[categoria.chave]}
                            </Text>

                        </View>

                        <Text style={styles.label}>
                            {categoria.titulo}
                        </Text>

                    </View>
                ))}

            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 20
    },

    titulo: {
        fontSize: 18,
        fontWeight: '700',
        color: '#205B4E',
        marginBottom: 12
    },

    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 12
    },

    card: {
        width: '48%',
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: '#E2E8E5'
    },

    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12
    },

    iconeContainer: {
        width: 42,
        height: 42,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center'
    },

    quantidade: {
        fontSize: 26,
        fontWeight: '700',
        flexShrink: 1,
        marginLeft: 8
    },

    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#475569'
    }
});
