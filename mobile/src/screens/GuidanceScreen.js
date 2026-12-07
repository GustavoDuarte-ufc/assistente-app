import React, {
    useState,
    useEffect,
    useCallback
} from 'react';

import {
    View,
    Text,
    TextInput,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    StyleSheet
} from 'react-native';

import {
    useFocusEffect
} from '@react-navigation/native';

import {
    MaterialCommunityIcons
} from '@expo/vector-icons';

import { useAuth } from '../contexts/AuthContext';

import {
    listarCategorias,
    listarConteudos
} from '../services/guidanceService';

import CategoryCard from '../components/guidance/CategoryCard';
import ContentCard from '../components/guidance/ContentCard';

const FILTROS = [
    { nome: 'Todos', valor: '' },
    { nome: 'Artigos', valor: 'artigo' },
    { nome: 'Vídeos', valor: 'video' },
    { nome: 'Ilustrados', valor: 'ilustrado' },
    { nome: 'Cursos', valor: 'curso' }
];

export default function GuidanceScreen({
    navigation
}) {

    const { sessao } = useAuth();

    const token = sessao?.token;

    const [categorias, setCategorias] = useState([]);
    const [conteudos, setConteudos] = useState([]);

    const [busca, setBusca] = useState('');
    const [buscaAplicada, setBuscaAplicada] = useState('');
    const [tipo, setTipo] = useState('');

    const [carregando, setCarregando] = useState(true);
    const [atualizando, setAtualizando] = useState(false);
    const [erro, setErro] = useState('');
    const [recarregar, setRecarregar] = useState(0);

    const pesquisando = Boolean(buscaAplicada || tipo);

    useEffect(() => {

        const timeout = setTimeout(() => {
            setBuscaAplicada(busca.trim());
        }, 400);

        return () => clearTimeout(timeout);

    }, [busca]);

    useFocusEffect(

        useCallback(() => {

            let ativo = true;

            async function carregar() {

                if (!token) {
                    setCarregando(false);
                    setAtualizando(false);
                    setErro('Sessão indisponível.');
                    return;
                }

                setCarregando(true);
                setErro('');

                try {

                    const [
                        categoriasAPI,
                        resultado
                    ] = await Promise.all([

                        listarCategorias(token),

                        listarConteudos(token, {
                            busca: buscaAplicada,
                            tipo,
                            limite: 100,
                            destaque: pesquisando
                                ? undefined
                                : true
                        })

                    ]);

                    if (!ativo) return;

                    setCategorias(categoriasAPI);
                    setConteudos(resultado.conteudos);

                } catch (error) {

                    if (!ativo) return;

                    setErro(
                        error.message ||
                        'Não foi possível carregar as orientações.'
                    );

                } finally {

                    if (ativo) {
                        setCarregando(false);
                        setAtualizando(false);
                    }
                }
            }

            carregar();

            return () => {
                ativo = false;
            };

        }, [
            token,
            buscaAplicada,
            tipo,
            pesquisando,
            recarregar
        ])
    );

    function atualizar() {

        setAtualizando(true);
        setRecarregar(valor => valor + 1);
    }

    function abrirConteudo(conteudo) {

        navigation.navigate(
            'GuidanceDetail',
            { conteudoId: conteudo.id }
        );
    }

    function abrirCategoria(categoria) {

        navigation.navigate(
            'GuidanceCategory',
            {
                categoriaSlug: categoria.slug,
                categoriaNome: categoria.nome
            }
        );
    }

    return (

        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.conteudo}
            keyboardShouldPersistTaps="handled"
            refreshControl={
                <RefreshControl
                    refreshing={atualizando}
                    onRefresh={atualizar}
                    colors={['#205B4E']}
                    tintColor="#205B4E"
                />
            }
        >

            <View style={styles.banner}>

                <MaterialCommunityIcons
                    name="hand-heart"
                    size={38}
                    color="#205B4E"
                />

                <Text style={styles.bannerTitulo}>
                    Conhecimento para cuidar melhor
                </Text>

                <Text style={styles.bannerDescricao}>
                    Informações educativas para apoiar
                    sua rotina de cuidado.
                </Text>

            </View>

            <TouchableOpacity
                style={styles.favoritos}
                accessibilityRole="button"
                onPress={() =>
                    navigation.navigate('GuidanceFavorites')
                }
            >

                <MaterialCommunityIcons
                    name="bookmark-outline"
                    size={24}
                    color="#205B4E"
                />

                <Text style={styles.favoritosTexto}>
                    Minhas orientações favoritas
                </Text>

                <MaterialCommunityIcons
                    name="chevron-right"
                    size={22}
                    color="#205B4E"
                />

            </TouchableOpacity>

            <View style={styles.buscaContainer}>

                <MaterialCommunityIcons
                    name="magnify"
                    size={24}
                    color="#60786E"
                />

                <TextInput
                    style={styles.input}
                    value={busca}
                    onChangeText={setBusca}
                    placeholder="Buscar orientações..."
                    placeholderTextColor="#60786E"
                    accessibilityLabel="Buscar orientações"
                    maxLength={100}
                    returnKeyType="search"
                />

                {busca.length > 0 && (

                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel="Limpar pesquisa"
                        onPress={() => setBusca('')}
                    >
                        <MaterialCommunityIcons
                            name="close-circle-outline"
                            size={22}
                            color="#60786E"
                        />
                    </TouchableOpacity>

                )}

            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filtros}
            >

                {FILTROS.map(filtro => (

                    <TouchableOpacity
                        key={filtro.valor}
                        accessibilityRole="button"
                        accessibilityState={{
                            selected: tipo === filtro.valor
                        }}
                        onPress={() => setTipo(filtro.valor)}
                        style={[
                            styles.filtro,
                            tipo === filtro.valor &&
                                styles.filtroAtivo
                        ]}
                    >

                        <Text style={[
                            styles.filtroTexto,
                            tipo === filtro.valor &&
                                styles.filtroTextoAtivo
                        ]}>
                            {filtro.nome}
                        </Text>

                    </TouchableOpacity>

                ))}

            </ScrollView>

            {carregando ? (

                <ActivityIndicator
                    size="large"
                    color="#205B4E"
                    style={styles.loading}
                />

            ) : erro ? (

                <View style={styles.estado}>

                    <MaterialCommunityIcons
                        name="alert-circle-outline"
                        size={36}
                        color="#60786E"
                    />

                    <Text style={styles.estadoTexto}>
                        {erro}
                    </Text>

                    <TouchableOpacity
                        style={styles.botao}
                        onPress={atualizar}
                    >
                        <Text style={styles.botaoTexto}>
                            Tentar novamente
                        </Text>
                    </TouchableOpacity>

                </View>

            ) : (

                <>

                    {!pesquisando && (

                        <>

                            <Text style={styles.secao}>
                                Categorias
                            </Text>

                            <View style={styles.grid}>

                                {categorias.map(categoria => (

                                    <View
                                        key={categoria.id}
                                        style={styles.gridItem}
                                    >

                                        <CategoryCard
                                            categoria={categoria}
                                            onPress={() =>
                                                abrirCategoria(categoria)
                                            }
                                        />

                                    </View>

                                ))}

                            </View>

                        </>

                    )}

                    <Text style={styles.secao}>

                        {pesquisando
                            ? 'Resultados da pesquisa'
                            : 'Conteúdos em destaque'}

                    </Text>

                    {conteudos.length === 0 ? (

                        <View style={styles.estado}>

                            <MaterialCommunityIcons
                                name="book-open-outline"
                                size={36}
                                color="#60786E"
                            />

                            <Text style={styles.estadoTexto}>

                                {pesquisando
                                    ? 'Nenhum conteúdo encontrado.'
                                    : 'Nenhum conteúdo em destaque disponível.'}

                            </Text>

                        </View>

                    ) : (

                        conteudos.map(conteudo => (

                            <ContentCard
                                key={conteudo.id}
                                conteudo={conteudo}
                                onPress={() =>
                                    abrirConteudo(conteudo)
                                }
                            />

                        ))

                    )}

                </>

            )}

            <Text style={styles.aviso}>
                Os conteúdos possuem finalidade educativa
                e não substituem orientações de profissionais
                de saúde.
            </Text>

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: '#F3F7F5'
    },

    conteudo: {
        padding: 16,
        paddingBottom: 40,
        gap: 16
    },

    banner: {
        backgroundColor: '#E5F1EB',
        borderRadius: 22,
        padding: 22,
        gap: 10
    },

    bannerTitulo: {
        fontSize: 24,
        fontWeight: '700',
        color: '#183B32'
    },

    bannerDescricao: {
        fontSize: 15,
        lineHeight: 22,
        color: '#438775'
    },

    favoritos: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16,
        borderRadius: 16,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#DCE7E1'
    },

    favoritosTexto: {
        flex: 1,
        color: '#205B4E',
        fontWeight: '600',
        fontSize: 14
    },

    buscaContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#DCE7E1',
        paddingHorizontal: 14,
        minHeight: 52,
        gap: 10
    },

    input: {
        flex: 1,
        color: '#183B32',
        fontSize: 15,
        paddingVertical: 12
    },

    filtros: {
        gap: 8,
        paddingVertical: 2
    },

    filtro: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 30,
        backgroundColor: '#E5F1EB'
    },

    filtroAtivo: {
        backgroundColor: '#205B4E'
    },

    filtroTexto: {
        color: '#205B4E',
        fontSize: 13,
        fontWeight: '600'
    },

    filtroTextoAtivo: {
        color: '#FFFFFF'
    },

    secao: {
        fontSize: 20,
        fontWeight: '700',
        color: '#183B32',
        marginTop: 6
    },

    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 12
    },

    gridItem: {
        width: '48.5%'
    },

    loading: {
        marginVertical: 32
    },

    estado: {
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        padding: 24,
        gap: 14
    },

    estadoTexto: {
        textAlign: 'center',
        color: '#60786E',
        fontSize: 15,
        lineHeight: 22
    },

    botao: {
        backgroundColor: '#205B4E',
        borderRadius: 12,
        padding: 14
    },

    botaoTexto: {
        color: '#FFFFFF',
        fontWeight: '600'
    },

    aviso: {
        color: '#60786E',
        fontSize: 12,
        lineHeight: 18,
        textAlign: 'center',
        marginTop: 10
    }
});