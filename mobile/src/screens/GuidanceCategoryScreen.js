import React, {
    useState,
    useCallback
} from 'react';

import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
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
    listarConteudos
} from '../services/guidanceService';

import ContentCard from '../components/guidance/ContentCard';

export default function GuidanceCategoryScreen({
    navigation,
    route
}) {

    const { sessao } = useAuth();

    const token = sessao?.token;

    const {
        categoriaSlug,
        categoriaNome
    } = route.params || {};

    const [conteudos, setConteudos] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [recarregar, setRecarregar] = useState(0);

    useFocusEffect(

        useCallback(() => {

            let ativo = true;

            async function carregar() {

                setCarregando(true);
                setErro('');

                try {

                    if (!token || !categoriaSlug) {
                        throw new Error(
                            'Categoria ou sessão indisponível.'
                        );
                    }

                    const resultado =
                        await listarConteudos(token, {
                            categoria: categoriaSlug,
                            limite: 100
                        });

                    if (ativo) {
                        setConteudos(resultado.conteudos);
                    }

                } catch (error) {

                    if (ativo) {
                        setErro(
                            error.message ||
                            'Erro ao carregar conteúdos.'
                        );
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

        }, [
            token,
            categoriaSlug,
            recarregar
        ])
    );

    function atualizar() {

        setRecarregar(valor => valor + 1);
    }

    function abrirConteudo(conteudo) {

        navigation.navigate(
            'GuidanceDetail',
            { conteudoId: conteudo.id }
        );
    }

    return (

        <View style={styles.container}>

            <FlatList

                data={carregando || erro ? [] : conteudos}

                keyExtractor={item => item.id}

                contentContainerStyle={styles.lista}

                refreshing={carregando}

                onRefresh={atualizar}

                ListHeaderComponent={

                    <View style={styles.banner}>

                        <MaterialCommunityIcons
                            name="book-open-variant"
                            size={32}
                            color="#205B4E"
                        />

                        <Text style={styles.titulo}>
                            {categoriaNome || 'Orientações'}
                        </Text>

                        {!carregando && !erro && (

                            <Text style={styles.descricao}>

                                {conteudos.length === 1
                                    ? '1 conteúdo disponível'
                                    : `${conteudos.length} conteúdos disponíveis`}

                            </Text>

                        )}

                    </View>

                }

                ItemSeparatorComponent={() => (
                    <View style={{ height: 12 }} />
                )}

                renderItem={({ item }) => (

                    <ContentCard
                        conteudo={item}
                        onPress={() => abrirConteudo(item)}
                    />

                )}

                ListEmptyComponent={

                    carregando ? (

                        <ActivityIndicator
                            size="large"
                            color="#205B4E"
                            style={styles.loading}
                        />

                    ) : (

                        <View style={styles.estado}>

                            <MaterialCommunityIcons
                                name={
                                    erro
                                        ? 'alert-circle-outline'
                                        : 'book-open-outline'
                                }
                                size={38}
                                color="#60786E"
                            />

                            <Text style={styles.estadoTexto}>

                                {erro ||
                                    'Ainda não existem conteúdos publicados nesta categoria.'}

                            </Text>

                            {Boolean(erro) && (

                                <TouchableOpacity
                                    style={styles.botao}
                                    onPress={atualizar}
                                >
                                    <Text style={styles.botaoTexto}>
                                        Tentar novamente
                                    </Text>
                                </TouchableOpacity>

                            )}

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
        backgroundColor: '#F3F7F5'
    },

    lista: {
        padding: 16,
        paddingBottom: 40
    },

    banner: {
        backgroundColor: '#E5F1EB',
        borderRadius: 20,
        padding: 22,
        marginBottom: 18,
        gap: 10
    },

    titulo: {
        color: '#183B32',
        fontSize: 24,
        fontWeight: '700'
    },

    descricao: {
        color: '#438775',
        fontSize: 14
    },

    loading: {
        marginVertical: 32
    },

    estado: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        padding: 24,
        alignItems: 'center',
        gap: 14
    },

    estadoTexto: {
        color: '#60786E',
        fontSize: 15,
        lineHeight: 22,
        textAlign: 'center'
    },

    botao: {
        backgroundColor: '#205B4E',
        borderRadius: 12,
        padding: 14
    },

    botaoTexto: {
        color: '#FFFFFF',
        fontWeight: '600'
    }
});