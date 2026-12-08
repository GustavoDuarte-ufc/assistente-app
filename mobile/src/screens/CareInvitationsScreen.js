import { spacing, radius, typography } from '../theme/tokens';

import React, {
    useState,
    useCallback,
    useRef
} from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    RefreshControl,
    Alert
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useFocusEffect, usePreventRemove } from '@react-navigation/native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { useCare } from '../contexts/CareContext';

import CreateInvitationModal from '../components/CreateInvitationModal';

import {
    validarEmailConvite,
    validarRespostaCriacao,
    validarRespostaCancelamento
} from '../utils/conviteValidator';

import { verificarConexao } from '../services/networkService';

import InvitationSummary from '../components/InvitationSummary';
import InvitationCard from '../components/InvitationCard';
import InvitationSuccessModal from '../components/InvitationSuccessModal';

import {
    listarConvites,
    criarConvite,
    cancelarConvite
} from '../services/conviteService';

import { colors } from '../theme/colors';

export default function CareInvitationsScreen({ navigation }) {

    const { sessao } = useAuth();

    const {
        idoso,
        idosoId,
        administrador,
        atualizarAmbiente
    } = useCare();

    const token = sessao?.token;
    const usuarioId = sessao?.usuario?.id;

    const [dados, setDados] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [atualizando, setAtualizando] = useState(false);
    const [erro, setErro] = useState(null);
    const [modalVisivel, setModalVisivel] = useState(false);
    const [criando, setCriando] = useState(false);
    const [erroCriacao, setErroCriacao] = useState(null);

    const [cancelandoId, setCancelandoId] = useState(null);
    const cancelamentoRef = useRef(false);
    const criacaoRef = useRef(false);
    const cicloCriacaoRef = useRef(0);
    const [conviteGerado, setConviteGerado] = useState(null);

    const telaAtivaRef = useRef(false);
    const consultaRef = useRef(0);
    const consultaEmAndamentoRef = useRef(false);

    const ocupado =
        carregando ||
        atualizando ||
        criando ||
        Boolean(conviteGerado) || Boolean(cancelandoId);

    usePreventRemove(
        criando || Boolean(conviteGerado) || Boolean(cancelandoId),
        () => {

            if (criando || cancelandoId) {

                Alert.alert(
                    'Operação em andamento',
                    'Aguarde a conclusão da operação.'
                );

                return;
            }

            Alert.alert(
                'Convite gerado',
                'Conclua o compartilhamento antes de sair desta tela.'
            );
        }
    );
    
    const carregarConvites = useCallback(async (manual = false) => {

        if (!telaAtivaRef.current) {
            return false;
        }

        const consultaId = ++consultaRef.current;

        consultaEmAndamentoRef.current = true;

        function consultaAtual() {
            return (
                telaAtivaRef.current &&
                consultaId === consultaRef.current
            );
        }

        try {

            setErro(null);
            setDados(null);

            setCarregando(!manual);
            setAtualizando(manual);

            if (!administrador || !idosoId) {
                throw new Error(
                    'Você não possui permissão para consultar convites.'
                );
            }

            if (!token || !usuarioId) {
                throw new Error(
                    'Não foi possível identificar sua sessão.'
                );
            }

            const conectado = await verificarConexao();

            if (!consultaAtual()) {
                return false;
            }

            if (!conectado) {
                throw new Error(
                    'Você precisa de internet para consultar os convites.'
                );
            }

            const resultado = await listarConvites(token);

            if (!consultaAtual()) {
                return false;
            }

            // Validação inicial da resposta.
            // A validação completa será ampliada na Fase 2.8.

            if (
                !resultado ||
                resultado.idosoId !== idosoId ||
                !Array.isArray(resultado.convites) ||
                !resultado.resumo ||
                typeof resultado.resumo !== 'object' ||
                !Number.isSafeInteger(resultado.total) ||
                resultado.total !== resultado.convites.length
            ) {
                throw new Error(
                    'O servidor retornou dados de convites inconsistentes.'
                );
            }

            setDados(resultado);

            return resultado;

        } catch (erro) {

            if (!consultaAtual()) {
                return false;
            }

            setDados(null);

            if (
                erro.status === 401 ||
                erro.status === 403
            ) {

                setErro(
                    'Não foi possível confirmar sua autorização.'
                );

                try {

                    await atualizarAmbiente();

                } catch {

                    if (consultaAtual()) {
                        setErro(
                            'Não foi possível revalidar o ambiente de cuidado.'
                        );
                    }

                }

                return false;
            }

            setErro(
                erro.message ||
                'Não foi possível consultar os convites.'
            );

            return false;

        } finally {

            if (consultaAtual()) {

                consultaEmAndamentoRef.current = false;

                setCarregando(false);
                setAtualizando(false);

            }

        }

    }, [
        token,
        usuarioId,
        idosoId,
        administrador,
        atualizarAmbiente
    ]);

    
    useFocusEffect(

        useCallback(() => {

            telaAtivaRef.current = true;

            cicloCriacaoRef.current++;

            setModalVisivel(false);
            setErroCriacao(null);
            setConviteGerado(null);

            if (!cancelamentoRef.current) setCancelandoId(null);

            if (!criacaoRef.current) {
                setCriando(false);
            }

            carregarConvites();

            return () => {

                telaAtivaRef.current = false;

                consultaRef.current++;
                cicloCriacaoRef.current++;

                consultaEmAndamentoRef.current = false;

            };

        }, [carregarConvites])

    );


    function atualizarConvites() {

        if (
            !telaAtivaRef.current ||
            ocupado ||
            cancelamentoRef.current ||
            consultaEmAndamentoRef.current
        ) {
            return;
        }

        carregarConvites(true);
    }


    function abrirFormularioConvite() {

        if (
            !administrador ||
            !telaAtivaRef.current ||
            ocupado ||
            cancelamentoRef.current ||
            criacaoRef.current ||
            consultaEmAndamentoRef.current
        ) {
            return;
        }

        setErroCriacao(null);
        setModalVisivel(true);
    }

    function fecharFormularioConvite() {

        if (criacaoRef.current) return;

        setModalVisivel(false);
        setErroCriacao(null);
    }

    async function executarCriacaoConvite(email) {

        if (
            !administrador ||
            !token ||
            !idosoId ||
            !usuarioId ||
            !modalVisivel ||
            !telaAtivaRef.current ||
            ocupado ||
            cancelamentoRef.current ||
            criacaoRef.current ||
            consultaEmAndamentoRef.current
        ) {
            return;
        }

        setErroCriacao(null);

        let emailNormalizado;

        try {

            emailNormalizado = validarEmailConvite(
                email,
                sessao?.usuario?.email
            );

        } catch (erro) {

            setErroCriacao(erro.message);

            return;
        }

        const ciclo = cicloCriacaoRef.current;

        function operacaoAtual() {

            return (
                telaAtivaRef.current &&
                ciclo === cicloCriacaoRef.current
            );
        }

        criacaoRef.current = true;

        setCriando(true);

        let solicitacaoEnviada = false;

        try {

            const conectado = await verificarConexao();

            if (!operacaoAtual()) return;

            if (!conectado) {

                setErroCriacao(
                    'Você precisa de internet para criar um convite.'
                );

                return;
            }

            solicitacaoEnviada = true;

            const resposta = await criarConvite(
                token,
                emailNormalizado
            );

            if (!operacaoAtual()) return;

            const convite = validarRespostaCriacao(
                resposta,
                emailNormalizado
            );

            setModalVisivel(false);
            setErroCriacao(null);

            // Mantém o código temporariamente para cópia e compartilhamento.

            setConviteGerado({
                ...convite,
                usuarioId,
                idosoId
            });

            await carregarConvites(true);

        } catch (erro) {

            if (!operacaoAtual()) return;

            if (erro.status === 401 || erro.status === 403) {

                setModalVisivel(false);
                setDados(null);

                setErro(
                    'Não foi possível confirmar sua autorização.'
                );

                try {

                    await atualizarAmbiente();

                } catch {

                    if (operacaoAtual()) {

                        setErro(
                            'Não foi possível revalidar o ambiente de cuidado.'
                        );

                    }
                }

                return;
            }

            if (erro.status === 400) {

                setErroCriacao(
                    erro.message || 'Dados do convite inválidos.'
                );

                return;
            }

            if (erro.status === 404) {

                setErroCriacao(
                    'Não foi encontrada uma conta com esse e-mail.'
                );

                return;
            }

            if (erro.status === 409) {

                setErroCriacao(
                    erro.message ||
                    'O usuário já possui vínculo ou convite pendente.'
                );

                return;
            }

            if (
                solicitacaoEnviada &&
                (!erro.status || erro.status >= 500)
            ) {

                setModalVisivel(false);

                Alert.alert(
                    'Resultado não confirmado',
                    'Não foi possível confirmar a criação do convite. ' +
                    'Consulte a lista antes de tentar novamente.'
                );

                await carregarConvites(true);

                return;
            }

            setErroCriacao(
                'Não foi possível criar o convite.'
            );

        } finally {

            criacaoRef.current = false;

            if (telaAtivaRef.current) {

                setCriando(false);

            }
        }
    }


    function solicitarCancelamento(convite) {
        if (!administrador || !token || !usuarioId || !idosoId ||
            !telaAtivaRef.current || ocupado || modalVisivel ||
            cancelamentoRef.current || criacaoRef.current ||
            consultaEmAndamentoRef.current || convite.status !== 'pendente' ||
            !/^[a-f0-9]{24}$/i.test(convite.id)) return;

        const ciclo = cicloCriacaoRef.current;
        cancelamentoRef.current = true;
        setCancelandoId(convite.id);
        const atual = () => telaAtivaRef.current && ciclo === cicloCriacaoRef.current;
        function liberar() {
            cancelamentoRef.current = false;
            if (telaAtivaRef.current) setCancelandoId(null);
        }
        async function confirmar() {
            if (!atual()) { liberar(); return; }
            try {
                const conectado = await verificarConexao();
                if (!atual()) return;
                if (!conectado) {
                    Alert.alert('Atenção', 'Você precisa de internet para cancelar um convite.');
                    return;
                }
                const resposta = await cancelarConvite(token, convite.id);
                if (!atual()) return;
                validarRespostaCancelamento(resposta, convite);
                await carregarConvites(true);
            } catch (erro) {
                if (!atual()) return;
                if (erro.status === 401 || erro.status === 403) {
                    setDados(null);
                    setErro('Não foi possível confirmar sua autorização.');
                    try { await atualizarAmbiente(); } catch {
                        if (atual()) setErro('Não foi possível revalidar o ambiente de cuidado.');
                    }
                    return;
                }
                Alert.alert('Cancelamento não confirmado',
                    erro.status === 410 ? 'Este convite já expirou.' :
                    'Consulte a lista atualizada antes de tentar novamente.');
                await carregarConvites(true);
            } finally { liberar(); }
        }
        let decidido = false;
        function decidir(acao) {
            if (decidido) return;
            decidido = true;
            return acao();
        }
        Alert.alert('Cancelar convite?', `O convite de ${convite.email} será invalidado.`, [
            { text: 'Voltar', style: 'cancel', onPress: () => decidir(liberar) },
            { text: 'Cancelar convite', style: 'destructive', onPress: () => decidir(confirmar) }
        ], { cancelable: false });
    }

    function renderizarCabecalho() {

        return (
            <View>

                <View style={styles.apresentacao}>

                    <MaterialCommunityIcons
                        name="account-multiple-plus-outline"
                        size={34}
                        color={colors.white}
                    />

                    <Text style={styles.tituloApresentacao}>
                        Convide novos cuidadores
                    </Text>

                    <Text style={styles.descricaoApresentacao}>
                        Amplie sua equipe e compartilhe as
                        responsabilidades do cuidado.
                    </Text>

                    {/* Habilitado na Fase 2.5 */}

                    <TouchableOpacity
                        style={[
                            styles.botaoNovo,
                            ocupado && styles.botaoDesabilitado
                        ]}
                        onPress={abrirFormularioConvite}
                        disabled={ocupado}
                        accessibilityRole="button"
                        accessibilityState={{ disabled: ocupado }}
                        testID="novo-convite"
                    >

                        <MaterialCommunityIcons
                            name="account-plus-outline"
                            size={22}
                            color={colors.primary}
                        />

                        <Text style={styles.textoBotaoNovo}>
                            Novo convite
                        </Text>

                    </TouchableOpacity>


                </View>

                <InvitationSummary resumo={dados.resumo} />

                <View style={styles.cabecalhoLista}>

                    <Text style={styles.subtitulo}>
                        Convites enviados
                    </Text>

                    <Text style={styles.quantidade}>
                        {dados.total}
                        {dados.total === 1
                            ? ' registro'
                            : ' registros'}
                    </Text>

                </View>

            </View>
        );
    }

    function renderizarListaVazia() {

        return (
            <View style={styles.listaVazia}>

                <MaterialCommunityIcons
                    name="email-outline"
                    size={48}
                    color={colors.primary}
                />

                <Text style={styles.tituloVazio}>
                    Nenhum convite enviado
                </Text>

                <Text style={styles.mensagem}>
                    Os convites enviados para novos
                    cuidadores aparecerão aqui.
                </Text>

            </View>
        );
    }

    function renderizarRodape() {

        return (
            <View style={styles.orientacao}>

                <MaterialCommunityIcons
                    name="information-outline"
                    size={24}
                    color={colors.primary}
                />

                <Text style={styles.textoOrientacao}>
                    Os convites possuem validade de 24 horas
                    e devem ser utilizados pelo destinatário
                    indicado.
                </Text>

            </View>
        );
    }

    return (

        <SafeAreaView style={styles.container}>

            <View style={styles.header}>

                <View style={styles.headerTop}>

                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        accessibilityRole="button"
                        accessibilityLabel="Voltar"
                        style={styles.botaoIcone}
                    >

                        <MaterialCommunityIcons
                            name="arrow-left"
                            size={26}
                            color={colors.white}
                        />

                    </TouchableOpacity>

                    <Text style={styles.marca}>
                        Agenda App
                    </Text>

                    <TouchableOpacity
                        onPress={atualizarConvites}
                        disabled={ocupado || !administrador}
                        accessibilityRole="button"
                        accessibilityLabel="Atualizar convites"
                        accessibilityState={{
                            disabled: ocupado || !administrador
                        }}
                        style={styles.botaoIcone}
                        testID="atualizar-convites"
                    >

                        {atualizando ? (

                            <ActivityIndicator
                                color={colors.white}
                            />

                        ) : (

                            <MaterialCommunityIcons
                                name="refresh"
                                size={25}
                                color={colors.white}
                            />

                        )}

                    </TouchableOpacity>

                </View>

                <Text style={styles.titulo}>
                    Gerenciar convites
                </Text>

                <Text style={styles.descricao}>
                    Ambiente de cuidado de {idoso?.nome}
                </Text>

            </View>

            {!administrador ? (

                <View style={styles.centralizado}>

                    <MaterialCommunityIcons
                        name="lock-outline"
                        size={50}
                        color={colors.warning}
                    />

                    <Text style={styles.tituloErro}>
                        Acesso não permitido
                    </Text>

                    <Text style={styles.mensagem}>
                        Apenas administradores podem
                        gerenciar convites.
                    </Text>

                </View>

            ) : (carregando || atualizando || criando) ? (

                <View style={styles.centralizado}>

                    <ActivityIndicator
                        size="large"
                        color={colors.primary}
                    />

                    <Text style={styles.mensagem}>
                        {atualizando
                            ? 'Atualizando convites...'
                            : 'Carregando convites...'}
                    </Text>

                </View>

            ) : erro ? (

                <View style={styles.centralizado}>

                    <MaterialCommunityIcons
                        name="alert-circle-outline"
                        size={55}
                        color={colors.warning}
                    />

                    <Text style={styles.tituloErro}>
                        Não foi possível carregar os convites
                    </Text>

                    <Text style={styles.mensagem}>
                        {erro}
                    </Text>

                    <TouchableOpacity
                        style={styles.botao}
                        onPress={atualizarConvites}
                        accessibilityRole="button"
                        testID="tentar-novamente-convites"
                    >

                        <Text style={styles.textoBotao}>
                            Tentar novamente
                        </Text>

                    </TouchableOpacity>

                </View>

            ) : dados ? (

                <FlatList
                    data={dados.convites}
                    keyExtractor={item => item.id}
                    renderItem={({ item }) => (

                        <InvitationCard
                            convite={item}
                            administrador={administrador}
                            desabilitado={ocupado}
                            cancelando={cancelandoId === item.id}
                            onCancelar={solicitarCancelamento}
                        />

                    )}
                    ListHeaderComponent={renderizarCabecalho}
                    ListEmptyComponent={renderizarListaVazia}
                    ListFooterComponent={renderizarRodape}
                    refreshControl={

                        <RefreshControl
                            refreshing={atualizando}
                            onRefresh={atualizarConvites}
                            colors={[colors.primary]}
                            tintColor={colors.primary}
                        />

                    }
                    contentContainerStyle={styles.lista}
                    style={styles.areaLista}
                    showsVerticalScrollIndicator={false}
                    testID="lista-convites"
                />

            
            ) : null}

            {modalVisivel && administrador && (
                <CreateInvitationModal
                    visivel={modalVisivel}
                    criando={criando}
                    erro={erroCriacao}
                    onFechar={fecharFormularioConvite}
                    onCriar={executarCriacaoConvite}
                />
            )}

            {conviteGerado &&
                administrador &&
                conviteGerado.usuarioId === usuarioId &&
                conviteGerado.idosoId === idosoId && (

                    <InvitationSuccessModal
                        visivel={true}
                        convite={conviteGerado}
                        onFechar={() => setConviteGerado(null)}
                    />

                )
            }

        </SafeAreaView>
    );
}


const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: colors.primary
    },

    header: {
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.xl,
        paddingBottom: 24
    },

    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 22
    },

    botaoIcone: {
        padding: 8
    },

    marca: {
        flex: 1,
        marginLeft: 8,
        fontSize: 16,
        fontWeight: '600',
        color: colors.white
    },

    titulo: {
        fontSize: typography.title,
        fontWeight: '700',
        color: colors.white,
        marginBottom: 6
    },

    descricao: {
        fontSize: 14,
        color: colors.primaryLight
    },

    areaLista: {
        flex: 1,
        backgroundColor: colors.background
    },

    lista: {
        flexGrow: 1,
        padding: spacing.xl,
        paddingBottom: 30
    },

    apresentacao: {
        backgroundColor: colors.primary,
        borderRadius: radius.lg,
        padding: spacing.xl,
        marginBottom: 24
    },

    tituloApresentacao: {
        fontSize: typography.heading,
        fontWeight: '700',
        color: colors.white,
        marginTop: 12,
        marginBottom: 8
    },

    descricaoApresentacao: {
        fontSize: 14,
        color: colors.primaryLight,
        lineHeight: 21
    },

    botaoNovo: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.white,
        borderRadius: radius.md,
        padding: 14,
        marginTop: 18,
        gap: 8
    },

    botaoDesabilitado: {
        opacity: 0.6
    },

    textoBotaoNovo: {
        color: colors.primary,
        fontSize: typography.body,
        fontWeight: '700'
    },

    cabecalhoLista: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 14,
        gap: 8
    },

    subtitulo: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.text
    },

    quantidade: {
        fontSize: 12,
        color: colors.textSecondary
    },

    listaVazia: {
        backgroundColor: colors.white,
        borderRadius: radius.lg,
        alignItems: 'center',
        padding: 26,
        gap: 12
    },

    tituloVazio: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.text,
        textAlign: 'center'
    },

    orientacao: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.primaryLight,
        borderRadius: radius.md,
        padding: 15,
        marginTop: 14,
        gap: 10
    },

    textoOrientacao: {
        flex: 1,
        fontSize: typography.caption,
        lineHeight: 20,
        color: colors.primary
    },

    centralizado: {
        flex: 1,
        backgroundColor: colors.background,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 28,
        gap: 16
    },

    mensagem: {
        fontSize: 14,
        color: colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22
    },

    tituloErro: {
        fontSize: typography.heading,
        fontWeight: '700',
        color: colors.text,
        textAlign: 'center'
    },

    botao: {
        backgroundColor: colors.primary,
        borderRadius: radius.md,
        paddingVertical: 14,
        paddingHorizontal: 25
    },

    textoBotao: {
        color: colors.white,
        fontSize: 14,
        fontWeight: '600'
    }

});
