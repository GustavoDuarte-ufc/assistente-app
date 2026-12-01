import { spacing, radius, typography } from '../theme/tokens';
import React, { useState } from 'react';

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { colors } from '../theme/colors';

import CareOptionCard from '../components/CareOptionCard';

export default function CareEnvironmentScreen({ navigation }) {

    const { usuario, fazerLogout } = useAuth();

    const [saindo, setSaindo] = useState(false);

    function criarAmbiente() {
        navigation.navigate('ElderlyRegister');
    }

    function participarEquipe() {
        navigation.navigate('AcceptInvitation');
    }

    async function sair() {
        if (saindo) return;

        try {
            setSaindo(true);
            await fazerLogout();

        } catch (erro) {
            Alert.alert(
                'Erro',
                'Não foi possível sair da conta.'
            );

        } finally {
            setSaindo(false);
        }
    }

    function confirmarSaida() {
        Alert.alert(
            'Sair da conta',
            'Deseja sair? Os lembretes locais serão interrompidos até um novo login.',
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

    const primeiroNome = usuario?.nome?.trim().split(/\s+/)[0];

    return (
        <SafeAreaView style={styles.container}>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >

                <View style={styles.header}>

                    <View style={styles.brand}>

                        <MaterialCommunityIcons
                            name="hand-heart-outline"
                            size={32}
                            color={colors.white}
                        />

                        <Text style={styles.brandText}>
                            Agenda App
                        </Text>

                    </View>

                    <Text style={styles.headerTitle}>
                        O cuidado começa aqui.
                    </Text>

                    <Text style={styles.headerDescription}>
                        Organize o cuidado de quem é
                        importante para você.
                    </Text>

                </View>

                <View style={styles.content}>

                    <Text style={styles.welcome}>
                        {primeiroNome
                            ? `Olá, ${primeiroNome}!`
                            : 'Bem-vindo!'
                        }
                    </Text>

                    <Text style={styles.subtitle}>
                        Como você deseja começar?
                    </Text>

                    <CareOptionCard
                        icon="home-plus-outline"
                        title="Criar ambiente de cuidado"
                        description="Cadastre a pessoa que receberá os cuidados e convide outros cuidadores."
                        buttonTitle="Criar ambiente"
                        onPress={criarAmbiente}
                    />

                    <CareOptionCard
                        icon="account-group-outline"
                        title="Participar de uma equipe"
                        description="Utilize o código de convite recebido para ingressar em um ambiente de cuidado."
                        buttonTitle="Tenho um convite"
                        onPress={participarEquipe}
                        outlined
                    />

                    <TouchableOpacity
                        accessibilityRole="button"
                        style={styles.logout}
                        onPress={confirmarSaida}
                        disabled={saindo}
                    >

                        {saindo ? (
                            <ActivityIndicator
                                color={colors.primary}
                            />
                        ) : (
                            <>
                                <MaterialCommunityIcons
                                    name="logout"
                                    size={20}
                                    color={colors.textSecondary}
                                />

                                <Text style={styles.logoutText}>
                                    Sair da conta
                                </Text>
                            </>
                        )}

                    </TouchableOpacity>

                </View>

            </ScrollView>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.primary
    },

    scrollContent: {
        flexGrow: 1,
        backgroundColor: colors.background
    },

    header: {
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.xl,
        paddingTop: 20,
        paddingBottom: 32,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28
    },

    brand: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 30
    },

    brandText: {
        color: colors.white,
        fontSize: typography.heading,
        fontWeight: '700'
    },

    headerTitle: {
        color: colors.white,
        fontSize: typography.title,
        fontWeight: '700',
        marginBottom: 12
    },

    headerDescription: {
        color: colors.primaryLight,
        fontSize: typography.body,
        lineHeight: 23
    },

    content: {
        flex: 1,
        padding: spacing.xl
    },

    welcome: {
        fontSize: typography.title,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 6
    },

    subtitle: {
        fontSize: typography.body,
        color: colors.textSecondary,
        marginBottom: 24
    },

    logout: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        padding: spacing.lg
    },

    logoutText: {
        fontSize: 14,
        color: colors.textSecondary,
        fontWeight: '500'
    }
});