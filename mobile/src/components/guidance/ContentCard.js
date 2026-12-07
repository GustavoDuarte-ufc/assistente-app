import React from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet
} from 'react-native';

import {
    MaterialCommunityIcons
} from '@expo/vector-icons';

const TIPOS = {
    artigo: {
        nome: 'Artigo',
        icone: 'file-document-outline'
    },
    video: {
        nome: 'Vídeo',
        icone: 'play-circle-outline'
    },
    ilustrado: {
        nome: 'Guia ilustrado',
        icone: 'image-outline'
    },
    curso: {
        nome: 'Curso',
        icone: 'school-outline'
    }
};

export default function ContentCard({
    conteudo,
    onPress
}) {

    const tipo = TIPOS[conteudo.tipo] || TIPOS.artigo;

    const percentual = Math.max(
        0,
        Math.min(
            100,
            Number(conteudo.progressoPercentual) || 0
        )
    );

    return (

        <TouchableOpacity
            style={styles.card}
            onPress={onPress}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={conteudo.titulo}
        >

            <View style={styles.cabecalho}>

                <View style={styles.iconeContainer}>
                    <MaterialCommunityIcons
                        name={tipo.icone}
                        size={26}
                        color="#205B4E"
                    />
                </View>

                <View style={styles.informacoes}>

                    <Text style={styles.tipo}>
                        {tipo.nome.toUpperCase()}

                        {conteudo.tempoLeituraMinutos > 0
                            ? ` · ${conteudo.tempoLeituraMinutos} MIN`
                            : ''}
                    </Text>

                    <Text style={styles.titulo}>
                        {conteudo.titulo}
                    </Text>

                </View>

                <MaterialCommunityIcons
                    name={
                        conteudo.favorito
                            ? 'bookmark'
                            : 'bookmark-outline'
                    }
                    size={24}
                    color="#205B4E"
                />

            </View>

            <Text
                style={styles.resumo}
                numberOfLines={3}
            >
                {conteudo.resumo}
            </Text>

            {percentual > 0 && (

                <View style={styles.progressoContainer}>

                    <View style={styles.barra}>

                        <View
                            style={[
                                styles.preenchimento,
                                {
                                    width: `${percentual}%`
                                }
                            ]}
                        />

                    </View>

                    <Text style={styles.progressoTexto}>

                        {percentual === 100
                            ? 'Conteúdo concluído'
                            : `${percentual}% concluído`}

                    </Text>

                </View>
            )}

            <View style={styles.rodape}>

                <Text style={styles.abrir}>
                    Abrir conteúdo
                </Text>

                <MaterialCommunityIcons
                    name="chevron-right"
                    size={22}
                    color="#205B4E"
                />

            </View>

        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({

    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        borderWidth: 1,
        borderColor: '#DCE7E1',
        padding: 16,
        gap: 12
    },

    cabecalho: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },

    iconeContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: '#E5F1EB',
        alignItems: 'center',
        justifyContent: 'center'
    },

    informacoes: {
        flex: 1,
        gap: 5
    },

    tipo: {
        color: '#438775',
        fontSize: 11,
        fontWeight: '700'
    },

    titulo: {
        fontSize: 16,
        fontWeight: '700',
        color: '#183B32'
    },

    resumo: {
        color: '#60786E',
        fontSize: 14,
        lineHeight: 21
    },

    progressoContainer: {
        gap: 6
    },

    barra: {
        height: 6,
        borderRadius: 10,
        backgroundColor: '#E5F1EB',
        overflow: 'hidden'
    },

    preenchimento: {
        height: '100%',
        backgroundColor: '#438775'
    },

    progressoTexto: {
        fontSize: 12,
        color: '#205B4E'
    },

    rodape: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },

    abrir: {
        fontSize: 13,
        fontWeight: '600',
        color: '#205B4E'
    }
});