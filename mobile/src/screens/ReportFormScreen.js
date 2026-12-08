
import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
} from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

import {
  AudioModule,
  RecordingPresets,
  useAudioRecorder,
  useAudioRecorderState,
  setAudioModeAsync,
} from 'expo-audio';

import {
  usePreventRemove,
} from '@react-navigation/native';

import {
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { useCare } from '../contexts/CareContext';

import {
  processarTexto,
  processarAudio,
  buscarRelatorio,
  salvarRelatorio,
  editarRelatorio,
} from '../services/reportService';

import {
  buscarRascunho,
  salvarRascunho,
  excluirRascunho,
} from '../services/reportDraftService';

const CATEGORIAS = {
  general: 'Geral',
  feeding: 'Alimentação',
  hydration: 'Hidratação',
  mobility: 'Mobilidade',
  positioning: 'Posicionamento',
  sleep: 'Sono',
  elimination: 'Eliminação',
  skin_hygiene: 'Pele e higiene',
  medication: 'Medicamentos',
  vital_signs: 'Sinais vitais',
  incident: 'Ocorrência',
  other: 'Outros',
};

function dataAtual() {
  const agora = new Date();

  return [
    agora.getFullYear(),
    String(agora.getMonth() + 1).padStart(2, '0'),
    String(agora.getDate()).padStart(2, '0'),
  ].join('-');
}

function dataValida(valor) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return false;
  }

  const data = new Date(`${valor}T00:00:00.000Z`);

  return (
    !Number.isNaN(data.getTime()) &&
    data.toISOString().slice(0, 10) === valor
  );
}

function observacaoVazia() {
  return {
    category: 'general',
    description: '',
    reported_time: '',
    evidence_text: '',
  };
}

export default function ReportFormScreen({
  navigation,
  route,
}) {
  const { sessao, usuario } = useAuth();
  const { idosoId } = useCare();

  const id = route.params?.id;
  const draftId = route.params?.draftId;

  const somenteLeitura = Boolean(
    route.params?.somenteLeitura
  );

  const recorder = useAudioRecorder(
    RecordingPresets.HIGH_QUALITY
  );

  const recorderState = useAudioRecorderState(
    recorder
  );

  const [modo, setModo] = useState('audio');
  const [texto, setTexto] = useState('');
  const [audioUri, setAudioUri] = useState(null);
  const [rascunho, setRascunho] = useState(null);

  const [dataReferencia, setDataReferencia] =
    useState(dataAtual());

  const [revisado, setRevisado] = useState(false);

  const [ocupado, setOcupado] = useState(
    Boolean(id || draftId)
  );

  const [mensagem, setMensagem] = useState('');
  const [alterado, setAlterado] = useState(false);
  const [finalizado, setFinalizado] = useState(false);
  const [erroCarga, setErroCarga] = useState('');

  const [armazenadoLocal, setArmazenadoLocal] =
    useState(Boolean(draftId));

  const [envioPendente, setEnvioPendente] =
    useState(null);

  const bloqueio = useRef(false);
  const gravando = useRef(false);

  const rascunhoId = useRef(draftId || null);

  const token = sessao?.token;

  const ctx = useMemo(() => ({
    usuarioId: usuario?.id,
    idosoId,
  }), [usuario?.id, idosoId]);

  usePreventRemove(
    !finalizado &&
      (ocupado || alterado || recorderState.isRecording),

    ({ data }) => {
      if (bloqueio.current || gravando.current) {
        Alert.alert(
          'Aguarde',
          'Finalize a operação antes de sair.'
        );

        return;
      }

      Alert.alert(
        'Sair do relatório',
        'Existem alterações que ainda não foram armazenadas.',
        [
          {
            text: 'Continuar',
            style: 'cancel',
          },

          ...(!id && !somenteLeitura ? [{
            text: 'Salvar rascunho',
            onPress: () => salvarLocal(true),
          }] : []),

          {
            text: 'Descartar alterações',
            style: 'destructive',
            onPress: () => navigation.dispatch(
              data.action
            ),
          },
        ]
      );
    }
  );

  useEffect(() => {
    if (finalizado) {
      navigation.goBack();
    }
  }, [finalizado, navigation]);

  useEffect(() => {
    if (!id && !draftId) return;

    let ativo = true;

    async function carregar() {
      try {
        if (draftId) {
          const dados = await buscarRascunho(
            ctx,
            draftId
          );

          if (!dados) {
            throw new Error(
              'Rascunho não encontrado.'
            );
          }

          if (!ativo) return;

          setModo(dados.modo);
          setTexto(dados.texto || '');
          setAudioUri(dados.audioUri || null);

          const conteudo = dados.rascunho;

          if (conteudo?._envioPendente) {
            setEnvioPendente(
              conteudo._envioPendente
            );
          }

          setRascunho(conteudo || null);

          setDataReferencia(
            dados.dataReferencia || dataAtual()
          );

          rascunhoId.current = dados.id;

          setArmazenadoLocal(true);
          setRevisado(false);
          setAlterado(false);

        } else {
          const dados = await buscarRelatorio(
            token,
            id
          );

          if (!dados) {
            throw new Error(
              'Relatório indisponível.'
            );
          }

          if (
            !somenteLeitura &&
            String(dados.criadoPor) !==
              String(usuario.id)
          ) {
            throw new Error(
              'Você não pode editar este relatório.'
            );
          }

          if (!ativo) return;

          setRascunho(dados);

          setDataReferencia(
            dados.dataReferencia
          );
        }

      } catch (e) {
        if (ativo) {
          setErroCarga(e.message);
        }

      } finally {
        if (ativo) {
          setOcupado(false);
        }
      }
    }

    carregar();

    return () => {
      ativo = false;
    };

  }, [
    id,
    draftId,
    token,
    ctx,
    somenteLeitura,
    usuario.id,
  ]);

  useEffect(() => {
    return () => {
      if (gravando.current) {
        recorder.stop().catch(() => {});
      }

      setAudioModeAsync({
        allowsRecording: false,
      }).catch(() => {});
    };
  }, [recorder]);

  async function executar(operacao, status = '') {
    if (bloqueio.current) return;

    bloqueio.current = true;

    setOcupado(true);
    setMensagem(status);

    try {
      await operacao();

    } catch (e) {
      Alert.alert(
        'Atenção',
        e.message || 'Não foi possível concluir a operação.'
      );

    } finally {
      bloqueio.current = false;
      setOcupado(false);
      setMensagem('');
    }
  }

  function marcarAlteracao() {
    setAlterado(true);
    setRevisado(false);
  }

  async function persistirRascunho(
    sobrescrever = {}
  ) {
    if (id || somenteLeitura) {
      throw new Error(
        'Esta operação não está disponível.'
      );
    }

    const dados = {
      id: rascunhoId.current,
      modo,
      texto,
      audioUri,
      rascunho,
      dataReferencia,
      ...sobrescrever,
    };

    const resultado = await salvarRascunho(
      ctx,
      dados
    );

    if (!resultado) {
      throw new Error(
        'Não foi possível recuperar o rascunho salvo.'
      );
    }

    rascunhoId.current = resultado.id;

    setAudioUri(resultado.audioUri);
    setArmazenadoLocal(true);
    setAlterado(false);

    return resultado;
  }

  function salvarLocal(sair = true) {
    if (gravando.current) {
      Alert.alert(
        'Atenção',
        'Finalize a gravação primeiro.'
      );

      return;
    }

    executar(async () => {
      await persistirRascunho();

      if (sair) {
        setFinalizado(true);
      }

      Alert.alert(
        'Rascunho salvo',
        'O relato foi armazenado neste dispositivo.'
      );

    }, 'Salvando rascunho...');
  }

  function iniciarGravacao() {
    executar(async () => {
      const permissao =
        await AudioModule.requestRecordingPermissionsAsync();

      if (!permissao.granted) {
        throw new Error(
          'Permita o acesso ao microfone.'
        );
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      await recorder.prepareToRecordAsync();

      recorder.record();

      gravando.current = true;
      marcarAlteracao();

    }, 'Preparando microfone...');
  }

  function finalizarGravacao() {
    executar(async () => {
      await recorder.stop();

      gravando.current = false;

      const uri = recorder.uri;

      if (!uri) {
        throw new Error(
          'Não foi possível obter a gravação.'
        );
      }

      setAudioUri(uri);
      marcarAlteracao();

      await setAudioModeAsync({
        allowsRecording: false,
      });

      // Persiste imediatamente o áudio gravado.
      await persistirRascunho({
        modo: 'audio',
        audioUri: uri,
        rascunho: null,
      });

    }, 'Armazenando gravação...');
  }

  function interpretar() {
    if (gravando.current || envioPendente) return;

    if (modo === 'texto' && !texto.trim()) {
      Alert.alert(
        'Atenção',
        'Digite o relato de cuidado.'
      );

      return;
    }

    if (modo === 'audio' && !audioUri) {
      Alert.alert(
        'Atenção',
        'Grave um áudio primeiro.'
      );

      return;
    }

    executar(async () => {
      // Garante que o relato sobreviva
      // a uma falha de conexão.
      const local = await persistirRascunho();

      try {
        const resultado = modo === 'audio'
          ? await processarAudio(
              token,
              local.audioUri
            )
          : await processarTexto(
              token,
              local.texto.trim()
            );

        setRascunho(resultado);
        setRevisado(false);
        setAlterado(true);

        // Armazena também a interpretação da IA.
        await persistirRascunho({
          rascunho: resultado,
          audioUri: local.audioUri,
        });

      } catch (e) {
        Alert.alert(
          'Processamento não concluído',
          `${e.message}\n\nO relato original está salvo nos rascunhos.`
        );
      }

    }, 'Interpretando relato com IA...');
  }

  function iniciarManual() {
    setModo('manual');

    setRascunho({
      source: 'manual',
      content: '',
      observations: [observacaoVazia()],
      missing_information: [],
    });

    marcarAlteracao();
  }

  function atualizarObservacao(
    indice,
    campo,
    valor
  ) {
    if (envioPendente) return;

    setRascunho(anterior => ({
      ...anterior,

      observations: anterior.observations.map(
        (item, i) => i === indice
          ? { ...item, [campo]: valor }
          : item
      ),
    }));

    marcarAlteracao();
  }

  function adicionarObservacao() {
    if (envioPendente) return;

    setRascunho(anterior => ({
      ...anterior,

      observations: [
        ...anterior.observations,
        observacaoVazia(),
      ],
    }));

    marcarAlteracao();
  }

  function removerObservacao(indice) {
    if (envioPendente) return;

    setRascunho(anterior => ({
      ...anterior,

      observations: anterior.observations.filter(
        (_, i) => i !== indice
      ),
    }));

    marcarAlteracao();
  }

  async function concluirPublicacao(
    body,
    localId
  ) {
    await salvarRelatorio(token, {
      ...body,
      clientId: localId,
    });

    try {
      await excluirRascunho(ctx, localId);

    } catch {
      Alert.alert(
        'Relatório publicado',
        'O relatório foi salvo no servidor, mas não foi possível remover o rascunho local.'
      );
    }

    setAlterado(false);
    setFinalizado(true);
  }

  function tentarNovamenteEnvio() {
    if (!envioPendente || !rascunhoId.current) {
      return;
    }

    executar(async () => {
      await concluirPublicacao(
        envioPendente,
        rascunhoId.current
      );

    }, 'Confirmando publicação...');
  }

  function salvar() {
    if (somenteLeitura || !rascunho) return;

    if (envioPendente) {
      tentarNovamenteEnvio();
      return;
    }

    if (!revisado) {
      Alert.alert(
        'Atenção',
        'Confirme a revisão das informações.'
      );

      return;
    }

    if (!dataValida(dataReferencia)) {
      Alert.alert(
        'Atenção',
        'Informe uma data válida no formato AAAA-MM-DD.'
      );

      return;
    }

    if (
      !rascunho.observations?.length ||
      rascunho.observations.some(
        o => !o.description?.trim()
      )
    ) {
      Alert.alert(
        'Atenção',
        'Preencha todas as observações.'
      );

      return;
    }

    executar(async () => {
      const body = {
        source: rascunho.source,
        content: rascunho.content || '',
        dataReferencia,
        revisado: true,

        observations: rascunho.observations.map(
          o => ({
            category: o.category,
            description: o.description.trim(),

            reported_time:
              o.reported_time?.trim() || null,

            evidence_text:
              o.evidence_text || '',
          })
        ),

        missing_information:
          rascunho.missing_information || [],
      };

      if (id) {
        await editarRelatorio(token, id, {
          ...body,
          versao: rascunho.versao,
        });

        setAlterado(false);
        setFinalizado(true);

        return;
      }

      // Guarda exatamente o conteúdo autorizado
      // antes da tentativa de publicação.
      const pendente = {
        ...rascunho,
        _envioPendente: body,
      };

      const local = await persistirRascunho({
        rascunho: pendente,
      });

      setRascunho(pendente);
      setEnvioPendente(body);

      try {
        await concluirPublicacao(
          body,
          local.id
        );

      } catch (e) {
        Alert.alert(
          'Publicação pendente',
          `${e.message}\n\nO relatório está salvo no dispositivo. Você poderá tentar o envio novamente.`
        );
      }

    }, 'Salvando relatório...');
  }

  function liberarEnvioRejeitado() {
    // Não permite alterar um envio cujo resultado
    // pode ter sido confirmado pelo servidor.
    Alert.alert(
      'Publicação pendente',
      'Tente confirmar o envio novamente antes de alterar este relatório.'
    );
  }

  function formatarTempo(ms) {
    const segundos = Math.floor(
      (ms || 0) / 1000
    );

    return `${String(
      Math.floor(segundos / 60)
    ).padStart(2, '0')}:${String(
      segundos % 60
    ).padStart(2, '0')}`;
  }

  const camposEditaveis =
    !somenteLeitura &&
    !ocupado &&
    !envioPendente;

  function botao(
    titulo,
    acao,
    secundario = false,
    desabilitado = false
  ) {
    return (
      <TouchableOpacity
        disabled={ocupado || desabilitado}
        onPress={acao}
        style={[
          styles.botao,
          secundario && styles.botaoSecundario,
          (ocupado || desabilitado) &&
            styles.desabilitado,
        ]}
      >
        <Text style={[
          styles.botaoTexto,
          secundario && styles.textoSecundario,
        ]}>
          {titulo}
        </Text>
      </TouchableOpacity>
    );
  }

  if (erroCarga) {
    return (
      <View style={styles.container}>
        <Text style={styles.aviso}>
          {erroCarga}
        </Text>

        {botao(
          'Voltar',
          () => navigation.goBack()
        )}
      </View>
    );
  }

  if ((id || draftId) && ocupado && !rascunho &&
      !armazenadoLocal && !mensagem) {
    return (
      <View style={styles.carregamento}>
        <ActivityIndicator
          size="large"
          color="#205B4E"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={styles.conteudo}
      keyboardShouldPersistTaps="handled"
      enableOnAndroid={true}
        enableAutomaticScroll={true}
        extraHeight={120}
        extraScrollHeight={30}
        keyboardDismissMode="none"
    >
      <Text style={styles.titulo}>
        {somenteLeitura
          ? 'Detalhes do relatório'
          : id
            ? 'Editar relatório'
            : rascunho
              ? 'Revisar relatório'
              : 'Novo relatório'}
      </Text>

      {!id && !somenteLeitura && (
        <View style={styles.statusLocal}>
          <MaterialCommunityIcons
            name={
              armazenadoLocal && !alterado
                ? 'content-save-check-outline'
                : 'cellphone'
            }
            size={22}
            color="#205B4E"
          />

          <Text style={styles.statusTexto}>
            {armazenadoLocal && !alterado
              ? 'Rascunho salvo neste dispositivo.'
              : 'Você pode registrar informações mesmo sem internet.'}
          </Text>
        </View>
      )}

      {!!envioPendente && (
        <Text style={styles.aviso}>
          Existe uma publicação pendente. Tente
          novamente quando houver conexão. O conteúdo
          foi preservado para evitar duplicações.
        </Text>
      )}

      {!rascunho && !id && (
        <>
          <Text style={styles.subtitulo}>
            Conte como foi a rotina da pessoa assistida.
          </Text>

          <View style={styles.seletor}>
            {[
              [
                'audio',
                'Áudio',
                'microphone-outline',
              ],
              [
                'texto',
                'Texto',
                'text-box-outline',
              ],
            ].map(([valor, titulo, icone]) => (
              <TouchableOpacity
                key={valor}
                disabled={
                  ocupado ||
                  recorderState.isRecording
                }
                onPress={() => {
                  setModo(valor);
                  marcarAlteracao();
                }}
                style={[
                  styles.opcao,
                  modo === valor &&
                    styles.opcaoAtiva,
                ]}
              >
                <MaterialCommunityIcons
                  name={icone}
                  size={24}
                  color={
                    modo === valor
                      ? '#FFFFFF'
                      : '#205B4E'
                  }
                />

                <Text style={{
                  color: modo === valor
                    ? '#FFFFFF'
                    : '#205B4E',
                  fontWeight: '700',
                }}>
                  {titulo}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {modo === 'audio' ? (
            <View style={styles.card}>
              <TouchableOpacity
                disabled={ocupado}
                style={[
                  styles.microfone,

                  recorderState.isRecording &&
                    styles.gravando,
                ]}
                onPress={
                  recorderState.isRecording
                    ? finalizarGravacao
                    : iniciarGravacao
                }
              >
                <MaterialCommunityIcons
                  name={
                    recorderState.isRecording
                      ? 'stop'
                      : 'microphone'
                  }
                  size={40}
                  color="#FFFFFF"
                />
              </TouchableOpacity>

              <Text style={styles.tempo}>
                {formatarTempo(
                  recorderState.durationMillis
                )}
              </Text>

              <Text style={styles.centralizado}>
                {recorderState.isRecording
                  ? 'Gravando... toque para finalizar'
                  : audioUri
                    ? 'Áudio disponível para envio.'
                    : 'Toque para iniciar a gravação'}
              </Text>
            </View>
          ) : (
            <TextInput
              style={[
                styles.input,
                styles.multiline,
              ]}
              value={texto}
              editable={!ocupado}
              multiline
              maxLength={5000}
              placeholder="Ex.: Hoje pela manhã tomou café..."
              onChangeText={valor => {
                setTexto(valor);
                marcarAlteracao();
              }}
            />
          )}

          {botao(
            'Interpretar com IA',
            interpretar,
            false,
            recorderState.isRecording ||
              (
                modo === 'audio'
                  ? !audioUri
                  : !texto.trim()
              )
          )}

          {botao(
            'Salvar rascunho',
            () => salvarLocal(true),
            true,
            recorderState.isRecording ||
              (
                modo === 'audio'
                  ? !audioUri
                  : !texto.trim()
              )
          )}

          {botao(
            'Preencher manualmente',
            iniciarManual,
            true,
            recorderState.isRecording
          )}

          <Text style={styles.centralizado}>
            A interpretação com IA exige conexão
            com o servidor.
          </Text>
        </>
      )}

      {!!rascunho && (
        <>
          {!somenteLeitura && !envioPendente && (
            <Text style={styles.aviso}>
              Confira todas as informações antes de
              salvar. A inteligência artificial
              pode cometer erros.
            </Text>
          )}

          <Text style={styles.label}>
            Data de referência
          </Text>

          <TextInput
            style={styles.input}
            value={dataReferencia}
            editable={camposEditaveis}
            placeholder="AAAA-MM-DD"
            maxLength={10}
            onChangeText={valor => {
              setDataReferencia(valor);
              marcarAlteracao();
            }}
          />

          {!!rascunho.content && (
            <View style={styles.card}>
              <Text style={styles.label}>
                Relato original
              </Text>

              <Text style={styles.texto}>
                {rascunho.content}
              </Text>
            </View>
          )}

          <Text style={styles.secao}>
            Observações
          </Text>

          {rascunho.observations?.map(
            (item, indice) => (
              <View
                key={indice}
                style={styles.card}
              >
                <Text style={styles.label}>
                  Observação {indice + 1}
                </Text>

                {somenteLeitura || envioPendente ? (
                  <Text style={styles.categoria}>
                    {CATEGORIAS[item.category] ||
                      item.category}
                  </Text>
                ) : (
                  <View style={styles.categorias}>
                    {Object.entries(CATEGORIAS).map(
                      ([chave, nome]) => (
                        <TouchableOpacity
                          key={chave}
                          disabled={!camposEditaveis}
                          style={[
                            styles.chip,
                            item.category === chave &&
                              styles.chipAtivo,
                          ]}
                          onPress={() =>
                            atualizarObservacao(
                              indice,
                              'category',
                              chave
                            )
                          }
                        >
                          <Text style={{
                            fontSize: 12,
                            color:
                              item.category === chave
                                ? '#FFFFFF'
                                : '#205B4E',
                          }}>
                            {nome}
                          </Text>
                        </TouchableOpacity>
                      )
                    )}
                  </View>
                )}

                <Text style={styles.label}>
                  Descrição
                </Text>

                <TextInput
                  style={[
                    styles.input,
                    { minHeight: 70 },
                  ]}
                  value={item.description}
                  editable={camposEditaveis}
                  multiline
                  maxLength={2000}
                  onChangeText={valor =>
                    atualizarObservacao(
                      indice,
                      'description',
                      valor
                    )
                  }
                />

                <Text style={styles.label}>
                  Horário informado
                </Text>

                <TextInput
                  style={styles.input}
                  value={item.reported_time || ''}
                  editable={camposEditaveis}
                  placeholder="Ex.: 08:00"
                  maxLength={100}
                  onChangeText={valor =>
                    atualizarObservacao(
                      indice,
                      'reported_time',
                      valor
                    )
                  }
                />

                {!!item.evidence_text && (
                  <Text style={styles.evidencia}>
                    Trecho original: {item.evidence_text}
                  </Text>
                )}

                {item.evidence_verified === false && (
                  <Text style={styles.aviso}>
                    Confira esta observação com o
                    relato original.
                  </Text>
                )}

                {!somenteLeitura && !envioPendente && (
                  <TouchableOpacity
                    disabled={ocupado}
                    onPress={() =>
                      removerObservacao(indice)
                    }
                  >
                    <Text style={styles.excluir}>
                      Remover observação
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )
          )}

          {!!rascunho.missing_information?.length && (
            <View style={styles.card}>
              <Text style={styles.label}>
                Informações não identificadas
              </Text>

              {rascunho.missing_information.map(
                (item, i) => (
                  <Text
                    key={i}
                    style={styles.texto}
                  >
                    • {item}
                  </Text>
                )
              )}
            </View>
          )}

          {!somenteLeitura && !envioPendente && (
            <>
              {botao(
                '+ Adicionar observação',
                adicionarObservacao,
                true
              )}

              <TouchableOpacity
                disabled={ocupado}
                accessibilityRole="checkbox"
                accessibilityState={{
                  checked: revisado,
                }}
                style={styles.revisao}
                onPress={() => {
                  setRevisado(valor => !valor);
                  setAlterado(true);
                }}
              >
                <MaterialCommunityIcons
                  name={
                    revisado
                      ? 'checkbox-marked'
                      : 'checkbox-blank-outline'
                  }
                  size={25}
                  color="#205B4E"
                />

                <Text style={[
                  styles.texto,
                  { flex: 1 },
                ]}>
                  Revisei as informações e confirmo
                  que estão corretas.
                </Text>
              </TouchableOpacity>

              {botao(
                id
                  ? 'Salvar alterações'
                  : 'Publicar relatório',
                salvar,
                false,
                !revisado
              )}

              {!id && botao(
                'Salvar rascunho',
                () => salvarLocal(true),
                true
              )}
            </>
          )}

          {!!envioPendente && (
            <>
              {botao(
                'Tentar publicar novamente',
                tentarNovamenteEnvio
              )}

              {botao(
                'Voltar aos relatórios',
                () => setFinalizado(true),
                true
              )}

              {botao(
                'Sobre a publicação pendente',
                liberarEnvioRejeitado,
                true
              )}
            </>
          )}
        </>
      )}

      {ocupado && (
        <View style={styles.processando}>
          <ActivityIndicator
            size="large"
            color="#205B4E"
          />

          <Text style={styles.centralizado}>
            {mensagem || 'Carregando...'}
          </Text>
        </View>
      )}
    </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7F5',
  },
  carregamento: {
    flex: 1,
    backgroundColor: '#F3F7F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  conteudo: {
    padding: 20,
    paddingBottom: 50,
  },
  titulo: {
    fontSize: 25,
    fontWeight: '700',
    color: '#205B4E',
    marginBottom: 12,
  },
  subtitulo: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 22,
  },
  secao: {
    fontSize: 19,
    fontWeight: '700',
    color: '#183B32',
    marginVertical: 16,
  },
  statusLocal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#E5F1EB',
    marginBottom: 16,
  },
  statusTexto: {
    flex: 1,
    color: '#205B4E',
    fontSize: 13,
    lineHeight: 19,
  },
  seletor: {
    flexDirection: 'row',
    gap: 12,
    marginVertical: 20,
  },
  opcao: {
    flex: 1,
    backgroundColor: '#E5F1EB',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  opcaoAtiva: {
    backgroundColor: '#205B4E',
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#DFE8E3',
  },
  microfone: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#205B4E',
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
  gravando: {
    backgroundColor: '#B91C1C',
  },
  tempo: {
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
    color: '#183B32',
  },
  centralizado: {
    textAlign: 'center',
    color: '#64748B',
    marginVertical: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D6E2DB',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    padding: 12,
    fontSize: 14,
    color: '#183B32',
    marginBottom: 14,
    textAlignVertical: 'top',
  },
  multiline: {
    minHeight: 170,
  },
  label: {
    fontWeight: '700',
    color: '#183B32',
    marginBottom: 8,
  },
  texto: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 22,
  },
  botao: {
    backgroundColor: '#205B4E',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  botaoSecundario: {
    backgroundColor: '#E5F1EB',
  },
  textoSecundario: {
    color: '#205B4E',
  },
  desabilitado: {
    opacity: 0.45,
  },
  aviso: {
    backgroundColor: '#FEF3C7',
    color: '#92400E',
    padding: 12,
    borderRadius: 10,
    lineHeight: 20,
    marginVertical: 12,
  },
  categorias: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 15,
  },
  chip: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#E5F1EB',
  },
  chipAtivo: {
    backgroundColor: '#205B4E',
  },
  categoria: {
    color: '#205B4E',
    fontWeight: '700',
    marginBottom: 14,
  },
  evidencia: {
    fontSize: 12,
    color: '#64748B',
    fontStyle: 'italic',
    marginBottom: 12,
  },
  excluir: {
    color: '#B91C1C',
    fontWeight: '600',
    marginTop: 8,
  },
  revisao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#E5F1EB',
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
  },
  processando: {
    paddingVertical: 25,
    alignItems: 'center',
  },
});
