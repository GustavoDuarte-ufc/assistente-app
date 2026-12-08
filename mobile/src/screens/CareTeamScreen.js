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

import {
    useFocusEffect,
    usePreventRemove
} from '@react-navigation/native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';
import { useCare } from '../contexts/CareContext';

import {
    listarCuidadores,
    removerCuidador
} from '../services/cuidadorService';
import { verificarConexao } from '../services/networkService';
import {
    validarEquipe,
    validarRespostaRemocao,
    confirmarAusenciaCuidador,
    validarPermissaoEquipe
} from '../utils/equipeValidator';

import CareMemberCard from '../components/CareMemberCard';
import CareTeamSummary from '../components/CareTeamSummary';

import { colors } from '../theme/colors';


export default function CareTeamScreen({ navigation }) {

    const { sessao } = useAuth();

    const {
        idoso,
        idosoId,
        administrador,
        atualizarAmbiente
    } = useCare();

    const token = sessao?.token;
    const usuarioId = sessao?.usuario?.id;

    const [equipe, setEquipe] = useState(null);

    const [carregando, setCarregando] = useState(true);

    const [atualizando, setAtualizando] = useState(false);

    const [erro, setErro] = useState(null);

    const consultaRef = useRef(0);

    const [removendoId, setRemovendoId] = useState(null);

    const remocaoRef = useRef(false);
    const telaAtivaRef = useRef(false);
    const cicloRef = useRef(0);
    const consultaEmAndamentoRef = useRef(false);
    const confirmacaoRef = useRef(0);
    const carregarEquipeAtualRef = useRef(null);

    const ocupado =
        carregando ||
        atualizando ||
        removendoId !== null;

    usePreventRemove(
        removendoId !== null,
        () => {

            Alert.alert(
                'Operação em andamento',
                'Aguarde a conclusão da remoção.'
            );

        }
    );

    const carregarEquipe = useCallback(async (manual = false) => {

        if (!telaAtivaRef.current) return false;

        const ciclo = cicloRef.current;
        const consultaId = ++consultaRef.current;
        consultaEmAndamentoRef.current = true;

        function consultaAtual() {
            return telaAtivaRef.current &&
                ciclo === cicloRef.current &&
                consultaId === consultaRef.current;
        }

        try {

            setErro(null);

            if (manual) {

                setAtualizando(true);

            } else {

                setCarregando(true);

            }

            const conectado = await verificarConexao();

            if (!consultaAtual()) {
                return false;
            }

            if (!conectado) {

                throw new Error(
                    'Você precisa de conexão para consultar a equipe.'
                );

            }

            const resultado = await listarCuidadores(token);

            if (!consultaAtual()) {
                return false;
            }

            // 1. Validar a estrutura da equipe.

            const equipeValidada = validarEquipe(
                resultado,
                idosoId,
                usuarioId
            );


            // 2. Validar a consistência das permissões.

            validarPermissaoEquipe(
                equipeValidada,
                administrador
            );


            // 3. Disponibilizar os dados validados.

            setEquipe(equipeValidada);

            return equipeValidada;

        } catch (erro) {

            if (!consultaAtual()) {
                return false;
            }

            setEquipe(null);

            if (erro.status === 401 || erro.status === 403) {

                setErro(
                    'Não foi possível confirmar sua autorização.'
                );

                try {
                    await atualizarAmbiente();
                } catch {
                    if (consultaAtual()) {
                        setErro('Não foi possível revalidar o ambiente de cuidado.');
                    }
                }

                return false;

            }

            setErro(
                erro.message ||
                'Não foi possível consultar a equipe.'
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
        idosoId,
        usuarioId,
        administrador,
        atualizarAmbiente
    ]);

    useFocusEffect(

        useCallback(() => {

            telaAtivaRef.current = true;

            cicloRef.current++;

            // Registrar a função de consulta do ciclo atual.

            carregarEquipeAtualRef.current = carregarEquipe;


            // Limpar estado de remoções já encerradas.

            if (!remocaoRef.current) {

                setRemovendoId(null);

            }


            // Consultar os dados atuais da equipe.

            carregarEquipe();


            return () => {

                telaAtivaRef.current = false;

                cicloRef.current++;

                consultaRef.current++;

                consultaEmAndamentoRef.current = false;

                carregarEquipeAtualRef.current = null;

            };

        }, [carregarEquipe])

    );

    function confirmacaoValida(confirmacao) {

        return (

            telaAtivaRef.current &&

            confirmacao.ciclo === cicloRef.current &&

            confirmacao.consulta === consultaRef.current &&

            confirmacao.id === confirmacaoRef.current

        );

    }

    async function executarRemocao(membro, confirmacao) {

        if (
            !confirmacaoValida(confirmacao) ||
            ocupado ||
            remocaoRef.current ||
            consultaEmAndamentoRef.current
        ) {
            return;
        }

        // Consome a confirmação para impedir sua reutilização.

        confirmacaoRef.current++;

        if (
            !administrador ||
            membro.papel !== 'cuidador' ||
            membro.souEu
        ) {

            Alert.alert(
                'Acesso não permitido',
                'Você não possui permissão para remover este membro.'
            );

            return;

        }

        const ciclo = cicloRef.current;

        function operacaoAtual() {

            return (

                telaAtivaRef.current &&

                ciclo === cicloRef.current

            );

        }

        remocaoRef.current = true;

        setRemovendoId(membro.id);

        let solicitacaoEnviada = false;

        try {

            const conectado = await verificarConexao();

            if (!operacaoAtual()) {
                return;
            }

            if (!conectado) {

                Alert.alert(
                    'Sem conexão',
                    'Você precisa de internet para remover um cuidador.'
                );

                return;

            }

            if (!token) {

                Alert.alert(
                    'Sessão inválida',
                    'Não foi possível identificar sua sessão.'
                );

                return;

            }

            solicitacaoEnviada = true;

            const respostaRemocao = await removerCuidador(
                token,
                membro.id
            );

            if (!operacaoAtual()) {
                return;
            }

            validarRespostaRemocao(
                respostaRemocao,
                membro.id
            );

            let equipeAtualizada = false;

            try {

                equipeAtualizada = await carregarEquipe(true);

            } catch {

                equipeAtualizada = false;

            }

            if (!operacaoAtual()) {
                return;
            }

            if (!equipeAtualizada) {

            Alert.alert(
                'Cuidador removido',
                'O vínculo foi removido com sucesso, mas não foi possível atualizar a equipe. Consulte a lista novamente.'
            );

            return;

        }

        const cuidadorAusente = confirmarAusenciaCuidador(
            equipeAtualizada,
            membro.id
        );

        if (!cuidadorAusente) {

            Alert.alert(
                'Resultado inconsistente',
                'O servidor informou a remoção, mas o cuidador ainda aparece na equipe. Atualize a lista antes de tentar novamente.'
            );

            return;

        }

        Alert.alert(
            'Cuidador removido',
            'O vínculo do cuidador foi removido com sucesso.'
        );

        } catch (erro) {

            if (!operacaoAtual()) {
                return;
            }

            if (
                erro.status === 401 ||
                erro.status === 403
            ) {

                Alert.alert(
                    'Acesso não autorizado',
                    'Não foi possível confirmar sua autorização.'
                );

                try {

                    await atualizarAmbiente();

                } catch {

                    if (operacaoAtual()) {

                        setEquipe(null);

                        setErro(
                            'Não foi possível revalidar o ambiente de cuidado.'
                        );

                    }

                }

                return;

            }

            if (erro.status === 404) {

                Alert.alert(
                    'Cuidador não encontrado',
                    'Este membro pode não fazer mais parte da equipe.'
                );

                await carregarEquipe(true);

                return;

            }

            if (erro.status === 409) {

                Alert.alert(
                    'Conflito',
                    erro.message
                );

                await carregarEquipe(true);

                return;

            }

            if (
                solicitacaoEnviada &&
                (!erro.status || erro.status >= 500)
            ) {

                Alert.alert(
                    'Resultado não confirmado',
                    'Não foi possível confirmar a remoção. Atualize a equipe antes de tentar novamente.'
                );

                await carregarEquipe(true);

                return;

            }

            Alert.alert(
                'Não foi possível remover',
                erro.message ||
                'Ocorreu um erro durante a operação.'
            );

        } finally {

    try {

        // Verificar se uma solicitação foi enviada
        // durante um ciclo anterior da tela.

        if (
            solicitacaoEnviada &&
            telaAtivaRef.current &&
            ciclo !== cicloRef.current &&
            carregarEquipeAtualRef.current
        ) {

            // Consultar a equipe utilizando o ciclo atual.

            await carregarEquipeAtualRef.current(true);

        }

    } finally {

        remocaoRef.current = false;

        if (telaAtivaRef.current) {

            setRemovendoId(null);

        }

    }

}

    }

    function confirmarRemocao(membro) {

        if (
            !telaAtivaRef.current ||
            ocupado ||
            remocaoRef.current ||
            consultaEmAndamentoRef.current
        ) {
            return;
        }

        if (
            !administrador ||
            membro.papel !== 'cuidador' ||
            membro.souEu
        ) {
            return;
        }

        const confirmacao = {

            id: ++confirmacaoRef.current,

            ciclo: cicloRef.current,

            consulta: consultaRef.current

        };

        function invalidarConfirmacao() {

            if (
                confirmacao.id === confirmacaoRef.current
            ) {

                confirmacaoRef.current++;

            }

        }

        Alert.alert(

            'Remover cuidador?',

            `${membro.nome} perderá o vínculo com este ambiente de cuidado. Sua conta continuará existindo.\n\nDeseja continuar?`,

            [

                {
                    text: 'Cancelar',

                    style: 'cancel',

                    onPress: invalidarConfirmacao
                },

                {
                    text: 'Remover',

                    style: 'destructive',

                    onPress: () => executarRemocao(
                        membro,
                        confirmacao
                    )
                }

            ],

            {
                cancelable: true,

                onDismiss: invalidarConfirmacao
            }

        );

    }

    function atualizarEquipe() {

        if (!telaAtivaRef.current || ocupado || remocaoRef.current ||
            consultaEmAndamentoRef.current) return;

        carregarEquipe(true);

    }


    
    function renderizarCabecalho() {

        return (
            <View>

                <CareTeamSummary
                    total={equipe.total}
                    resumo={equipe.resumo}
                />

                {administrador && (
                    <TouchableOpacity
                        style={[
                            styles.botaoConvites,
                            ocupado && { opacity: 0.5 }
                        ]}
                        disabled={ocupado}
                        accessibilityRole="button"
                        accessibilityLabel="Gerenciar convites"
                        accessibilityState={{ disabled: ocupado }}
                        testID="gerenciar-convites"
                        onPress={() => {
                            if (
                                !telaAtivaRef.current ||
                                ocupado ||
                                remocaoRef.current ||
                                consultaEmAndamentoRef.current
                            ) {
                                return;
                            }

                            navigation.navigate('CareInvitations');
                        }}
                    >

                        <View style={styles.iconeConvites}>
                            <MaterialCommunityIcons
                                name="account-plus-outline"
                                size={26}
                                color={colors.primary}
                            />
                        </View>

                        <View style={styles.informacoesConvites}>

                            <Text style={styles.tituloConvites}>
                                Gerenciar convites
                            </Text>

                            <Text style={styles.descricaoConvites}>
                                Convide novos cuidadores para sua equipe.
                            </Text>

                        </View>

                        <MaterialCommunityIcons
                            name="chevron-right"
                            size={24}
                            color={colors.primary}
                        />

                    </TouchableOpacity>
                )}

                <View style={styles.cabecalhoLista}>

                    <Text style={styles.subtitulo}>
                        Membros da equipe
                    </Text>

                    <Text style={styles.quantidade}>
                        {equipe.total}
                        {equipe.total === 1
                            ? ' pessoa'
                            : ' pessoas'}
                    </Text>

                </View>

            </View>
        );
    }



    function renderizarRodape() {

        return (

            <View style={styles.orientacao}>

                <MaterialCommunityIcons
                    name="information-outline"
                    size={23}
                    color={colors.primary}
                />

                <Text style={styles.textoOrientacao}>

                    O cuidado compartilhado fortalece a
                    organização e a comunicação da equipe.

                </Text>

            </View>

        );
    }


    return (

        <SafeAreaView style={styles.container}>

            {/* CABEÇALHO */}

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
                        onPress={atualizarEquipe}
                        disabled={ocupado}
                        accessibilityRole="button"
                        accessibilityLabel="Atualizar equipe"
                        style={styles.botaoIcone}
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
                    Minha equipe
                </Text>

                <Text style={styles.descricao}>

                    Juntos no cuidado de {idoso?.nome}

                </Text>

            </View>


            {/* CARREGAMENTO */}

            {carregando ? (

                <View style={styles.centralizado}>

                    <ActivityIndicator
                        size="large"
                        color={colors.primary}
                    />

                    <Text style={styles.mensagem}>

                        Carregando equipe de cuidado...

                    </Text>

                </View>

            ) : erro ? (

                /* TRATAMENTO DE ERROS */

                <View style={styles.centralizado}>

                    <MaterialCommunityIcons
                        name="alert-circle-outline"
                        size={55}
                        color={colors.warning}
                    />

                    <Text style={styles.tituloErro}>

                        Não foi possível carregar a equipe

                    </Text>

                    <Text style={styles.mensagem}>

                        {erro}

                    </Text>

                    <TouchableOpacity
                        style={styles.botao}
                        onPress={atualizarEquipe}
                        disabled={ocupado}
                    >

                        <Text style={styles.textoBotao}>
                            Tentar novamente
                        </Text>

                    </TouchableOpacity>

                </View>

            ) : equipe ? (

                /* LISTA DE MEMBROS */

                <FlatList

                    data={equipe.cuidadores}

                    keyExtractor={item => item.id}

                    renderItem={({ item }) => (

                        <CareMemberCard

                            membro={item}

                            podeRemover={
                                administrador &&
                                item.papel === 'cuidador' &&
                                !item.souEu
                            }

                            removendo={removendoId === item.id}

                            desabilitado={ocupado}

                            onRemover={confirmarRemocao}

                        />

                    )}

                    ListHeaderComponent={renderizarCabecalho}

                    ListFooterComponent={renderizarRodape}

                    ListEmptyComponent={

                        <Text style={styles.mensagem}>

                            Nenhum membro encontrado.

                        </Text>

                    }

                    refreshControl={

                        <RefreshControl
                            refreshing={atualizando}
                            onRefresh={atualizarEquipe}
                            colors={[colors.primary]}
                            tintColor={colors.primary}
                        />

                    }

                    contentContainerStyle={styles.lista}

                    showsVerticalScrollIndicator={false}

                />

            ) : null}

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

    lista: {
        flexGrow: 1,
        backgroundColor: colors.background,
        padding: spacing.xl,
        paddingBottom: 30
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
    },


    botaoConvites: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: '#DCE8E2',
        padding: 15,
        marginBottom: 22,
        gap: 12
    },

    iconeConvites: {
        width: 46,
        height: 46,
        borderRadius: radius.md,
        backgroundColor: colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center'
    },

    informacoesConvites: {
        flex: 1
    },

    tituloConvites: {
        fontSize: typography.body,
        fontWeight: '700',
        color: colors.primary,
        marginBottom: 4
    },

    descricaoConvites: {
        fontSize: 12,
        color: colors.textSecondary,
        lineHeight: 18
    }
});