import React from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import {
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { useCare } from '../contexts/CareContext';

import DashboardModules
  from '../components/DashboardModules';

import CareProfileCard
  from '../components/CareProfileCard';

export default function HomeScreen({
  navigation,
}) {
  const { usuario } = useAuth();

  const { modoOffline } = useCare();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.titulo}>
            Olá, {usuario.nome.split(' ')[0]}!
          </Text>

          <Text style={styles.subtitulo}>
            Vamos cuidar juntos.
          </Text>
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Configurações"
          testID="home-configuracoes"
          style={styles.configuracoes}
          onPress={() =>
            navigation.navigate('Settings')
          }
        >
          <MaterialCommunityIcons
            name="cog-outline"
            size={26}
            color="#205B4E"
          />
        </TouchableOpacity>
      </View>

      {modoOffline && (
        <View style={styles.aviso}>
          <MaterialCommunityIcons
            name="wifi-off"
            size={20}
            color="#92400E"
          />

          <Text style={styles.avisoTexto}>
            Dados salvos no dispositivo.
            Podem estar desatualizados.
          </Text>
        </View>
      )}

      <CareProfileCard />

      <DashboardModules
        ocupado={false}

        onMedicamentos={() =>
          navigation.navigate('SharedAgenda')
        }

        onRelatorios={() =>
          navigation.navigate('Reports')
        }

        onContatos={() =>
          navigation.navigate('Contacts')
        }

        onHistorico={() =>
          navigation.navigate('CareHistory')
        }

        onOrientacoes={() =>
          navigation.navigate('Guidance')
        }
      />

      <View style={styles.rodape}>
        <MaterialCommunityIcons
          name="heart-outline"
          size={19}
          color="#205B4E"
        />

        <Text style={styles.rodapeTexto}>
          Cuidar é estar presente.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7F5',
  },

  conteudo: {
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 12,
  },

  titulo: {
    fontSize: 27,
    fontWeight: '700',
    color: '#205B4E',
  },

  subtitulo: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 5,
  },

  configuracoes: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E5F1EB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  aviso: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  avisoTexto: {
    flex: 1,
    color: '#92400E',
    fontSize: 13,
  },

  rodape: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 30,
  },

  rodapeTexto: {
    fontSize: 13,
    color: '#64748B',
  },
});