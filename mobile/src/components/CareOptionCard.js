import React from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../theme/colors';

export default function CareOptionCard({
    icon,
    title,
    description,
    buttonTitle,
    onPress,
    outlined = false
}) {
    return (
        <View style={styles.card}>

            <View style={styles.iconContainer}>
                <MaterialCommunityIcons
                    name={icon}
                    size={28}
                    color={colors.primary}
                />
            </View>

            <Text style={styles.title}>
                {title}
            </Text>

            <Text style={styles.description}>
                {description}
            </Text>

            <TouchableOpacity
                accessibilityRole="button"
                activeOpacity={0.8}
                onPress={onPress}
                style={[
                    styles.button,
                    outlined && styles.outlinedButton
                ]}
            >
                <Text
                    style={[
                        styles.buttonText,
                        outlined && styles.outlinedButtonText
                    ]}
                >
                    {buttonTitle}
                </Text>

                <MaterialCommunityIcons
                    name="arrow-right"
                    size={20}
                    color={
                        outlined
                            ? colors.primary
                            : colors.white
                    }
                />
            </TouchableOpacity>

        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: colors.border
    },

    iconContainer: {
        width: 52,
        height: 52,
        borderRadius: 14,
        backgroundColor: colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16
    },

    title: {
        fontSize: 19,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 8
    },

    description: {
        fontSize: 14,
        lineHeight: 21,
        color: colors.textSecondary,
        marginBottom: 20
    },

    button: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        minHeight: 48,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10
    },

    outlinedButton: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.primary
    },

    buttonText: {
        color: colors.white,
        fontSize: 15,
        fontWeight: '600'
    },

    outlinedButtonText: {
        color: colors.primary
    }
});