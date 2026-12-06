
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

import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { useCare } from '../contexts/CareContext';

import {
  listarRelatorios,
  excluirRelatorio,
} from '../services/reportService';

import {
  contarRascunhos,
} from '../services/reportDraftService';

export default function ReportsScreen({ navigation }) {
  const { usuario, sessao } = useAuth();

  const {
    administrador,
    idosoId,
    modoOffline,
  } = useCare();

  const [relatorios, setRelatorios] = useState([]);
  const [rascunhos, setRascunhos] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [erroLocal, setErroLocal] = useState('');
  const [pagina, setPagina] = useState(1);
  const [total, setTotal] = useState(0);

  const bloqueio = useRef(false);
  const token = sessao?.token;

  const ctx = useMemo(() => ({
    usuarioId: usuario?.id,
    idosoId,
  }), [usuario?.id, idosoId]);

  const carregar = useCallback(async (numero = 1) => {
    if (bloqueio.current) return;

    bloqueio.current = true;

    setCarregando(true);
    setErro('');
    setErroLocal('');

    try {
      try {
        const quantidade = await contarRascunhos(ctx);
        setRascunhos(quantidade);

      } catch (e) {
        setErroLocal(
          'Não foi possível consultar os rascunhos locais.'
        );
      }

      try {
        const dados = await listarRelatorios(
          token,
          numero
        );

        setRelatorios(dados.relatorios || []);
        setPagina(numero);
        setTotal(dados.total || 0);

      } catch (e) {
        setRelatorios([]);
        setTotal(0);
        setPagina(1);

        setErro(
          e.status === 401
            ? 'Sessão expirada. Entre novamente quando estiver online.'
            : 'Relatórios compartilhados indisponíveis. Você ainda pode utilizar os rascunhos locais.'
        );
      }

    } finally {
      bloqueio.current = false;
      setCarregando(false);
    }
  }, [ctx, token]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  function confirmarExclusao(relatorio) {
    if (!administrador) return;

    Alert.alert(
      'Excluir relatório',
      'Deseja realmente excluir este relatório?',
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
            setCarregando(true);

            try {
              await excluirRelatorio(
                token,
                relatorio.id,
                relatorio.versao
              );

            } catch (e) {
              Alert.alert('Atenção', e.message);

            } finally {
              bloqueio.current = false;
              setCarregando(false);
              await carregar();
            }
          },
        },
      ]
    );
  }

  function formatarData(data) {
    return data?.split('-').reverse().join('/') || '';
  }

  function renderizarRelatorio({ item }) {
    const proprio =
      String(item.criadoPor) === String(usuario.id);

    const origem = {
      audio: 'Áudio',
      text: 'Texto',
      manual: 'Manual',
    }[item.source];

    return (
      <View style={styles.card}>
        <View style={styles.linha}>
          <View style={styles.icone}>
            <MaterialCommunityIcons
              name="clipboard-text-outline"
              size={25}
              color="#205B4E"
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitulo}>
              Relatório de cuidado
            </Text>

            <Text style={styles.secundario}>
              {formatarData(item.dataReferencia)}
              {' · '}{origem}
            </Text>
          </View>
        </View>

        <Text style={styles.descricao} numberOfLines={3}>
          {item.observations
            ?.map(o => o.description)
            .join(' • ')}
        </Text>

        <Text style={styles.secundario}>
          {item.observations?.length || 0} observações
          {proprio ? ' · Criado por você' : ''}
        </Text>

        <View style={styles.acoes}>
          <TouchableOpacity
            disabled={carregando}
            onPress={() => navigation.navigate(
              'ReportForm',
              {
                id: item.id,
                somenteLeitura: true,
              }
            )}
          >
            <Text style={styles.link}>
              Visualizar
            </Text>
          </TouchableOpacity>

          {proprio && (
            <TouchableOpacity
              disabled={carregando}
              onPress={() => navigation.navigate(
                'ReportForm',
                { id: item.id }
              )}
            >
              <Text style={styles.link}>
                Editar
              </Text>
            </TouchableOpacity>
          )}

          {administrador && (
            <TouchableOpacity
              disabled={carregando}
              onPress={() => confirmarExclusao(item)}
            >
              <Text style={styles.excluir}>
                Excluir
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={relatorios}
        keyExtractor={item => item.id}
        renderItem={renderizarRelatorio}
        contentContainerStyle={styles.conteudo}
        refreshing={carregando}
        onRefresh={() => carregar()}

        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.titulo}>
              Relatórios de cuidado
            </Text>

            <Text style={styles.subtitulo}>
              Registre e acompanhe a rotina da pessoa assistida.
            </Text>

            <TouchableOpacity
              style={styles.botao}
              onPress={() => navigation.navigate(
                'ReportForm'
              )}
            >
              <MaterialCommunityIcons
                name="plus"
                size={24}
                color="#FFFFFF"
              />

              <Text style={styles.botaoTexto}>
                Novo relatório
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.botaoRascunhos}
              onPress={() => navigation.navigate(
                'ReportDrafts'
              )}
            >
              <MaterialCommunityIcons
                name="folder-open-outline"
                size={25}
                color="#205B4E"
              />

              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitulo}>
                  Rascunhos
                </Text>

                <Text style={styles.secundario}>
                  Armazenados neste dispositivo
                </Text>
              </View>

              <View style={styles.contador}>
                <Text style={styles.contadorTexto}>
                  {rascunhos}
                </Text>
              </View>

              <MaterialCommunityIcons
                name="chevron-right"
                size={22}
                color="#205B4E"
              />
            </TouchableOpacity>

            {(modoOffline || !!erro) && (
              <View style={styles.aviso}>
                <MaterialCommunityIcons
                  name="cloud-off-outline"
                  size={22}
                  color="#92400E"
                />

                <Text style={styles.avisoTexto}>
                  {erro ||
                    'Ambiente offline. Você pode salvar novos relatos como rascunhos.'}
                </Text>
              </View>
            )}

            {!!erroLocal && (
              <Text style={styles.excluir}>
                {erroLocal}
              </Text>
            )}

            <Text style={styles.secao}>
              Relatórios compartilhados
            </Text>
          </View>
        }

        ListEmptyComponent={
          carregando ? (
            <ActivityIndicator color="#205B4E" />
          ) : !erro ? (
            <View style={styles.vazio}>
              <MaterialCommunityIcons
                name="clipboard-text-outline"
                size={48}
                color="#94A3B8"
              />

              <Text style={styles.subtitulo}>
                Nenhum relatório cadastrado.
              </Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.botaoRascunhos}
              onPress={() => carregar()}
            >
              <MaterialCommunityIcons
                name="refresh"
                size={22}
                color="#205B4E"
              />

              <Text style={styles.link}>
                Tentar novamente
              </Text>
            </TouchableOpacity>
          )
        }

        ListFooterComponent={
          total > 30 ? (
            <View style={styles.acoes}>
              <TouchableOpacity
                disabled={pagina === 1 || carregando}
                onPress={() => carregar(pagina - 1)}
              >
                <Text style={styles.link}>
                  Anterior
                </Text>
              </TouchableOpacity>

              <Text style={styles.secundario}>
                Página {pagina} de {Math.ceil(total / 30)}
              </Text>

              <TouchableOpacity
                disabled={
                  pagina * 30 >= total || carregando
                }
                onPress={() => carregar(pagina + 1)}
              >
                <Text style={styles.link}>
                  Próxima
                </Text>
              </TouchableOpacity>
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
  secao: {
    fontSize: 18,
    fontWeight: '700',
    color: '#183B32',
    marginTop: 24,
  },
  botao: {
    backgroundColor: '#205B4E',
    borderRadius: 12,
    padding: 15,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  botaoRascunhos: {
    backgroundColor: '#E5F1EB',
    padding: 15,
    borderRadius: 12,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  contador: {
    minWidth: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#205B4E',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 7,
  },
  contadorTexto: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 10,
    marginTop: 15,
    gap: 8,
  },
  avisoTexto: {
    flex: 1,
    color: '#92400E',
    fontSize: 13,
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
    backgroundColor: '#E5F1EB',
    width: 46,
    height: 46,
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
    color: '#334155',
    fontSize: 14,
    lineHeight: 22,
    marginVertical: 14,
  },
  acoes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 8,
    gap: 12,
  },
  link: {
    color: '#205B4E',
    fontWeight: '700',
  },
  excluir: {
    color: '#B91C1C',
    fontWeight: '700',
  },
  vazio: {
    alignItems: 'center',
    paddingVertical: 40,
  },
});
