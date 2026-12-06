
import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
} from 'react';

import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';

import {
  useFocusEffect,
} from '@react-navigation/native';

import {
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { useCare } from '../contexts/CareContext';

import {
  listarRascunhos,
  excluirRascunho,
} from '../services/reportDraftService';

const MODOS = {
  audio: 'Áudio',
  texto: 'Texto',
  manual: 'Manual',
};

export default function ReportDraftsScreen({
  navigation,
}) {
  const { usuario } = useAuth();
  const { idosoId } = useCare();

  const [rascunhos, setRascunhos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const bloqueio = useRef(false);

  const ctx = useMemo(() => ({
    usuarioId: usuario?.id,
    idosoId,
  }), [usuario?.id, idosoId]);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');

    try {
      const dados = await listarRascunhos(ctx);

      setRascunhos(dados);

    } catch (e) {
      setErro(e.message);

    } finally {
      setCarregando(false);
    }
  }, [ctx]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  function confirmarExclusao(item) {
    Alert.alert(
      'Excluir rascunho',
      'O relato e o áudio armazenado serão removidos.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',

          onPress: async () => {
            if (bloqueio.current) return;

            bloqueio.current = true;

            try {
              await excluirRascunho(ctx, item.id);
              await carregar();

            } catch (e) {
              Alert.alert('Atenção', e.message);

            } finally {
              bloqueio.current = false;
            }
          },
        },
      ]
    );
  }

  function renderizar({ item }) {
    const descricao =
      item.rascunho?.content ||
      item.texto ||
      item.rascunho?.observations
        ?.map(o => o.description)
        .join(' • ') ||
      'Gravação de áudio armazenada.';

    return (
      <View style={styles.card}>
        <View style={styles.linha}>
          <View style={styles.icone}>
            <MaterialCommunityIcons
              name={
                item.modo === 'audio'
                  ? 'microphone-outline'
                  : 'file-document-outline'
              }
              size={25}
              color="#205B4E"
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitulo}>
              Relato por {MODOS[item.modo]}
            </Text>

            <Text style={styles.secundario}>
              {item.dataReferencia
                ?.split('-')
                .reverse()
                .join('/')}
            </Text>
          </View>
        </View>

        <Text
          style={styles.descricao}
          numberOfLines={3}
        >
          {descricao}
        </Text>

        <View style={styles.status}>
          <MaterialCommunityIcons
            name="cloud-off-outline"
            size={18}
            color="#92400E"
          />

          <Text style={styles.statusTexto}>
            {item.rascunho
              ? 'Aguardando revisão e envio'
              : 'Aguardando processamento'}
          </Text>
        </View>

        <View style={styles.acoes}>
          <TouchableOpacity
            onPress={() => navigation.navigate(
              'ReportForm',
              { draftId: item.id }
            )}
          >
            <Text style={styles.link}>
              Continuar relatório
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => confirmarExclusao(item)}
          >
            <Text style={styles.excluir}>
              Excluir
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={rascunhos}
        keyExtractor={item => item.id}
        renderItem={renderizar}
        refreshing={carregando}
        onRefresh={carregar}
        contentContainerStyle={styles.conteudo}

        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.titulo}>
              Rascunhos
            </Text>

            <Text style={styles.subtitulo}>
              Relatos armazenados neste dispositivo.
            </Text>

            <View style={styles.aviso}>
              <MaterialCommunityIcons
                name="information-outline"
                size={23}
                color="#205B4E"
              />

              <Text style={styles.avisoTexto}>
                Os rascunhos ainda não estão
                disponíveis para os outros cuidadores.
              </Text>
            </View>

            {!!erro && (
              <Text style={styles.excluir}>
                {erro}
              </Text>
            )}
          </View>
        }

        ListEmptyComponent={
          carregando ? (
            <ActivityIndicator color="#205B4E" />
          ) : !erro ? (
            <View style={styles.vazio}>
              <MaterialCommunityIcons
                name="folder-open-outline"
                size={48}
                color="#94A3B8"
              />

              <Text style={styles.subtitulo}>
                Nenhum rascunho armazenado.
              </Text>
            </View>
          ) : null
        }
      />
    </View>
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
    marginBottom: 20,
  },
  titulo: {
    fontSize: 25,
    fontWeight: '700',
    color: '#205B4E',
  },
  subtitulo: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 8,
  },
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5F1EB',
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
    gap: 10,
  },
  avisoTexto: {
    flex: 1,
    fontSize: 13,
    color: '#205B4E',
    lineHeight: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#DFE8E3',
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  icone: {
    width: 46,
    height: 46,
    backgroundColor: '#E5F1EB',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#183B32',
  },
  secundario: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  descricao: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 22,
    marginVertical: 14,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    padding: 10,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
  },
  statusTexto: {
    color: '#92400E',
    fontSize: 12,
    flex: 1,
  },
  acoes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  link: {
    color: '#205B4E',
    fontWeight: '700',
  },
  excluir: {
    color: '#B91C1C',
    fontWeight: '600',
  },
  vazio: {
    alignItems: 'center',
    paddingVertical: 40,
  },
});
