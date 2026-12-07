import React from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet
} from 'react-native';

import {
    MaterialCommunityIcons
} from '@expo/vector-icons';

export default function CategoryCard({
    categoria,
    onPress
}) {

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={onPress}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={categoria.nome}
        >
            <View style={styles.iconeContainer}>

                <MaterialCommunityIcons
                    name={categoria.icone || 'book-open-variant'}
                    size={26}
                    color="#205B4E"
                />

            </View>

            <Text style={styles.titulo}>
                {categoria.nome}
            </Text>

            <Text style={styles.descricao}>
                {categoria.descricao}
            </Text>

            <View style={styles.rodape}>
                <MaterialCommunityIcons
                    name="chevron-right"
                    size={22}
                    color="#205B4E"
                />
            </View>

        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({

    card: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        borderWidth: 1,
        borderColor: '#DCE7E1',
        padding: 16,
        gap: 10
    },

    iconeContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: '#E5F1EB',
        justifyContent: 'center',
        alignItems: 'center'
    },

    titulo: {
        fontSize: 16,
        fontWeight: '700',
        color: '#183B32'
    },

    descricao: {
        fontSize: 13,
        lineHeight: 19,
        color: '#60786E'
    },

    rodape: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'flex-end'
    }
});