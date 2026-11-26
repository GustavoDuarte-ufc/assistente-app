import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useRef
} from 'react';

import { useAuth } from './AuthContext';

import {
    consultarMeuIdoso
} from '../services/idosoService';

import {
    verificarConexao
} from '../services/networkService';

import {
    salvarAmbienteLocal,
    recuperarAmbienteLocal,
    removerAmbienteLocal
} from '../services/careStorageService';

const CareContext = createContext(null);

const estadoInicial = {
    idoso: null,
    papel: null,
    status: 'inativo',
    erro: null,
    atualizadoEm: null,
    origem: null
};

export function CareProvider({ children }) {

    const { sessao, usuario } = useAuth();

    const usuarioId = usuario?.id;
    const token = sessao?.token;

    const [ambiente, setAmbiente] = useState({
        ...estadoInicial,
        usuarioId: null
    });

    const consultaRef = useRef(0);

    const atualizarAmbiente = useCallback(async () => {

        const consultaId = ++consultaRef.current;

        function consultaAtual() {
            return consultaId === consultaRef.current;
        }

        function finalizar(dados) {

            if (!consultaAtual()) {
                return estadoInicial;
            }

            setAmbiente({
                ...dados,
                usuarioId
            });

            return dados;
        }

        if (!usuarioId || !token) {
            return finalizar(estadoInicial);
        }

        finalizar({
            ...estadoInicial,
            status: 'carregando'
        });

        let cache = null;

        try {
            cache = await recuperarAmbienteLocal(usuarioId);
        } catch {
            console.warn('Falha ao recuperar ambiente local.');
        }

        function usarCache(mensagem, statusSemCache = 'offline') {

            if (!cache) {
                return finalizar({
                    ...estadoInicial,
                    status: statusSemCache,
                    erro: mensagem
                });
            }

            return finalizar({
                idoso: cache.idoso,
                papel: cache.papel,
                status: 'vinculado',
                erro: mensagem,
                atualizadoEm: cache.atualizadoEm,
                origem: 'local'
            });
        }

        try {

            const conectado = await verificarConexao();

            if (!conectado) {
                return usarCache(
                    'Sem conexão com a internet.'
                );
            }

            const resposta = await consultarMeuIdoso(token);

            if (
                !resposta?.idoso?._id ||
                !['administrador', 'cuidador'].includes(
                    resposta.papel
                )
            ) {
                return finalizar({
                    ...estadoInicial,
                    status: 'erro',
                    erro: 'Dados do ambiente inválidos.'
                });
            }

            if (!consultaAtual()) {
                return estadoInicial;
            }

            let erroCache = null;

            try {

                await salvarAmbienteLocal(
                    usuarioId,
                    resposta
                );

            } catch {

                erroCache =
                    'Não foi possível salvar o ambiente offline.';
            }

            return finalizar({
                idoso: resposta.idoso,
                papel: resposta.papel,
                status: 'vinculado',
                erro: erroCache,
                atualizadoEm: Date.now(),
                origem: 'servidor'
            });

        } catch (erro) {

            if (!consultaAtual()) {
                return estadoInicial;
            }

            if (erro.status === 404 || erro.status === 403) {

                try {
                    await removerAmbienteLocal(usuarioId);
                } catch {
                    return finalizar({
                        ...estadoInicial,
                        status: 'erro',
                        erro: 'Não foi possível limpar o ambiente local.'
                    });
                }

                return finalizar({
                    ...estadoInicial,
                    status: erro.status === 404
                        ? 'sem_vinculo'
                        : 'erro',
                    erro: erro.status === 403
                        ? 'Acesso não autorizado.'
                        : null,
                    origem: 'servidor'
                });
            }

            if (erro.status === 401) {

                return finalizar({
                    ...estadoInicial,
                    status: 'sessao_expirada',
                    erro: 'Sua sessão precisa ser renovada.'
                });
            }

            if (!erro.status || erro.status >= 500) {

                return usarCache(
                    'Não foi possível consultar o servidor.',
                    'erro'
                );
            }

            return finalizar({
                ...estadoInicial,
                status: 'erro',
                erro: erro.message
            });
        }

    }, [usuarioId, token]);

    useEffect(() => {

        atualizarAmbiente();

        return () => {
            consultaRef.current++;
        };

    }, [atualizarAmbiente]);

    const ambienteAtual =
        ambiente.usuarioId === usuarioId
            ? ambiente
            : {
                ...estadoInicial,
                status: usuarioId
                    ? 'carregando'
                    : 'inativo'
            };

    const possuiVinculo =
        ambienteAtual.status === 'vinculado';

    const administrador =
        possuiVinculo &&
        ambienteAtual.papel === 'administrador';

    const cuidador =
        possuiVinculo &&
        ambienteAtual.papel === 'cuidador';

    const modoOffline =
        possuiVinculo &&
        ambienteAtual.origem === 'local';

    return (
        <CareContext.Provider
            value={{
                idoso: ambienteAtual.idoso,
                idosoId: ambienteAtual.idoso?._id ?? null,

                papel: ambienteAtual.papel,
                status: ambienteAtual.status,
                erro: ambienteAtual.erro,

                origem: ambienteAtual.origem,
                atualizadoEm: ambienteAtual.atualizadoEm,

                carregando:
                    ambienteAtual.status === 'carregando',

                possuiVinculo,
                administrador,
                cuidador,
                modoOffline,

                atualizarAmbiente
            }}
        >
            {children}
        </CareContext.Provider>
    );
}

export function useCare() {

    const contexto = useContext(CareContext);

    if (!contexto) {
        throw new Error(
            'useCare deve ser utilizado dentro do CareProvider.'
        );
    }

    return contexto;
}