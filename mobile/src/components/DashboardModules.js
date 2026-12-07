import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import {
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import { colors } from '../theme/colors';

import {
  spacing,
  radius,
  typography,
} from '../theme/tokens';

const modules = [
  {
    id: 'medicamentos',
    title: 'Medicamentos',
    description: 'Agenda e lembretes',
    icon: 'pill',
  },
  {
    id: 'relatorios',
    title: 'Relatórios',
    description: 'Registros de cuidado',
    icon: 'clipboard-text-outline',
  },
  {
    id: 'contatos',
    title: 'Contatos',
    description: 'Pessoas e endereços',
    icon: 'contacts-outline',
  },
  {
    id: 'historico',
    title: 'Histórico',
    description: 'Acontecimentos do cuidado',
    icon: 'history',
  },
  {
    id: 'orientacoes',
    title: 'Orientações',
    description: 'Vídeos e informações sobre cuidados',
    icon: 'book-open-variant',
  },
];

export default function DashboardModules({
  onMedicamentos,
  onRelatorios,
  onContatos,
  onHistorico,
  onOrientacoes,
  ocupado,
}) {
  const acoes = {
    medicamentos: onMedicamentos,
    relatorios: onRelatorios,
    contatos: onContatos,
    historico: onHistorico,
    orientacoes: onOrientacoes,
  };

  return (
    <View style={styles.section}>
      <Text
        accessibilityRole="header"
        style={styles.heading}
      >
        Funcionalidades
      </Text>

      <View style={styles.grid}>
        {modules.map(item => {
          const acao = acoes[item.id];

          const disponivel =
            typeof acao === 'function';

          const disabled =
            !disponivel || ocupado;

          return (
            <TouchableOpacity
              key={item.id}
              testID={`home-modulo-${item.id}`}
              accessibilityRole="button"

              accessibilityLabel={
                `${item.title}${disponivel
                  ? ''
                  : ', Em breve'}`
              }

              accessibilityState={{
                disabled: Boolean(disabled),
              }}

              disabled={disabled}
              onPress={acao}

              style={[
                styles.card,
                item.id === 'orientacoes' &&
                  styles.wide,
              ]}
            >
              <View style={styles.icon}>
                <MaterialCommunityIcons
                  name={item.icon}
                  size={24}
                  color={colors.primary}
                />
              </View>

              <Text style={styles.title}>
                {item.title}
              </Text>

              <Text style={styles.description}>
                {item.description}
              </Text>

              {!disponivel && (
                <Text style={styles.pending}>
                  Em breve
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.xl,
  },

  heading: {
    fontSize: typography.heading,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },

  card: {
    flexGrow: 1,
    flexBasis: '44%',
    minWidth: 130,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },

  wide: {
    flexBasis: '100%',
  },

  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    fontSize: typography.body,
    fontWeight: '700',
    color: colors.text,
  },

  description: {
    fontSize: typography.caption,
    color: colors.textSecondary,
  },

  pending: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
});