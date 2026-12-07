import React, {
    useState,
    useCallback,
    useRef
} from 'react';

import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet,
    Linking,
    Image,
    Alert
} from 'react-native';

import {
    useFocusEffect
} from '@react-navigation/native';

import {
    MaterialCommunityIcons
} from '@expo/vector-icons';

import {
    useAuth
} from '../contexts/AuthContext';

import {
    buscarConteudo,
    definirFavorito,
    registrarProgresso
} from '../services/guidanceService';

import SpeechPlayer from '../components/guidance/SpeechPlayer';

function urlSegura(url) {

    try {

        const parsed = new URL(url);

        return (
            parsed.protocol === 'https:' &&
            !parsed.username &&
            !parsed.password
        );

    } catch {

        return false;
    }
}

async function abrirLink(url) {

    try {

        if (!urlSegura(url)) {

            throw new Error(
                'Link indisponível ou inválido.'
            );
        }

        await Linking.openURL(url);

    } catch (erro) {

        Alert.alert(
            'Não foi possível abrir o link',
            erro.message
        );
    }
}

function Bloco({ bloco }) {

    switch (bloco.tipo) {

        case 'titulo':

            return (

                <Text
                    accessibilityRole="header"
                    style={styles.subtitulo}
                >
                    {bloco.texto}
                </Text>
            );

        case 'lista':

            return (

                <View style={styles.grupo}>

                    {(bloco.itens || []).map((item, i) => (

                        <Text
                            key={i}
                            style={styles.texto}
                        >
                            • {item}
                        </Text>

                    ))}

                </View>
            );

        case 'passo':

            return (

                <View style={styles.passo}>

                    <Text style={styles.texto}>
                        {bloco.texto}
                    </Text>

                    {(bloco.itens || []).map((item, i) => (

                        <Text
                            key={i}
                            style={styles.texto}
                        >
                            • {item}
                        </Text>

                    ))}

                </View>
            );

        case 'alerta':

            return (

                <View style={styles.alerta}>

                    <Text style={styles.subtitulo}>
                        Atenção
                    </Text>

                    <Text style={styles.texto}>
                        {bloco.texto}
                    </Text>

                </View>
            );

        case 'imagem':

            return urlSegura(bloco.imagemUrl) ? (

                <View style={styles.grupo}>

                    <Image

                        source={{
                            uri: bloco.imagemUrl
                        }}

                        style={styles.imagem}

                        resizeMode="contain"

                        accessible

                        accessibilityLabel={
                            bloco.textoAlternativo ||
                            'Ilustração'
                        }

                    />

                    <Text style={styles.legenda}>
                        {bloco.textoAlternativo}
                    </Text>

                    <Text style={styles.legenda}>
                        {bloco.credito}
                    </Text>

                </View>

            ) : null;

        case 'paragrafo':

            return (

                <Text style={styles.texto}>
                    {bloco.texto}
                </Text>
            );

        default:

            return null;
    }
}

export default function GuidanceDetailScreen({ route }) {

    const { sessao } = useAuth();

    const token = sessao?.token;

    const id = route.params?.conteudoId;

    const [conteudo, setConteudo] = useState(null);

    const [carregando, setCarregando] = useState(true);

    const [erro, setErro] = useState('');

    const [ocupado, setOcupado] = useState(false);

    const [tentativa, setTentativa] = useState(0);

    const geracao = useRef(0);

    const trava = useRef(false);

    useFocusEffect(

        useCallback(() => {

            const atual = ++geracao.current;

            trava.current = false;

            setOcupado(false);

            setCarregando(true);

            setConteudo(null);

            setErro('');

            async function carregar() {

                try {

                    if (!token || !id) {

                        throw new Error(
                            'Sessão ou conteúdo indisponível.'
                        );
                    }

                    const dados = await buscarConteudo(
                        token,
                        id
                    );

                    if (geracao.current === atual) {

                        setConteudo(dados);
                    }

                } catch (e) {

                    if (geracao.current === atual) {

                        setErro(
                            e.message ||
                            'Erro ao carregar orientação.'
                        );
                    }

                } finally {

                    if (geracao.current === atual) {

                        setCarregando(false);
                    }
                }
            }

            carregar();

            return () => {

                geracao.current++;
            };

        }, [token, id, tentativa])
    );

    async function salvar(tipo) {

        if (
            !conteudo ||
            trava.current ||
            !token
        ) {
            return;
        }

        trava.current = true;

        setOcupado(true);

        const atual = geracao.current;

        try {

            const resultado = tipo === 'favorito'

                ? await definirFavorito(
                    token,
                    id,
                    !conteudo.favorito
                )

                : await registrarProgresso(
                    token,
                    id,
                    100
                );

            if (geracao.current === atual) {

                setConteudo(anterior => ({

                    ...anterior,

                    favorito: resultado.favorito,

                    visualizado: resultado.visualizado,

                    concluido: resultado.concluido,

                    progressoPercentual:
                        resultado.progressoPercentual
                }));
            }

        } catch (e) {

            if (geracao.current === atual) {

                Alert.alert(

                    'Não foi possível salvar',

                    e.message || 'Tente novamente.'
                );
            }

        } finally {

            if (geracao.current === atual) {

                trava.current = false;

                setOcupado(false);
            }
        }
    }

    if (carregando) {

        return (

            <View style={styles.centro}>

                <ActivityIndicator

                    size="large"

                    color="#205B4E"

                />

            </View>
        );
    }

    if (erro || !conteudo) {

        return (

            <View style={styles.centro}>

                <Text style={styles.texto}>

                    {erro || 'Conteúdo indisponível.'}

                </Text>

                <TouchableOpacity

                    style={styles.botao}

                    onPress={() =>
                        setTentativa(v => v + 1)
                    }

                >

                    <Text style={styles.botaoTexto}>
                        Tentar novamente
                    </Text>

                </TouchableOpacity>

            </View>
        );
    }

    const externo = [
        'video',
        'curso'
    ].includes(conteudo.tipo);

    return (

        <ScrollView

            style={styles.container}

            contentContainerStyle={styles.lista}

        >

            <View style={styles.banner}>

                <Text style={styles.legenda}>

                    {({

                        artigo: 'ARTIGO',

                        video: 'VÍDEO',

                        ilustrado: 'GUIA ILUSTRADO',

                        curso: 'CURSO'

                    })[conteudo.tipo]}

                    {conteudo.tempoLeituraMinutos > 0

                        ? ` · ${conteudo.tempoLeituraMinutos} MIN`

                        : ''}

                </Text>

                <Text

                    accessibilityRole="header"

                    style={styles.titulo}

                >
                    {conteudo.titulo}
                </Text>

                <Text style={styles.texto}>
                    {conteudo.resumo}
                </Text>

                <TouchableOpacity

                    accessibilityRole="button"

                    accessibilityState={{
                        disabled: ocupado,
                        selected: !!conteudo.favorito
                    }}

                    disabled={ocupado}

                    style={styles.secundario}

                    onPress={() => salvar('favorito')}

                >

                    <MaterialCommunityIcons

                        name={
                            conteudo.favorito
                                ? 'bookmark'
                                : 'bookmark-outline'
                        }

                        size={24}

                        color="#205B4E"

                    />

                    <Text style={styles.link}>

                        {conteudo.favorito

                            ? 'Remover dos favoritos'

                            : 'Adicionar aos favoritos'}

                    </Text>

                </TouchableOpacity>

            </View>

            {['artigo', 'ilustrado'].includes(
                conteudo.tipo
            ) && (

                <SpeechPlayer

                    key={id}

                    conteudo={conteudo}

                />

            )}

            {externo && (

                <TouchableOpacity

                    accessibilityRole="button"

                    style={styles.botao}

                    onPress={() =>
                        abrirLink(conteudo.urlExterna)
                    }

                >

                    <Text style={styles.botaoTexto}>

                        {conteudo.tipo === 'video'

                            ? 'Assistir ao vídeo original'

                            : 'Acessar curso original'}

                    </Text>

                </TouchableOpacity>

            )}

            <View style={styles.card}>

                {(conteudo.blocos || []).map((bloco, i) => (

                    <Bloco

                        key={i}

                        bloco={bloco}

                    />

                ))}

                {externo && (

                    <Text style={styles.texto}>

                        O material será aberto fora do
                        aplicativo e requer internet.

                    </Text>

                )}

            </View>

            <View style={styles.card}>

                <Text

                    accessibilityRole="header"

                    style={styles.subtitulo}

                >
                    Fontes e referências
                </Text>

                {(conteudo.referencias || []).map((ref, i) => {

                    const fonte = ref.fonteId;

                    return (

                        <View

                            key={i}

                            style={styles.grupo}

                        >

                            <Text style={styles.texto}>

                                {fonte?.titulo ||
                                    'Fonte indisponível'}

                            </Text>

                            <Text style={styles.legenda}>

                                {[
                                    fonte?.instituicao,
                                    fonte?.ano
                                ].filter(Boolean).join(' · ')}

                            </Text>

                            {!!ref.secao && (

                                <Text style={styles.legenda}>

                                    {ref.secao}

                                </Text>

                            )}

                            {!!ref.paginas?.length && (

                                <Text style={styles.legenda}>

                                    Páginas: {ref.paginas.join(', ')}

                                </Text>

                            )}

                            {!!fonte?.credito && (

                                <Text style={styles.legenda}>

                                    {fonte.credito}

                                </Text>

                            )}

                            {!!fonte?.licenca && (

                                <Text style={styles.legenda}>

                                    Licença: {fonte.licenca}

                                </Text>

                            )}

                            {urlSegura(fonte?.url) && (

                                <TouchableOpacity

                                    accessibilityRole="link"

                                    onPress={() =>
                                        abrirLink(fonte.url)
                                    }

                                >

                                    <Text style={styles.link}>

                                        Consultar fonte original

                                    </Text>

                                </TouchableOpacity>

                            )}

                        </View>
                    );
                })}

            </View>

            <TouchableOpacity

                accessibilityRole="button"

                accessibilityState={{

                    disabled:
                        ocupado || !!conteudo.concluido
                }}

                disabled={
                    ocupado || conteudo.concluido
                }

                style={[

                    styles.botao,

                    (ocupado || conteudo.concluido) &&
                        styles.desabilitado
                ]}

                onPress={() => salvar('progresso')}

            >

                <Text style={styles.botaoTexto}>

                    {conteudo.concluido

                        ? 'Conteúdo concluído'

                        : 'Marcar como concluído'}

                </Text>

            </TouchableOpacity>

            <Text style={styles.legenda}>

                Material educativo. Não substitui avaliação
                ou orientação profissional de saúde.

            </Text>

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: {

        flex: 1,

        backgroundColor: '#F3F7F5'
    },

    lista: {

        padding: 16,

        paddingBottom: 40,

        gap: 16
    },

    centro: {

        flex: 1,

        justifyContent: 'center',

        alignItems: 'center',

        padding: 24,

        gap: 16,

        backgroundColor: '#F3F7F5'
    },

    banner: {

        backgroundColor: '#E5F1EB',

        borderRadius: 20,

        padding: 20,

        gap: 12
    },

    titulo: {

        fontSize: 25,

        fontWeight: '700',

        color: '#183B32'
    },

    subtitulo: {

        fontSize: 19,

        fontWeight: '700',

        color: '#183B32'
    },

    texto: {

        fontSize: 16,

        lineHeight: 25,

        color: '#183B32'
    },

    legenda: {

        fontSize: 13,

        lineHeight: 19,

        color: '#526C61'
    },

    card: {

        backgroundColor: '#FFFFFF',

        borderRadius: 18,

        padding: 18,

        gap: 14
    },

    grupo: {

        gap: 8
    },

    passo: {

        backgroundColor: '#F3F7F5',

        padding: 12,

        borderRadius: 10,

        gap: 8
    },

    alerta: {

        backgroundColor: '#FFF4DC',

        padding: 14,

        borderRadius: 12,

        gap: 8
    },

    imagem: {

        width: '100%',

        height: 220
    },

    botao: {

        minHeight: 48,

        backgroundColor: '#205B4E',

        padding: 16,

        borderRadius: 14,

        alignItems: 'center'
    },

    botaoTexto: {

        color: '#FFFFFF',

        fontSize: 15,

        fontWeight: '700'
    },

    secundario: {

        minHeight: 48,

        flexDirection: 'row',

        alignItems: 'center',

        gap: 10,

        paddingVertical: 10
    },

    link: {

        color: '#205B4E',

        fontSize: 15,

        fontWeight: '700',

        flexShrink: 1
    },

    desabilitado: {

        opacity: 0.65
    }
});