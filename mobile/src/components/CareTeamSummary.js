import React from 'react';

import {
    View,
    Text,
    StyleSheet
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../theme/colors';


function SummaryItem({ icon, valor, titulo }) {

    return (

        <View style={styles.item}>

            <MaterialCommunityIcons
                name={icon}
                size={25}
                color={colors.primary}
            />

            <Text style={styles.valor}>
                {valor}
            </Text>

            <Text style={styles.titulo}>
                {titulo}
            </Text>

        </View>

    );
}


export default function CareTeamSummary({ total, resumo }) {

    return (

        <View style={styles.container}>

            <SummaryItem
                icon="account-group-outline"
                valor={total}
                titulo="Membros"
            />

            <View style={styles.divisor} />

            <SummaryItem
                icon="shield-check-outline"
                valor={resumo.administradores}
                titulo="Admin."
            />

            <View style={styles.divisor} />

            <SummaryItem
                icon="hand-heart-outline"
                valor={resumo.cuidadores}
                titulo="Cuidadores"
            />

        </View>

    );
}


const styles = StyleSheet.create({

    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.border,
        paddingVertical: 20,
        marginBottom: 24
    },

    item: {
        flex: 1,
        alignItems: 'center',
        gap: 6
    },

    valor: {
        fontSize: 27,
        fontWeight: '700',
        color: colors.primary
    },

    titulo: {
        fontSize: 12,
        color: colors.textSecondary
    },

    divisor: {
        width: 1,
        height: 55,
        backgroundColor: colors.border
    }
});