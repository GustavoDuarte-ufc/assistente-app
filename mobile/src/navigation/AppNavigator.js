import React from 'react';

import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import {
  NavigationContainer,
} from '@react-navigation/native';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import { useAuth } from '../contexts/AuthContext';
import { useCare } from '../contexts/CareContext';

import { colors } from '../theme/colors';

import SharedAgendaRuntime
  from '../components/SharedAgendaRuntime';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import SettingsScreen from '../screens/SettingsScreen';

import SharedAgendaScreen
  from '../screens/SharedAgendaScreen';

import CareTeamScreen
  from '../screens/CareTeamScreen';

import CareInvitationsScreen
  from '../screens/CareInvitationsScreen';

import CareEnvironmentScreen
  from '../screens/CareEnvironmentScreen';

import ElderlyRegisterScreen
  from '../screens/ElderlyRegisterScreen';

import AcceptInvitationScreen
  from '../screens/AcceptInvitationScreen';

import CareConnectionScreen
  from '../screens/CareConnectionScreen';

import ReportsScreen
  from '../screens/ReportsScreen';

import ReportFormScreen
  from '../screens/ReportFormScreen';

import ReportDraftsScreen
  from '../screens/ReportDraftsScreen';

import ContactsScreen
  from '../screens/ContactsScreen';

import ContactFormScreen
  from '../screens/ContactFormScreen';

import GuidanceScreen
  from '../screens/GuidanceScreen';

import GuidanceCategoryScreen
  from '../screens/GuidanceCategoryScreen';

import GuidanceDetailScreen
  from '../screens/GuidanceDetailScreen';

import GuidanceFavoritesScreen
  from '../screens/GuidanceFavoritesScreen';

import CareHistoryScreen
  from '../screens/CareHistoryScreen';

import CareHistoryDetailScreen
  from '../screens/CareHistoryDetailScreen';

const Stack = createNativeStackNavigator();

function LoadingScreen() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator
        size="large"
        color={colors.primary}
      />

      <Text style={styles.loadingText}>
        Carregando ambiente de cuidado...
      </Text>
    </View>
  );
}

export default function AppNavigator() {
  const {
    autenticado,
    inicializando,
    usuario,
  } = useAuth();

  const {
    status,
    carregando,
    possuiVinculo,
    idosoId,
    administrador,
  } = useCare();

  const verificandoAmbiente =
    autenticado &&
    (carregando || status === 'inativo');

  return (
    <>
      <SharedAgendaRuntime />

      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: colors.primary,
            },

            headerTintColor: colors.white,

            headerTitleStyle: {
              fontWeight: '600',
            },

            headerShadowVisible: false,

            contentStyle: {
              backgroundColor: colors.background,
            },
          }}
        >
          {inicializando || verificandoAmbiente ? (

            <Stack.Group navigationKey="loading">
              <Stack.Screen
                name="Loading"
                component={LoadingScreen}
                options={{
                  headerShown: false,
                }}
              />
            </Stack.Group>

          ) : !autenticado ? (

            <Stack.Group navigationKey="auth">
              <Stack.Screen
                name="Login"
                component={LoginScreen}
              />

              <Stack.Screen
                name="Cadastro"
                component={RegisterScreen}
              />
            </Stack.Group>

          ) : possuiVinculo ? (

            <Stack.Group
              navigationKey={
                `care-${usuario.id}-${idosoId}`
              }
            >
              <Stack.Screen
                name="Home"
                component={HomeScreen}
              />

              <Stack.Screen
                name="Settings"
                component={SettingsScreen}
                options={{
                  title: 'Configurações',
                }}
              />

              <Stack.Screen
                name="SharedAgenda"
                component={SharedAgendaScreen}
                options={{
                  title: 'Medicamentos',
                }}
              />

              <Stack.Screen
                name="Reports"
                component={ReportsScreen}
                options={{
                  title: 'Relatórios',
                }}
              />

              <Stack.Screen
                name="ReportForm"
                component={ReportFormScreen}
                options={{
                  title: 'Registro de cuidado',
                }}
              />

              <Stack.Screen
                name="ReportDrafts"
                component={ReportDraftsScreen}
                options={{
                  title: 'Rascunhos',
                }}
              />

              <Stack.Screen
                name="Contacts"
                component={ContactsScreen}
                options={{
                  title: 'Contatos e endereços',
                }}
              />

              <Stack.Screen
                name="CareHistory"
                component={CareHistoryScreen}
                options={{
                  title: 'Histórico',
                }}
              />

              <Stack.Screen
                name="CareHistoryDetail"
                component={CareHistoryDetailScreen}
                options={{
                  title: 'Acontecimento',
                }}
              />

              <Stack.Screen
                name="Guidance"
                component={GuidanceScreen}
                options={{
                  title: 'Orientações',
                }}
              />

              <Stack.Screen
                name="GuidanceCategory"
                component={GuidanceCategoryScreen}
                options={{
                  title: 'Categoria',
                }}
              />

              <Stack.Screen
                name="GuidanceDetail"
                component={GuidanceDetailScreen}
                options={{
                  title: 'Orientação',
                }}
              />

              <Stack.Screen
                name="GuidanceFavorites"
                component={GuidanceFavoritesScreen}
                options={{
                  title: 'Favoritos',
                }}
              />

              <Stack.Screen
                name="CareTeam"
                component={CareTeamScreen}
                options={{
                  headerShown: false,
                }}
              />

              {administrador && (
                <>
                  <Stack.Screen
                    name="ContactForm"
                    component={ContactFormScreen}
                    options={{
                      title: 'Informações importantes',
                    }}
                  />

                  <Stack.Screen
                    name="CareInvitations"
                    component={CareInvitationsScreen}
                    options={{
                      headerShown: false,
                    }}
                  />
                </>
              )}
            </Stack.Group>

          ) : status === 'sem_vinculo' ? (

            <Stack.Group
              navigationKey={
                `onboarding-${usuario.id}`
              }
            >
              <Stack.Screen
                name="CareEnvironment"
                component={CareEnvironmentScreen}
                options={{
                  headerShown: false,
                }}
              />

              <Stack.Screen
                name="ElderlyRegister"
                component={ElderlyRegisterScreen}
                options={{
                  headerShown: false,
                }}
              />

              <Stack.Screen
                name="AcceptInvitation"
                component={AcceptInvitationScreen}
                options={{
                  headerShown: false,
                }}
              />
            </Stack.Group>

          ) : (

            <Stack.Group
              navigationKey={
                `connection-${usuario.id}`
              }
            >
              <Stack.Screen
                name="CareConnection"
                component={CareConnectionScreen}
                options={{
                  headerShown: false,
                }}
              />
            </Stack.Group>

          )}
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    marginTop: 16,
    color: colors.textSecondary,
    fontSize: 15,
  },
});