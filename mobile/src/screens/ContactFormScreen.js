
import React, {
  useState,
  useEffect,
  useRef,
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
  usePreventRemove,
} from '@react-navigation/native';

import {
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { useCare } from '../contexts/CareContext';

import {
  buscarRegistro,
  cadastrarRegistro,
  editarRegistro,
} from '../services/contactService';

import {
  CATEGORIAS,
  ESTADOS,
  registroVazio,
} from '../constants/contactConstants';

function Campo({
  titulo,
  value,
  onChangeText,
  placeholder,
  obrigatorio = false,
  multiline = false,
  keyboardType = 'default',
  maxLength,
  editable = true,
  autoCapitalize = 'sentences',
}) {
  return (
    <View style={styles.campo}>
      <Text style={styles.label}>
        {titulo}
        {obrigatorio ? ' *' : ''}
      </Text>

      <TextInput
        style={[
          styles.input,
          multiline && styles.multiline,
          !editable && styles.desabilitado,
        ]}
        value={value || ''}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        multiline={multiline}
        keyboardType={keyboardType}
        maxLength={maxLength}
        editable={editable}
        autoCapitalize={autoCapitalize}
      />
    </View>
  );
}

export default function ContactFormScreen({
  navigation,
  route,
}) {
  const { sessao } = useAuth();
  const { administrador } = useCare();

  const token = sessao?.token;
  const id = route.params?.id;

  const tipoInicial =
    route.params?.tipo === 'endereco'
      ? 'endereco'
      : 'contato';

  const [dados, setDados] = useState(
    () => registroVazio(tipoInicial)
  );

  const [carregando, setCarregando] =
    useState(Boolean(id));

  const [ocupado, setOcupado] = useState(false);
  const [alterado, setAlterado] = useState(false);
  const [finalizado, setFinalizado] = useState(false);
  const [erro, setErro] = useState('');

  const bloqueio = useRef(false);

  const contato = dados.tipo === 'contato';

  usePreventRemove(
    !finalizado && (alterado || ocupado),

    ({ data }) => {
      if (bloqueio.current) {
        Alert.alert(
          'Aguarde',
          'A operação ainda está em andamento.'
        );

        return;
      }

      Alert.alert(
        'Descartar alterações?',
        'As informações não salvas serão perdidas.',
        [
          {
            text: 'Continuar editando',
            style: 'cancel',
          },
          {
            text: 'Descartar',
            style: 'destructive',
            onPress: () =>
              navigation.dispatch(data.action),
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
    if (!id || !administrador) return;

    let ativo = true;

    async function carregar() {
      setCarregando(true);

      try {
        const registro = await buscarRegistro(
          token,
          id
        );

        if (!registro) {
          throw new Error(
            'Registro não encontrado.'
          );
        }

        if (!ativo) return;

        setDados({
          ...registroVazio(registro.tipo),
          ...registro,
        });

      } catch (e) {
        if (ativo) {
          setErro(e.message);
        }

      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregar();

    return () => {
      ativo = false;
    };
  }, [id, token, administrador]);

  function atualizar(campo, valor) {
    setDados(anterior => ({
      ...anterior,
      [campo]: valor,
    }));

    setAlterado(true);
  }

  function validar() {
    if (!dados.nome.trim()) {
      return 'Informe o nome.';
    }

    if (
      !CATEGORIAS[dados.tipo]?.[dados.categoria]
    ) {
      return 'Selecione uma categoria válida.';
    }

    if (contato) {
      const telefone = dados.telefone
        .replace(/\D/g, '');

      if (
        !/^\+?[\d\s().-]+$/.test(dados.telefone) ||
        telefone.length < 3 ||
        telefone.length > 15
      ) {
        return 'Informe um telefone válido.';
      }

      if (dados.whatsapp.trim()) {
        const whatsapp = dados.whatsapp
          .replace(/\D/g, '');

        if (
          !/^\+?[\d\s().-]+$/.test(dados.whatsapp) ||
          whatsapp.length < 10 ||
          whatsapp.length > 15
        ) {
          return 'Informe um WhatsApp válido.';
        }
      }

      if (
        dados.email.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/
          .test(dados.email.trim())
      ) {
        return 'Informe um e-mail válido.';
      }

    } else {
      if (!dados.rua.trim()) {
        return 'Informe a rua.';
      }

      if (!dados.numero.trim()) {
        return 'Informe o número ou S/N.';
      }

      if (!dados.cidade.trim()) {
        return 'Informe a cidade.';
      }

      if (
        !ESTADOS.includes(
          dados.estado.trim().toUpperCase()
        )
      ) {
        return 'Informe uma UF válida.';
      }

      if (
        dados.cep.trim() &&
        !/^\d{5}-?\d{3}$/.test(dados.cep.trim())
      ) {
        return 'Informe um CEP válido.';
      }
    }

    return null;
  }

  function construirBody() {
    const body = {
      tipo: dados.tipo,
      nome: dados.nome.trim(),
      categoria: dados.categoria,
      observacoes: dados.observacoes.trim(),
      favorito: dados.favorito,
    };

    if (contato) {
      Object.assign(body, {
        telefone: dados.telefone.trim(),
        whatsapp: dados.whatsapp.trim(),
        email: dados.email.trim(),
      });

    } else {
      Object.assign(body, {
        cep: dados.cep.trim(),
        rua: dados.rua.trim(),
        numero: dados.numero.trim(),
        bairro: dados.bairro.trim(),
        cidade: dados.cidade.trim(),
        estado: dados.estado.trim().toUpperCase(),
        complemento: dados.complemento.trim(),
      });
    }

    return body;
  }

  async function salvar() {
    if (!administrador || bloqueio.current) {
      return;
    }

    const mensagem = validar();

    if (mensagem) {
      Alert.alert('Atenção', mensagem);
      return;
    }

    bloqueio.current = true;
    setOcupado(true);

    try {
      const body = construirBody();

      if (id) {
        await editarRegistro(token, id, {
          ...body,
          versao: dados.versao,
        });

      } else {
        await cadastrarRegistro(token, body);
      }

      setAlterado(false);
      setFinalizado(true);

    } catch (e) {
      if (e.status === 409) {
        Alert.alert(
          'Registro atualizado',
          'Outro dispositivo alterou este registro. Volte à lista e abra novamente para consultar a versão atual.'
        );

      } else {
        Alert.alert(
          'Atenção',
          e.message ||
          'Não foi possível salvar o registro.'
        );
      }

    } finally {
      bloqueio.current = false;
      setOcupado(false);
    }
  }

  function campo(chave, titulo, opcoes = {}) {
    return (
      <Campo
        titulo={titulo}
        value={dados[chave]}
        onChangeText={valor =>
          atualizar(chave, valor)
        }
        editable={!ocupado}
        {...opcoes}
      />
    );
  }

  if (!administrador) {
    return (
      <View style={styles.centralizado}>
        <MaterialCommunityIcons
          name="lock-outline"
          size={48}
          color="#205B4E"
        />

        <Text style={styles.aviso}>
          Somente o administrador pode alterar
          contatos e endereços.
        </Text>
      </View>
    );
  }

  if (carregando) {
    return (
      <View style={styles.centralizado}>
        <ActivityIndicator
          size="large"
          color="#205B4E"
        />
      </View>
    );
  }

  if (erro) {
    return (
      <View style={styles.centralizado}>
        <Text style={styles.aviso}>
          {erro}
        </Text>

        <TouchableOpacity
          style={styles.botao}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.botaoTexto}>
            Voltar
          </Text>
        </TouchableOpacity>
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
          {id
            ? contato
              ? 'Editar contato'
              : 'Editar endereço'
            : contato
              ? 'Novo contato'
              : 'Novo endereço'}
        </Text>

        <Text style={styles.subtitulo}>
          Estas informações serão compartilhadas
          com a equipe de cuidadores.
        </Text>

        <View style={styles.card}>
          {campo(
            'nome',
            contato ? 'Nome' : 'Nome do local',
            {
              obrigatorio: true,
              maxLength: 120,
              placeholder: contato
                ? 'Ex.: Dra. Mariana'
                : 'Ex.: Hospital de referência',
            }
          )}

          <Text style={styles.label}>
            Categoria *
          </Text>

          <View style={styles.categorias}>
            {Object.entries(
              CATEGORIAS[dados.tipo]
            ).map(([valor, titulo]) => (
              <TouchableOpacity
                key={valor}
                disabled={ocupado}
                accessibilityRole="button"
                accessibilityState={{
                  selected:
                    dados.categoria === valor,
                }}
                style={[
                  styles.chip,
                  dados.categoria === valor &&
                    styles.chipAtivo,
                ]}
                onPress={() =>
                  atualizar('categoria', valor)
                }
              >
                <Text style={[
                  styles.chipTexto,
                  dados.categoria === valor &&
                    styles.chipTextoAtivo,
                ]}>
                  {titulo}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {contato ? (
            <>
              {campo('telefone', 'Telefone', {
                obrigatorio: true,
                keyboardType: 'phone-pad',
                maxLength: 30,
                placeholder: '(51) 99999-0000',
              })}

              {campo('whatsapp', 'WhatsApp', {
                keyboardType: 'phone-pad',
                maxLength: 30,
                placeholder: '+55 51 99999-0000',
              })}

              {campo('email', 'E-mail', {
                keyboardType: 'email-address',
                autoCapitalize: 'none',
                maxLength: 254,
                placeholder: 'contato@exemplo.com',
              })}
            </>
          ) : (
            <>
              {campo('cep', 'CEP', {
                keyboardType: 'number-pad',
                maxLength: 9,
                placeholder: '00000-000',
              })}

              {campo('rua', 'Rua', {
                obrigatorio: true,
                maxLength: 200,
                placeholder: 'Nome da rua ou avenida',
              })}

              {campo('numero', 'Número', {
                obrigatorio: true,
                maxLength: 20,
                placeholder: 'Ex.: 150 ou S/N',
              })}

              {campo('bairro', 'Bairro', {
                maxLength: 100,
              })}

              <View style={styles.linha}>
                <View style={{ flex: 3 }}>
                  {campo('cidade', 'Cidade', {
                    obrigatorio: true,
                    maxLength: 100,
                  })}
                </View>

                <View style={{ flex: 1 }}>
                  {campo('estado', 'UF', {
                    obrigatorio: true,
                    autoCapitalize: 'characters',
                    maxLength: 2,
                    placeholder: 'RS',
                  })}
                </View>
              </View>

              {campo(
                'complemento',
                'Complemento',
                {
                  maxLength: 200,
                  placeholder: 'Bloco, sala, entrada...',
                }
              )}
            </>
          )}

          {campo('observacoes', 'Observações', {
            multiline: true,
            maxLength: 2000,
            placeholder: 'Informações adicionais...',
          })}

          <TouchableOpacity
            accessibilityRole="checkbox"
            accessibilityState={{
              checked: dados.favorito,
            }}
            disabled={ocupado}
            style={styles.favorito}
            onPress={() =>
              atualizar(
                'favorito',
                !dados.favorito
              )
            }
          >
            <MaterialCommunityIcons
              name={
                dados.favorito
                  ? 'star'
                  : 'star-outline'
              }
              size={26}
              color={
                dados.favorito
                  ? '#C58B20'
                  : '#205B4E'
              }
            />

            <View style={{ flex: 1 }}>
              <Text style={styles.favoritoTitulo}>
                Marcar como favorito
              </Text>

              <Text style={styles.favoritoDescricao}>
                Destacar para toda a equipe.
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          disabled={ocupado}
          style={[
            styles.botao,
            ocupado && styles.desabilitado,
          ]}
          onPress={salvar}
        >
          {ocupado ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <MaterialCommunityIcons
                name="content-save-outline"
                size={22}
                color="#FFFFFF"
              />

              <Text style={styles.botaoTexto}>
                {id
                  ? 'Salvar alterações'
                  : 'Cadastrar'}
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          disabled={ocupado}
          style={styles.cancelar}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelarTexto}>
            Cancelar
          </Text>
        </TouchableOpacity>
      </KeyboardAwareScrollView>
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
    paddingBottom: 45,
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
    marginBottom: 20,
    lineHeight: 21,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DFE8E3',
    borderRadius: 16,
    padding: 16,
  },

  campo: {
    marginBottom: 16,
  },

  label: {
    color: '#183B32',
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: '#D6E2DB',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#183B32',
    fontSize: 14,
  },

  multiline: {
    minHeight: 110,
    textAlignVertical: 'top',
  },

  categorias: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },

  chip: {
    backgroundColor: '#E5F1EB',
    borderRadius: 8,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },

  chipAtivo: {
    backgroundColor: '#205B4E',
  },

  chipTexto: {
    color: '#205B4E',
    fontSize: 13,
    fontWeight: '600',
  },

  chipTextoAtivo: {
    color: '#FFFFFF',
  },

  linha: {
    flexDirection: 'row',
    gap: 12,
  },

  favorito: {
    backgroundColor: '#F3F7F5',
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  favoritoTitulo: {
    color: '#183B32',
    fontWeight: '700',
  },

  favoritoDescricao: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 4,
  },

  botao: {
    backgroundColor: '#205B4E',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },

  cancelar: {
    padding: 16,
    alignItems: 'center',
  },

  cancelarTexto: {
    color: '#64748B',
    fontWeight: '600',
  },

  desabilitado: {
    opacity: 0.5,
  },

  centralizado: {
    flex: 1,
    backgroundColor: '#F3F7F5',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  aviso: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 12,
  },
});
