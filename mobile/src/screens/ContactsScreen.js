
import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
} from 'react';

import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
  AppState,
  StyleSheet,
} from 'react-native';

import {
  useFocusEffect,
} from '@react-navigation/native';

import * as Network from 'expo-network';

import {
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { useCare } from '../contexts/CareContext';

import {
  atualizarContatos,
  consultarContatosLocais,
  verificarConexaoContatos,
  editarRegistro,
  excluirRegistro,
} from '../services/contactService';

import {
  salvarRegistroLocal,
  excluirRegistroLocal,
  limparRegistrosLocais,
} from '../services/contactOfflineService';

import {
  CATEGORIAS,
  ICONES,
  formatarEndereco,
  normalizarBusca,
} from '../constants/contactConstants';

function Acao({
  icone,
  titulo,
  onPress,
  disabled = false,
  perigo = false,
}) {
  const cor = perigo
    ? '#B91C1C'
    : '#205B4E';

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={titulo}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.acao,
        perigo && styles.acaoPerigo,
        disabled && styles.desabilitado,
      ]}
    >
      <MaterialCommunityIcons
        name={icone}
        size={18}
        color={cor}
      />

      <Text style={[
        styles.acaoTexto,
        { color: cor },
      ]}>
        {titulo}
      </Text>
    </TouchableOpacity>
  );
}

function formatarData(valor) {
  if (!valor) return '';

  const data = new Date(valor);

  if (!Number.isFinite(data.getTime())) {
    return '';
  }

  return data.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ContactsScreen({
  navigation,
}) {
  const { usuario, sessao } = useAuth();

  const {
    administrador,
    idosoId,
  } = useCare();

  const token = sessao?.token;

  const contexto = useMemo(() => ({
    usuarioId: usuario?.id,
    idosoId,
  }), [usuario?.id, idosoId]);

  const [tipo, setTipo] = useState('contato');
  const [busca, setBusca] = useState('');

  const [
    somenteFavoritos,
    setSomenteFavoritos,
  ] = useState(false);

  const [registros, setRegistros] = useState([]);

  const [carregando, setCarregando] =
    useState(true);

  const [ocupado, setOcupado] = useState(false);
  const [online, setOnline] = useState(false);
  const [erro, setErro] = useState('');

  const [
    acessoNegado,
    setAcessoNegado,
  ] = useState(false);

  const [
    ultimaSincronizacao,
    setUltimaSincronizacao,
  ] = useState(null);

  const ativo = useRef(false);
  const bloqueio = useRef(false);
  const carregamento = useRef(null);

  const podeAlterar =
    administrador &&
    online &&
    !acessoNegado &&
    !ocupado &&
    !carregando;

  const lerCache = useCallback(async () => {
    const dados =
      await consultarContatosLocais(contexto);

    if (ativo.current) {
      setRegistros(dados.registros);

      setUltimaSincronizacao(
        dados.sincronizadoEm
      );
    }

    return dados;
  }, [contexto]);

  const carregar = useCallback(async () => {
    if (!ativo.current) return;

    if (carregamento.current) {
      return carregamento.current;
    }

    const operacao = (async () => {
      setCarregando(true);
      setErro('');

      try {
        // Exibe imediatamente os dados locais.
        await lerCache();

        const conectado =
          await verificarConexaoContatos();

        if (!ativo.current) return;

        setOnline(conectado);

        if (!conectado) return;

        // Atualiza os dados a partir do servidor.
        const resultado =
          await atualizarContatos(
            contexto,
            token
          );

        if (!ativo.current) return;

        if (resultado.sincronizado) {
          setAcessoNegado(false);
          await lerCache();

        } else {
          setOnline(false);
        }

      } catch (e) {
        if (!ativo.current) return;

        if (
          e.status === 401 ||
          e.status === 403
        ) {
          setAcessoNegado(true);
          setRegistros([]);
          setUltimaSincronizacao(null);

          setErro(
            'Acesso indisponível. Verifique sua sessão e seu vínculo com a pessoa assistida.'
          );

        } else {
          setErro(
            'Não foi possível atualizar os registros. Os dados locais podem estar desatualizados.'
          );
        }

      } finally {
        if (ativo.current) {
          setCarregando(false);
        }
      }
    })();

    carregamento.current = operacao;

    try {
      return await operacao;

    } finally {
      if (
        carregamento.current === operacao
      ) {
        carregamento.current = null;
      }
    }

  }, [contexto, token, lerCache]);

  // SINCRONIZAR AO ABRIR A TELA,
  // RECUPERAR CONEXÃO OU VOLTAR AO APP.

  useFocusEffect(
    useCallback(() => {
      ativo.current = true;

      let conexaoAnterior = null;

      carregar();

      const listener =
        Network.addNetworkStateListener(
          estado => {
            if (!ativo.current) return;

            const conectado =
              estado.isConnected === true &&
              estado.isInternetReachable !== false;

            setOnline(conectado);

            const recuperouConexao =
              conectado &&
              conexaoAnterior !== true;

            conexaoAnterior = conectado;

            if (
              recuperouConexao &&
              !bloqueio.current
            ) {
              carregar();
            }
          }
        );

      const appListener =
        AppState.addEventListener(
          'change',
          estado => {
            if (
              estado === 'active' &&
              !bloqueio.current
            ) {
              carregar();
            }
          }
        );

      return () => {
        ativo.current = false;

        listener.remove();
        appListener.remove();
      };

    }, [carregar])
  );

  // PESQUISA E FILTROS LOCAIS

  const registrosFiltrados = useMemo(() => {
    if (acessoNegado) return [];

    const termo = normalizarBusca(busca);

    return registros
      .filter(item => item.tipo === tipo)

      .filter(item =>
        !somenteFavoritos || item.favorito
      )

      .filter(item => {
        if (!termo) return true;

        const conteudo = [
          item.nome,
          CATEGORIAS[item.tipo]?.[
            item.categoria
          ],
          item.telefone,
          item.whatsapp,
          item.email,
          item.rua,
          item.numero,
          item.bairro,
          item.cidade,
          item.estado,
          item.cep,
          item.complemento,
          item.observacoes,
        ].join(' ');

        return normalizarBusca(conteudo)
          .includes(termo);
      })

      .sort((a, b) => {
        if (a.favorito !== b.favorito) {
          return Number(b.favorito) -
            Number(a.favorito);
        }

        return a.nome.localeCompare(
          b.nome,
          'pt-BR'
        );
      });

  }, [
    registros,
    tipo,
    busca,
    somenteFavoritos,
    acessoNegado,
  ]);

  async function executar(operacao) {
    if (
      bloqueio.current ||
      !podeAlterar
    ) {
      return;
    }

    bloqueio.current = true;
    setOcupado(true);

    try {
      await operacao();

      await carregar();

    } catch (e) {

      if (
        e.status === 401 ||
        e.status === 403
      ) {
        setAcessoNegado(true);
        setRegistros([]);
        setUltimaSincronizacao(null);

        try {
          await limparRegistrosLocais(
            contexto
          );
        } catch {
          // Mantém a interface bloqueada.
        }
      }

      Alert.alert(
        'Atenção',
        e.message ||
        'Não foi possível concluir a operação.'
      );

      if (e.status === 409) {
        await carregar();
      }

    } finally {
      bloqueio.current = false;

      if (ativo.current) {
        setOcupado(false);
      }
    }
  }

  function trocarTipo(valor) {
    setTipo(valor);
    setBusca('');
  }

  async function abrirLink(url) {
    try {
      await Linking.openURL(url);

    } catch {
      Alert.alert(
        'Atenção',
        'Não foi possível abrir este serviço no dispositivo.'
      );
    }
  }

  function ligar(telefone) {
    const numero = String(telefone || '')
      .replace(/[^\d+]/g, '');

    if (!/^\+?\d{3,15}$/.test(numero)) {
      Alert.alert(
        'Atenção',
        'Número de telefone inválido.'
      );

      return;
    }

    abrirLink(`tel:${numero}`);
  }

  function abrirWhatsapp(telefone) {
    let numero = String(telefone || '')
      .replace(/\D/g, '');

    if (
      numero.length === 10 ||
      numero.length === 11
    ) {
      numero = `55${numero}`;
    }

    if (
      numero.length < 10 ||
      numero.length > 15
    ) {
      Alert.alert(
        'Atenção',
        'Número de WhatsApp inválido.'
      );

      return;
    }

    abrirLink(`https://wa.me/${numero}`);
  }

  function abrirEmail(email) {
    abrirLink(
      `mailto:${encodeURIComponent(email)}`
    );
  }

  function abrirMapa(registro) {
    const endereco = formatarEndereco(
      registro
    );

    if (!endereco) return;

    const consulta = encodeURIComponent(
      `${endereco}, Brasil`
    );

    abrirLink(
      `https://www.google.com/maps/search/?api=1&query=${consulta}`
    );
  }

  function alternarFavorito(registro) {
    if (!podeAlterar) return;

    executar(async () => {
      const atualizado = await editarRegistro(
        token,
        registro.id,
        {
          favorito: !registro.favorito,
          versao: registro.versao,
        }
      );

      try {
        await salvarRegistroLocal(
          contexto,
          atualizado
        );

        await lerCache();

      } catch {
        // A operação remota já foi concluída.
        // A sincronização completa será tentada
        // ao finalizar executar().
        setRegistros(anterior =>
          anterior.map(item =>
            item.id === atualizado.id
              ? atualizado
              : item
          )
        );
      }
    });
  }

  function confirmarExclusao(registro) {
    if (!podeAlterar) return;

    Alert.alert(
      'Excluir registro',
      `Deseja excluir "${registro.nome}"?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',

          onPress: () => executar(async () => {
            await excluirRegistro(
              token,
              registro.id,
              registro.versao
            );

            try {
              await excluirRegistroLocal(
                contexto,
                registro.id
              );

              await lerCache();

            } catch {
              setRegistros(anterior =>
                anterior.filter(item =>
                  item.id !== registro.id
                )
              );
            }
          }),
        },
      ]
    );
  }

  function renderizarRegistro({ item }) {
    const contato =
      item.tipo === 'contato';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.iconeCard}>
            <MaterialCommunityIcons
              name={
                ICONES[item.categoria] ||
                'information-outline'
              }
              size={25}
              color="#205B4E"
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitulo}>
              {item.nome}
            </Text>

            <Text style={styles.categoria}>
              {CATEGORIAS[item.tipo]?.[
                item.categoria
              ]}
            </Text>
          </View>

          {administrador ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={
                item.favorito
                  ? 'Remover dos favoritos'
                  : 'Adicionar aos favoritos'
              }
              disabled={!podeAlterar}
              onPress={() =>
                alternarFavorito(item)
              }
              style={[
                styles.estrela,
                !podeAlterar &&
                  styles.desabilitado,
              ]}
            >
              <MaterialCommunityIcons
                name={
                  item.favorito
                    ? 'star'
                    : 'star-outline'
                }
                size={26}
                color={
                  item.favorito
                    ? '#C58B20'
                    : '#64748B'
                }
              />
            </TouchableOpacity>
          ) : item.favorito ? (
            <MaterialCommunityIcons
              name="star"
              size={24}
              color="#C58B20"
            />
          ) : null}
        </View>

        {contato ? (
          <View style={styles.informacoes}>
            <Text style={styles.informacao}>
              Telefone: {item.telefone}
            </Text>

            {!!item.whatsapp && (
              <Text style={styles.informacao}>
                WhatsApp: {item.whatsapp}
              </Text>
            )}

            {!!item.email && (
              <Text style={styles.informacao}>
                E-mail: {item.email}
              </Text>
            )}
          </View>
        ) : (
          <Text style={styles.endereco}>
            {formatarEndereco(item)}
          </Text>
        )}

        {!!item.observacoes && (
          <View style={styles.observacoes}>
            <Text style={
              styles.observacoesTitulo
            }>
              Observações
            </Text>

            <Text style={styles.informacao}>
              {item.observacoes}
            </Text>
          </View>
        )}

        <View style={styles.acoes}>
          {contato ? (
            <>
              <Acao
                icone="phone-outline"
                titulo="Ligar"
                onPress={() =>
                  ligar(item.telefone)
                }
              />

              {!!item.whatsapp && (
                <Acao
                  icone="whatsapp"
                  titulo="WhatsApp"
                  onPress={() =>
                    abrirWhatsapp(
                      item.whatsapp
                    )
                  }
                />
              )}

              {!!item.email && (
                <Acao
                  icone="email-outline"
                  titulo="E-mail"
                  onPress={() =>
                    abrirEmail(item.email)
                  }
                />
              )}
            </>
          ) : (
            <Acao
              icone="map-marker-outline"
              titulo="Abrir no mapa"
              onPress={() =>
                abrirMapa(item)
              }
            />
          )}
        </View>

        {administrador && (
          <View style={styles.acoesAdmin}>
            <Acao
              icone="pencil-outline"
              titulo="Editar"
              disabled={!podeAlterar}
              onPress={() =>
                navigation.navigate(
                  'ContactForm',
                  {
                    id: item.id,
                    tipo: item.tipo,
                  }
                )
              }
            />

            <Acao
              icone="trash-can-outline"
              titulo="Excluir"
              perigo
              disabled={!podeAlterar}
              onPress={() =>
                confirmarExclusao(item)
              }
            />
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={registrosFiltrados}
        keyExtractor={item => item.id}
        renderItem={renderizarRegistro}

        refreshing={carregando}
        onRefresh={() => {
          if (!bloqueio.current) {
            carregar();
          }
        }}

        keyboardShouldPersistTaps="handled"

        contentContainerStyle={
          styles.conteudo
        }

        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.titulo}>
              Informações importantes
            </Text>

            <Text style={styles.subtitulo}>
              Pessoas e locais de referência
              para o cuidado.
            </Text>

            {/* STATUS DA SINCRONIZAÇÃO */}

            <View style={[
              styles.status,
              (!online || !!erro) &&
                styles.statusOffline,
            ]}>
              <MaterialCommunityIcons
                name={
                  !online || erro
                    ? 'cloud-off-outline'
                    : 'cloud-check-outline'
                }
                size={24}
                color={
                  !online || erro
                    ? '#92400E'
                    : '#205B4E'
                }
              />

              <View style={{ flex: 1 }}>
                <Text style={[
                  styles.statusTitulo,
                  (!online || !!erro) &&
                    styles.statusTextoOffline,
                ]}>
                  {acessoNegado
                    ? 'Acesso indisponível'
                    : carregando
                      ? 'Atualizando registros...'
                      : !online
                        ? 'Modo offline'
                        : erro
                          ? 'Atualização indisponível'
                          : 'Conectado'}
                </Text>

                <Text style={[
                  styles.statusDescricao,
                  (!online || !!erro) &&
                    styles.statusTextoOffline,
                ]}>
                  {ultimaSincronizacao
                    ? `Última sincronização: ${formatarData(
                        ultimaSincronizacao
                      )}`
                    : 'Nenhuma sincronização realizada.'}
                </Text>
              </View>

              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={
                  'Sincronizar contatos'
                }
                disabled={
                  carregando ||
                  ocupado ||
                  !online
                }
                onPress={carregar}
                style={[
                  styles.botaoSync,
                  (
                    carregando ||
                    ocupado ||
                    !online
                  ) && styles.desabilitado,
                ]}
              >
                {carregando ? (
                  <ActivityIndicator
                    color="#205B4E"
                  />
                ) : (
                  <MaterialCommunityIcons
                    name="refresh"
                    size={25}
                    color="#205B4E"
                  />
                )}
              </TouchableOpacity>
            </View>

            {!online && !acessoNegado && (
              <Text style={styles.avisoOffline}>
                {ultimaSincronizacao
                  ? 'Você pode consultar os dados salvos. As alterações exigem conexão.'
                  : 'Conecte-se à internet para realizar a primeira sincronização.'}
              </Text>
            )}

            {!!erro && (
              <View style={styles.aviso}>
                <MaterialCommunityIcons
                  name="information-outline"
                  size={22}
                  color="#92400E"
                />

                <Text style={styles.avisoTexto}>
                  {erro}
                </Text>
              </View>
            )}

            {/* ABAS */}

            <View style={styles.abas}>
              {[
                [
                  'contato',
                  'Contatos',
                  'contacts-outline',
                ],
                [
                  'endereco',
                  'Endereços',
                  'map-marker-outline',
                ],
              ].map(([valor, titulo, icone]) => (
                <TouchableOpacity
                  key={valor}
                  accessibilityRole="tab"
                  accessibilityState={{
                    selected: tipo === valor,
                  }}
                  onPress={() =>
                    trocarTipo(valor)
                  }
                  style={[
                    styles.aba,
                    tipo === valor &&
                      styles.abaAtiva,
                  ]}
                >
                  <MaterialCommunityIcons
                    name={icone}
                    size={21}
                    color={
                      tipo === valor
                        ? '#FFFFFF'
                        : '#205B4E'
                    }
                  />

                  <Text style={[
                    styles.abaTexto,
                    tipo === valor &&
                      styles.abaTextoAtiva,
                  ]}>
                    {titulo}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* PESQUISA */}

            <View style={styles.busca}>
              <MaterialCommunityIcons
                name="magnify"
                size={23}
                color="#64748B"
              />

              <TextInput
                style={styles.buscaInput}
                value={busca}
                onChangeText={setBusca}
                placeholder={
                  tipo === 'contato'
                    ? 'Buscar contato...'
                    : 'Buscar endereço...'
                }
                placeholderTextColor="#94A3B8"
              />

              {!!busca && (
                <TouchableOpacity
                  accessibilityLabel="Limpar busca"
                  onPress={() =>
                    setBusca('')
                  }
                >
                  <MaterialCommunityIcons
                    name="close-circle-outline"
                    size={21}
                    color="#64748B"
                  />
                </TouchableOpacity>
              )}
            </View>

            {/* FILTRO DE FAVORITOS */}

            <TouchableOpacity
              accessibilityRole="checkbox"
              accessibilityState={{
                checked: somenteFavoritos,
              }}
              style={styles.filtro}
              onPress={() =>
                setSomenteFavoritos(
                  valor => !valor
                )
              }
            >
              <MaterialCommunityIcons
                name={
                  somenteFavoritos
                    ? 'checkbox-marked'
                    : 'checkbox-blank-outline'
                }
                size={23}
                color="#205B4E"
              />

              <Text style={styles.filtroTexto}>
                Somente favoritos
              </Text>
            </TouchableOpacity>

            {/* CADASTRO */}

            {administrador && (
              <TouchableOpacity
                disabled={!podeAlterar}
                style={[
                  styles.novo,
                  !podeAlterar &&
                    styles.desabilitado,
                ]}
                onPress={() =>
                  navigation.navigate(
                    'ContactForm',
                    { tipo }
                  )
                }
              >
                <MaterialCommunityIcons
                  name="plus"
                  size={23}
                  color="#FFFFFF"
                />

                <Text style={styles.novoTexto}>
                  {tipo === 'contato'
                    ? 'Novo contato'
                    : 'Novo endereço'}
                </Text>
              </TouchableOpacity>
            )}

            <Text style={styles.quantidade}>
              {registrosFiltrados.length}{' '}
              {tipo === 'contato'
                ? 'contato(s)'
                : 'endereço(s)'}
            </Text>

            {ocupado && (
              <ActivityIndicator
                color="#205B4E"
              />
            )}
          </View>
        }

        ListEmptyComponent={
          carregando ? (
            <ActivityIndicator
              size="large"
              color="#205B4E"
            />
          ) : (
            <View style={styles.vazio}>
              <MaterialCommunityIcons
                name={
                  tipo === 'contato'
                    ? 'contacts-outline'
                    : 'map-marker-outline'
                }
                size={48}
                color="#94A3B8"
              />

              <Text style={styles.subtitulo}>
                {acessoNegado
                  ? 'Consulta indisponível.'
                  : !ultimaSincronizacao
                    ? 'Nenhum dado sincronizado.'
                    : 'Nenhum registro encontrado.'}
              </Text>
            </View>
          )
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
    marginBottom: 15,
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
    lineHeight: 21,
  },

  status: {
    backgroundColor: '#E5F1EB',
    borderRadius: 12,
    padding: 12,
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  statusOffline: {
    backgroundColor: '#FEF3C7',
  },

  statusTitulo: {
    color: '#205B4E',
    fontWeight: '700',
    fontSize: 14,
  },

  statusDescricao: {
    color: '#205B4E',
    fontSize: 11,
    marginTop: 4,
    lineHeight: 17,
  },

  statusTextoOffline: {
    color: '#92400E',
  },

  botaoSync: {
    padding: 6,
  },

  avisoOffline: {
    color: '#92400E',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10,
  },

  abas: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 20,
  },

  aba: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: '#E5F1EB',
  },

  abaAtiva: {
    backgroundColor: '#205B4E',
  },

  abaTexto: {
    fontWeight: '700',
    color: '#205B4E',
  },

  abaTextoAtiva: {
    color: '#FFFFFF',
  },

  busca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D6E2DB',
    borderRadius: 10,
    paddingHorizontal: 12,
  },

  buscaInput: {
    flex: 1,
    minHeight: 48,
    color: '#183B32',
    fontSize: 14,
  },

  filtro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 15,
  },

  filtroTexto: {
    color: '#205B4E',
    fontWeight: '600',
  },

  novo: {
    backgroundColor: '#205B4E',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  novoTexto: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  quantidade: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 20,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DFE8E3',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  iconeCard: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#E5F1EB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#183B32',
  },

  categoria: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },

  estrela: {
    padding: 6,
  },

  informacoes: {
    gap: 5,
    marginVertical: 15,
  },

  informacao: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 21,
  },

  endereco: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 22,
    marginVertical: 15,
  },

  observacoes: {
    backgroundColor: '#F3F7F5',
    padding: 12,
    borderRadius: 10,
    marginBottom: 14,
  },

  observacoesTitulo: {
    color: '#205B4E',
    fontWeight: '700',
    fontSize: 13,
    marginBottom: 5,
  },

  acoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  acao: {
    backgroundColor: '#E5F1EB',
    borderRadius: 8,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    flexGrow: 1,
  },

  acaoTexto: {
    fontWeight: '600',
    fontSize: 12,
  },

  acaoPerigo: {
    backgroundColor: '#FEE2E2',
  },

  acoesAdmin: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#DFE8E3',
  },

  desabilitado: {
    opacity: 0.5,
  },

  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    padding: 12,
    marginVertical: 12,
  },

  avisoTexto: {
    flex: 1,
    color: '#92400E',
    fontSize: 13,
    lineHeight: 20,
  },

  vazio: {
    alignItems: 'center',
    paddingVertical: 40,
  },
});
