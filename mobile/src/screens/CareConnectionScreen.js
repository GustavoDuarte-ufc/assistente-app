import { spacing, radius, typography } from '../theme/tokens';
import React, { useState } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { useCare } from '../contexts/CareContext';
import { colors } from '../theme/colors';

export default function CareConnectionScreen() {

    const { fazerLogout } = useAuth();

    const {
        status,
        erro,
        atualizarAmbiente
    } = useCare();

    const [ocupado, setOcupado] = useState(false);

    const sessaoExpirada = status === 'sessao_expirada';

    async function tentarNovamente() {

        if (ocupado) return;

        try {
            setOcupado(true);

            await atualizarAmbiente();

        } finally {
            setOcupado(false);
        }
    }

    async function sair() {

        if (ocupado) return;

        try {
            setOcupado(true);

            await fazerLogout();

        } catch (erro) {

            Alert.alert(
                'Erro',
                'Não foi possível sair da conta.'
            );

        } finally {
            setOcupado(false);
        }
    }

    function confirmarSaida() {

        Alert.alert(
            'Sair da conta',
            'Os lembretes locais serão interrompidos até um novo login.',
            [
                {
                    text: 'Cancelar',
                    style: 'cancel'
                },
                {
                    text: 'Sair',
                    style: 'destructive',
                    onPress: sair
                }
            ]
        );
    }

    return (
        <SafeAreaView style={styles.container}>

            <View style={styles.content}>

                <View style={styles.brand}>
                    <MaterialCommunityIcons
                        name="hand-heart-outline"
                        size={28}
                        color={colors.primary}
                    />

                    <Text style={styles.brandText}>
                        Agenda App
                    </Text>
                </View>

                <View style={styles.iconContainer}>

                    <MaterialCommunityIcons
                        name={
                            sessaoExpirada
                                ? 'shield-alert-outline'
                                : 'wifi-off'
                        }
                        size={48}
                        color={colors.primary}
                    />

                </View>

                <Text style={styles.title}>
                    {sessaoExpirada
                        ? 'Sessão expirada'
                        : 'Não foi possível carregar o ambiente'}
                </Text>

                <Text style={styles.description}>
                    {erro ||
                        'Verifique sua conexão e tente novamente.'}
                </Text>

                <TouchableOpacity
                    style={styles.button}
                    disabled={ocupado}
                    onPress={
                        sessaoExpirada
                            ? confirmarSaida
                            : tentarNovamente
                    }
                >

                    {ocupado ? (

                        <ActivityIndicator
                            color={colors.white}
                        />

                    ) : (

                        <Text style={styles.buttonText}>
                            {sessaoExpirada
                                ? 'Entrar novamente'
                                : 'Tentar novamente'}
                        </Text>

                    )}

                </TouchableOpacity>

                {!sessaoExpirada && (

                    <TouchableOpacity
                        style={styles.logout}
                        onPress={confirmarSaida}
                        disabled={ocupado}
                    >

                        <MaterialCommunityIcons
                            name="logout"
                            size={20}
                            color={colors.textSecondary}
                        />

                        <Text style={styles.logoutText}>
                            Sair da conta
                        </Text>

                    </TouchableOpacity>

                )}

            </View>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: colors.background
    },

    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 28
    },

    brand: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 40
    },

    brandText: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.primary
    },

    iconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24
    },

    title: {
        fontSize: typography.title,
        fontWeight: '700',
        color: colors.text,
        textAlign: 'center',
        marginBottom: 12
    },

    description: {
        fontSize: typography.body,
        color: colors.textSecondary,
        lineHeight: 23,
        textAlign: 'center',
        marginBottom: 28
    },

    button: {
        width: '100%',
        backgroundColor: colors.primary,
        borderRadius: radius.md,
        padding: spacing.lg,
        alignItems: 'center'
    },

    buttonText: {
        color: colors.white,
        fontSize: typography.body,
        fontWeight: '700'
    },

    logout: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        padding: spacing.xl
    },

    logoutText: {
        color: colors.textSecondary,
        fontSize: 14
    }
});