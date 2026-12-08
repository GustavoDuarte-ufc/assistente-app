import React from 'react';

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../theme/colors';


function gerarIniciais(nome) {

    return nome
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(parte => parte.charAt(0).toUpperCase())
        .join('');
}


export default function CareMemberCard({
    membro,
    podeRemover = false,
    removendo = false,
    desabilitado = false,
    onRemover
    }) {

    const administrador =
        membro.papel === 'administrador';

    return (

        <View style={styles.card}>

            <View style={styles.avatar}>

                <Text style={styles.iniciais}>
                    {gerarIniciais(membro.nome)}
                </Text>

            </View>

            <View style={styles.informacoes}>

                <Text style={styles.nome}>
                    {membro.nome}
                </Text>

                <View style={styles.perfil}>

                    <Text style={styles.papel}>

                        {administrador
                            ? 'Administrador'
                            : 'Cuidador'}

                    </Text>

                    {membro.souEu && (

                        <View style={styles.identificacao}>

                            <Text style={styles.textoIdentificacao}>
                                Você
                            </Text>

                        </View>

                    )}

                </View>

            </View>

           {podeRemover &&
                !administrador &&
                !membro.souEu &&
                typeof onRemover === 'function' ? (

                <TouchableOpacity

                    testID={`remover-cuidador-${membro.id}`}

                    style={[
                        styles.botaoRemover,
                        desabilitado && styles.botaoDesabilitado
                    ]}

                    onPress={() => onRemover(membro)}

                    disabled={desabilitado || removendo}

                    accessibilityRole="button"

                    accessibilityLabel={`Remover ${membro.nome}`}

                >

                    {removendo ? (

                        <ActivityIndicator
                            size="small"
                            color={colors.danger}
                        />

                    ) : (

                        <MaterialCommunityIcons
                            name="account-minus-outline"
                            size={25}
                            color={colors.danger}
                        />

                    )}

                </TouchableOpacity>

            ) : (

                <MaterialCommunityIcons
                    name={
                        administrador
                            ? 'shield-check-outline'
                            : 'hand-heart-outline'
                    }
                    size={24}
                    color={colors.primary}
                />

            )}
        </View>
    );
}


const styles = StyleSheet.create({

    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 16,
        marginBottom: 10,
        gap: 12
    },

    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center'
    },

    iniciais: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.primary
    },

    informacoes: {
        flex: 1
    },

    nome: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 5
    },

    perfil: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8
    },

    papel: {
        fontSize: 13,
        color: colors.textSecondary
    },

    identificacao: {
        backgroundColor: colors.primaryLight,
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 3
    },

    textoIdentificacao: {
        fontSize: 11,
        fontWeight: '600',
        color: colors.primary
    },
    botaoRemover: {
        width: 44,
        height: 44,
        borderRadius: 10,
        backgroundColor: '#FDECEC',
        alignItems: 'center',
        justifyContent: 'center'
    },

    botaoDesabilitado: {
        opacity: 0.5
    }
});