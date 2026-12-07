import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { listarFavoritos } from '../services/guidanceService';
import ContentCard from '../components/guidance/ContentCard';

export default function GuidanceFavoritesScreen({ navigation }) {
    const { sessao } = useAuth();
    const token = sessao?.token;
    const [conteudos, setConteudos] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [tentativa, setTentativa] = useState(0);
    const atualizar = () => setTentativa(v => v + 1);

    useFocusEffect(useCallback(() => {
        let ativo = true;
        setCarregando(true);
        setErro('');
        setConteudos([]);
        async function carregar() {
            try {
                if (!token) throw new Error('Sessão indisponível.');
                const dados = await listarFavoritos(token);
                if (ativo) setConteudos(dados);
            } catch (e) {
                if (ativo) setErro(e.message || 'Erro ao carregar favoritos.');
            } finally {
                if (ativo) setCarregando(false);
            }
        }
        carregar();
        return () => { ativo = false; };
    }, [token, tentativa]));

    return <View style={styles.container}>
        <FlatList data={conteudos} keyExtractor={item => item.id}
            contentContainerStyle={styles.lista} refreshing={carregando} onRefresh={atualizar}
            ListHeaderComponent={<View style={styles.banner}>
                <MaterialCommunityIcons name="bookmark-multiple-outline" size={34} color="#205B4E" />
                <Text accessibilityRole="header" style={styles.titulo}>Minhas orientações favoritas</Text>
                <Text style={styles.texto}>Guarde conteúdos importantes para consultar novamente.</Text>
            </View>}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            renderItem={({ item }) => <ContentCard conteudo={item} onPress={() => navigation.navigate('GuidanceDetail', { conteudoId: item.id })} />}
            ListEmptyComponent={carregando ? <ActivityIndicator size="large" color="#205B4E" /> : <View style={styles.estado}>
                <MaterialCommunityIcons name={erro ? 'alert-circle-outline' : 'bookmark-outline'} size={38} color="#205B4E" />
                <Text style={styles.texto}>{erro || 'Você ainda não possui orientações favoritas.'}</Text>
                <TouchableOpacity accessibilityRole="button" style={styles.botao} onPress={erro ? atualizar : () => navigation.navigate('Guidance')}><Text style={styles.botaoTexto}>{erro ? 'Tentar novamente' : 'Explorar orientações'}</Text></TouchableOpacity>
            </View>}
        />
    </View>;
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F3F7F5' },
    lista: { padding: 16, paddingBottom: 40 },
    banner: { backgroundColor: '#E5F1EB', borderRadius: 20, padding: 20, gap: 10, marginBottom: 16 },
    titulo: { fontSize: 24, fontWeight: '700', color: '#183B32' },
    texto: { fontSize: 15, lineHeight: 22, color: '#526C61' },
    estado: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 24, alignItems: 'center', gap: 16 },
    botao: { backgroundColor: '#205B4E', borderRadius: 12, padding: 14 },
    botaoTexto: { color: '#FFFFFF', fontWeight: '700' }
});
