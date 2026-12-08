import React from 'react';

import { Alert } from 'react-native';

import {
    render,
    fireEvent,
    screen,
    waitFor,
    act
} from '@testing-library/react-native';

import CareTeamScreen from '../../src/screens/CareTeamScreen';

import { useAuth } from '../../src/contexts/AuthContext';

import { useCare } from '../../src/contexts/CareContext';

import {
    listarCuidadores,
    removerCuidador
} from '../../src/services/cuidadorService';

import {
    verificarConexao
} from '../../src/services/networkService';


// MOCK DOS CONTEXTOS

jest.mock('../../src/contexts/AuthContext', () => ({
    useAuth: jest.fn()
}));

jest.mock('../../src/contexts/CareContext', () => ({
    useCare: jest.fn()
}));


// MOCK DOS SERVIÇOS

jest.mock('../../src/services/cuidadorService', () => ({
    listarCuidadores: jest.fn(),
    removerCuidador: jest.fn()
}));

jest.mock('../../src/services/networkService', () => ({
    verificarConexao: jest.fn()
}));


// MOCK DA NAVEGAÇÃO

let mockTelaFocada = true;

jest.mock('@react-navigation/native', () => {

    const React = require('react');

    return {

        useFocusEffect: (callback) => {

            React.useEffect(() => {

                if (!mockTelaFocada) {
                    return;
                }

                return callback();

            }, [callback, mockTelaFocada]);

        },

        usePreventRemove: jest.fn()

    };

});


// MOCK DOS ÍCONES

jest.mock('@expo/vector-icons', () => ({
    MaterialCommunityIcons: () => null
}));


// MOCK DA SAFE AREA

jest.mock('react-native-safe-area-context', () => {

    const { View } = require('react-native');

    return {
        SafeAreaView: View
    };

});


// DADOS DE TESTE

const TOKEN = 'token-de-teste';

const IDOSO_ID = '674000000000000000000001';

const ADMIN_ID = '674000000000000000000002';

const CUIDADOR_ID = '674000000000000000000003';

const SEGUNDO_CUIDADOR_ID = '674000000000000000000004';


const idoso = {
    _id: IDOSO_ID,
    nome: 'Maria da Silva'
};


const administrador = {
    id: ADMIN_ID,
    nome: 'Ana Souza',
    papel: 'administrador',
    souEu: true
};


const cuidador = {
    id: CUIDADOR_ID,
    nome: 'Pedro Lima',
    papel: 'cuidador',
    souEu: false
};


const segundoCuidador = {
    id: SEGUNDO_CUIDADOR_ID,
    nome: 'Carla Santos',
    papel: 'cuidador',
    souEu: false
};


const equipeCompleta = {
    idosoId: IDOSO_ID,
    total: 3,
    resumo: {
        administradores: 1,
        cuidadores: 2
    },
    cuidadores: [
        administrador,
        cuidador,
        segundoCuidador
    ]
};


const equipeAtualizada = {
    idosoId: IDOSO_ID,
    total: 2,
    resumo: {
        administradores: 1,
        cuidadores: 1
    },
    cuidadores: [
        administrador,
        segundoCuidador
    ]
};


// FUNÇÕES SIMULADAS

const atualizarAmbiente = jest.fn();

const navigation = {
    goBack: jest.fn()
};


function criarErroHTTP(status, mensagem) {

    return Object.assign(
        new Error(mensagem),
        { status }
    );

}


function criarPromiseControlada() {

    let resolver;
    let rejeitar;

    const promise = new Promise((resolve, reject) => {

        resolver = resolve;
        rejeitar = reject;

    });

    return {
        promise,
        resolver,
        rejeitar
    };

}


async function renderizarTela() {

    return await render(
        <CareTeamScreen navigation={navigation} />
    );

}


async function aguardarEquipe() {

    await screen.findByText('Pedro Lima');

}


async function abrirConfirmacao() {

    await fireEvent.press(
        screen.getByTestId(
            `remover-cuidador-${CUIDADOR_ID}`
        )
    );

    const chamada = Alert.alert.mock.calls.find(
        ([titulo]) => titulo === 'Remover cuidador?'
    );

    expect(chamada).toBeDefined();

    return chamada[2];

}


async function confirmarRemocao() {

    const botoes = await abrirConfirmacao();

    const botaoRemover = botoes.find(
        botao => botao.text === 'Remover'
    );

    expect(botaoRemover).toBeDefined();

    await act(async () => {

        await botaoRemover.onPress();

    });

}


// CONFIGURAÇÃO DOS TESTES

beforeEach(() => {

    jest.resetAllMocks();

    mockTelaFocada = true;

    jest.spyOn(Alert, 'alert')
        .mockImplementation(() => {});

    useAuth.mockReturnValue({
        sessao: { token: TOKEN, usuario: { id: ADMIN_ID, nome: 'Ana Souza' } },
        usuario: { id: ADMIN_ID, nome: 'Ana Souza' }
    });

    useCare.mockReturnValue({
        idoso,
        idosoId: IDOSO_ID,
        administrador: true,
        atualizarAmbiente
    });

    verificarConexao.mockResolvedValue(true);

    listarCuidadores.mockResolvedValue(equipeCompleta);

    removerCuidador.mockResolvedValue({
        mensagem: 'Cuidador removido.',
        cuidador: {
            id: CUIDADOR_ID,
            nome: 'Pedro Lima'
        }
    });

    atualizarAmbiente.mockResolvedValue(undefined);

});


afterEach(() => {

    jest.restoreAllMocks();

});

describe('CareTeamScreen - Consulta da equipe', () => {

    test('deve apresentar carregamento inicial', async () => {

        const consulta = criarPromiseControlada();

        listarCuidadores.mockReturnValueOnce(
            consulta.promise
        );

        await renderizarTela();

        expect(
            screen.getByText(
                'Carregando equipe de cuidado...'
            )
        ).toBeTruthy();

        await act(async () => {

            consulta.resolver(equipeCompleta);

        });

        expect(
            await screen.findByText('Pedro Lima')
        ).toBeTruthy();

    });


    test('deve apresentar todos os membros da equipe', async () => {

        await renderizarTela();

        await aguardarEquipe();

        expect(
            screen.getByText('Minha equipe')
        ).toBeTruthy();

        expect(
            screen.getByText('Ana Souza')
        ).toBeTruthy();

        expect(
            screen.getByText('Pedro Lima')
        ).toBeTruthy();

        expect(
            screen.getByText('Carla Santos')
        ).toBeTruthy();

        expect(listarCuidadores)
            .toHaveBeenCalledWith(TOKEN);

    });


    test('deve apresentar o resumo da equipe', async () => {

        await renderizarTela();

        await aguardarEquipe();

        expect(
            screen.getByText('Membros')
        ).toBeTruthy();

        expect(
            screen.getByText('Admin.')
        ).toBeTruthy();

        expect(
            screen.getByText('Cuidadores')
        ).toBeTruthy();

        expect(
            screen.getByText('3 pessoas')
        ).toBeTruthy();

        expect(
            screen.getByText('3')
        ).toBeTruthy();

        expect(
            screen.getByText('2')
        ).toBeTruthy();

        expect(
            screen.getByText('1')
        ).toBeTruthy();

    });


    test('deve apresentar equipe formada apenas pelo administrador', async () => {

        listarCuidadores.mockResolvedValueOnce({
            idosoId: IDOSO_ID,
            total: 1,
            resumo: {
                administradores: 1,
                cuidadores: 0
            },
            cuidadores: [
                administrador
            ]
        });

        await renderizarTela();

        expect(
            await screen.findByText('Ana Souza')
        ).toBeTruthy();

        expect(
            screen.getByText('1 pessoa')
        ).toBeTruthy();

        expect(
            screen.getByText('0')
        ).toBeTruthy();

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

    });


    test('deve atualizar a equipe manualmente', async () => {

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeAtualizada);

        await renderizarTela();

        await aguardarEquipe();

        await fireEvent.press(
            screen.getByLabelText('Atualizar equipe')
        );

        await waitFor(() => {

            expect(
                screen.queryByText('Pedro Lima')
            ).toBeNull();

        });

        expect(
            screen.getByText('2 pessoas')
        ).toBeTruthy();

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

    });

});

describe('CareTeamScreen - Permissões e navegação', () => {

    test('deve permitir que o administrador visualize os botões de remoção', async () => {

        await renderizarTela();

        await aguardarEquipe();

        expect(
            screen.getByTestId(
                `remover-cuidador-${CUIDADOR_ID}`
            )
        ).toBeTruthy();

        expect(
            screen.getByTestId(
                `remover-cuidador-${SEGUNDO_CUIDADOR_ID}`
            )
        ).toBeTruthy();

    });


    test('não deve apresentar botão para remover o administrador', async () => {

        await renderizarTela();

        await aguardarEquipe();

        expect(
            screen.queryByTestId(
                `remover-cuidador-${ADMIN_ID}`
            )
        ).toBeNull();

    });


    test('não deve permitir que um cuidador remova membros', async () => {

        useAuth.mockReturnValue({
            sessao: { token: TOKEN, usuario: { id: CUIDADOR_ID, nome: 'Pedro Lima' } },
        usuario: { id: CUIDADOR_ID, nome: 'Pedro Lima' }
        });

        useCare.mockReturnValue({
            idoso,
            idosoId: IDOSO_ID,
            administrador: false,
            atualizarAmbiente
        });

        listarCuidadores.mockResolvedValueOnce({
            ...equipeCompleta,
            cuidadores: [
                {
                    ...administrador,
                    souEu: false
                },
                {
                    ...cuidador,
                    souEu: true
                },
                segundoCuidador
            ]
        });

        await renderizarTela();

        await aguardarEquipe();

        expect(
            screen.queryAllByTestId(
                /^remover-cuidador-/
            )
        ).toHaveLength(0);

        expect(
            screen.getAllByText('Você')
        ).toHaveLength(1);

        expect(removerCuidador)
            .not.toHaveBeenCalled();

    });


    test('deve permitir retornar para a Home', async () => {

        await renderizarTela();

        await aguardarEquipe();

        await fireEvent.press(
            screen.getByLabelText('Voltar')
        );

        expect(navigation.goBack)
            .toHaveBeenCalledTimes(1);

    });

});

describe('CareTeamScreen - Remoção de cuidadores', () => {

    test('deve solicitar confirmação antes de remover', async () => {

        await renderizarTela();

        await aguardarEquipe();

        await abrirConfirmacao();

        expect(Alert.alert).toHaveBeenCalledWith(
            'Remover cuidador?',
            expect.stringContaining('Pedro Lima'),
            expect.any(Array),
            expect.any(Object)
        );

        expect(removerCuidador)
            .not.toHaveBeenCalled();

    });


    test('não deve remover o cuidador ao cancelar', async () => {

        await renderizarTela();

        await aguardarEquipe();

        const botoes = await abrirConfirmacao();

        const cancelar = botoes.find(
            botao => botao.text === 'Cancelar'
        );

        expect(cancelar).toBeDefined();

        await act(async () => {

            await cancelar.onPress?.();

        });

        expect(removerCuidador)
            .not.toHaveBeenCalled();

        expect(
            screen.getByText('Pedro Lima')
        ).toBeTruthy();

        expect(
            screen.getByText('3 pessoas')
        ).toBeTruthy();

    });


    test('deve remover cuidador após confirmação', async () => {

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeAtualizada);

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

        expect(removerCuidador)
            .toHaveBeenCalledWith(
                TOKEN,
                CUIDADOR_ID
            );

        expect(Alert.alert)
            .toHaveBeenCalledWith(
                'Cuidador removido',
                expect.any(String)
            );

    });


    test('deve atualizar lista e resumo após remoção', async () => {

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeAtualizada);

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

        expect(
            screen.getByText('Ana Souza')
        ).toBeTruthy();

        expect(
            screen.getByText('Carla Santos')
        ).toBeTruthy();

        expect(
            screen.getByText('2 pessoas')
        ).toBeTruthy();

    });

});

describe('CareTeamScreen - Tratamento de erros', () => {

    test('deve informar ausência de conexão', async () => {

        verificarConexao.mockResolvedValueOnce(false);

        await renderizarTela();

        expect(
            await screen.findByText(
                'Você precisa de conexão para consultar a equipe.'
            )
        ).toBeTruthy();

        expect(listarCuidadores)
            .not.toHaveBeenCalled();

    });


    test('deve recuperar a equipe após falha do servidor', async () => {

        listarCuidadores
            .mockRejectedValueOnce(
                new Error(
                    'Não foi possível conectar ao servidor.'
                )
            )
            .mockResolvedValueOnce(equipeCompleta);

        await renderizarTela();

        expect(
            await screen.findByText(
                'Não foi possível carregar a equipe'
            )
        ).toBeTruthy();

        await fireEvent.press(
            screen.getByText('Tentar novamente')
        );

        expect(
            await screen.findByText('Pedro Lima')
        ).toBeTruthy();

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

    });


    test('não deve apresentar dados de outro ambiente de cuidado', async () => {

        listarCuidadores.mockResolvedValueOnce({
            ...equipeCompleta,
            idosoId: '674000000000000000000099'
        });

        await renderizarTela();

        expect(
            await screen.findByText(
                'Não foi possível confirmar os dados da equipe.'
            )
        ).toBeTruthy();

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

        expect(
            screen.queryByText('Ana Souza')
        ).toBeNull();

    });


    test.each([401, 403])(
        'deve revalidar ambiente após erro HTTP %i',
        async (status) => {

            listarCuidadores.mockRejectedValueOnce(
                criarErroHTTP(
                    status,
                    'Acesso não autorizado.'
                )
            );

            await renderizarTela();

            await waitFor(() => {

                expect(atualizarAmbiente)
                    .toHaveBeenCalledTimes(1);

            });

            expect(
                screen.queryByText('Pedro Lima')
            ).toBeNull();

        }
    );


    test('não deve remover cuidador sem conexão', async () => {

        verificarConexao
            .mockResolvedValueOnce(true)
            .mockResolvedValueOnce(false);

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        expect(removerCuidador)
            .not.toHaveBeenCalled();

        expect(Alert.alert)
            .toHaveBeenCalledWith(
                'Sem conexão',
                expect.any(String)
            );

        expect(
            screen.getByText('Pedro Lima')
        ).toBeTruthy();

    });


    test('deve consultar equipe quando o resultado da remoção não for confirmado', async () => {

        removerCuidador.mockRejectedValueOnce(
            new Error('Tempo de conexão excedido.')
        );

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        expect(Alert.alert)
            .toHaveBeenCalledWith(
                'Resultado não confirmado',
                expect.any(String)
            );

        expect(Alert.alert)
            .not.toHaveBeenCalledWith(
                'Cuidador removido',
                expect.any(String)
            );

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

    });

});

describe('CareTeamScreen - Controle de concorrência', () => {

    test('deve bloquear outra remoção durante uma operação', async () => {

        const operacao = criarPromiseControlada();

        removerCuidador.mockReturnValueOnce(
            operacao.promise
        );

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeAtualizada);

        await renderizarTela();

        await aguardarEquipe();

        const botoes = await abrirConfirmacao();

        const botaoRemover = botoes.find(
            botao => botao.text === 'Remover'
        );

        let remocaoPendente;

        await act(async () => {

            remocaoPendente = botaoRemover.onPress();

        });

        await waitFor(() => {

            expect(removerCuidador)
                .toHaveBeenCalledTimes(1);

        });

        await fireEvent.press(
            screen.getByTestId(
                `remover-cuidador-${SEGUNDO_CUIDADOR_ID}`
            )
        );

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

        const confirmacoes = Alert.alert.mock.calls.filter(
            ([titulo]) => titulo === 'Remover cuidador?'
        );

        expect(confirmacoes).toHaveLength(1);

        await act(async () => {

            operacao.resolver({
                mensagem: 'Cuidador removido.'
            });

            await remocaoPendente;

        });

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

    });


    test('deve bloquear atualização manual durante remoção', async () => {

        const operacao = criarPromiseControlada();

        removerCuidador.mockReturnValueOnce(
            operacao.promise
        );

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeAtualizada);

        await renderizarTela();

        await aguardarEquipe();

        const botoes = await abrirConfirmacao();

        const botaoRemover = botoes.find(
            botao => botao.text === 'Remover'
        );

        let remocaoPendente;

        await act(async () => {

            remocaoPendente = botaoRemover.onPress();

        });

        await waitFor(() => {

            expect(removerCuidador)
                .toHaveBeenCalledTimes(1);

        });

        await fireEvent.press(
            screen.getByLabelText('Atualizar equipe')
        );

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(1);

        await act(async () => {

            operacao.resolver({
                mensagem: 'Cuidador removido.'
            });

            await remocaoPendente;

        });

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

    });

});

describe('CareTeamScreen - Confiabilidade da remoção', () => {

    test('deve informar quando a remoção for concluída mas a atualização falhar', async () => {

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockRejectedValueOnce(
                new Error('Falha ao consultar equipe.')
            );

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

        expect(Alert.alert)
            .toHaveBeenCalledWith(
                'Cuidador removido',
                expect.stringContaining(
                    'não foi possível atualizar a equipe'
                )
            );

        expect(
            screen.getByText(
                'Não foi possível carregar a equipe'
            )
        ).toBeTruthy();

    });


    test('deve recuperar a lista após falha na atualização posterior à remoção', async () => {

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockRejectedValueOnce(
                new Error('Falha temporária.')
            )
            .mockResolvedValueOnce(equipeAtualizada);

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        await fireEvent.press(
            screen.getByText('Tentar novamente')
        );

        expect(
            await screen.findByText('2 pessoas')
        ).toBeTruthy();

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(3);

    });


    test('deve informar sucesso completo quando remoção e atualização forem concluídas', async () => {

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeAtualizada);

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        expect(Alert.alert)
            .toHaveBeenCalledWith(
                'Cuidador removido',
                'O vínculo do cuidador foi removido com sucesso.'
            );

        expect(
            screen.getByText('2 pessoas')
        ).toBeTruthy();

    });

});

describe('CareTeamScreen - Erros HTTP na remoção', () => {

    test.each([401, 403])(
        'deve revalidar autorização após erro HTTP %i na remoção',
        async (status) => {

            removerCuidador.mockRejectedValueOnce(
                criarErroHTTP(
                    status,
                    'Acesso não autorizado.'
                )
            );

            await renderizarTela();

            await aguardarEquipe();

            await confirmarRemocao();

            expect(Alert.alert)
                .toHaveBeenCalledWith(
                    'Acesso não autorizado',
                    expect.any(String)
                );

            expect(atualizarAmbiente)
                .toHaveBeenCalledTimes(1);

            expect(removerCuidador)
                .toHaveBeenCalledTimes(1);

            expect(Alert.alert)
                .not.toHaveBeenCalledWith(
                    'Cuidador removido',
                    expect.any(String)
                );

        }
    );


    test('deve atualizar a equipe após erro HTTP 404', async () => {

        removerCuidador.mockRejectedValueOnce(
            criarErroHTTP(
                404,
                'Cuidador não encontrado.'
            )
        );

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeAtualizada);

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        expect(Alert.alert)
            .toHaveBeenCalledWith(
                'Cuidador não encontrado',
                expect.any(String)
            );

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

    });


    test('deve informar conflito após erro HTTP 409', async () => {

        removerCuidador.mockRejectedValueOnce(
            criarErroHTTP(
                409,
                'Conflito durante a remoção.'
            )
        );

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        expect(Alert.alert)
            .toHaveBeenCalledWith(
                'Conflito',
                'Conflito durante a remoção.'
            );

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

    });


    test.each([500, 502, 503])(
        'deve tratar resultado não confirmado após erro HTTP %i',
        async (status) => {

            removerCuidador.mockRejectedValueOnce(
                criarErroHTTP(
                    status,
                    'Falha no servidor.'
                )
            );

            await renderizarTela();

            await aguardarEquipe();

            await confirmarRemocao();

            expect(Alert.alert)
                .toHaveBeenCalledWith(
                    'Resultado não confirmado',
                    expect.any(String)
                );

            expect(removerCuidador)
                .toHaveBeenCalledTimes(1);

            expect(listarCuidadores)
                .toHaveBeenCalledTimes(2);

            expect(Alert.alert)
                .not.toHaveBeenCalledWith(
                    'Cuidador removido',
                    expect.any(String)
                );

        }
    );


    test('deve informar erro inesperado sem confirmar a remoção', async () => {

        removerCuidador.mockRejectedValueOnce(
            criarErroHTTP(
                400,
                'Solicitação inválida.'
            )
        );

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        expect(Alert.alert)
            .toHaveBeenCalledWith(
                'Não foi possível remover',
                'Solicitação inválida.'
            );

        expect(
            screen.getByText('Pedro Lima')
        ).toBeTruthy();

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(1);

    });

});

describe('CareTeamScreen - Ciclo de vida das consultas', () => {
    test('ignora erro de autorização após desmontagem', async () => {
        const consulta = criarPromiseControlada();
        listarCuidadores.mockReturnValueOnce(consulta.promise);
        const tela = await renderizarTela();
        await waitFor(() => expect(listarCuidadores).toHaveBeenCalledTimes(1));
        await tela.unmount();
        await act(async () => { consulta.rejeitar(criarErroHTTP(401, 'Expirada')); });
        expect(atualizarAmbiente).not.toHaveBeenCalled();
        expect(Alert.alert).not.toHaveBeenCalled();
    });
    test('não consulta API após desmontagem durante verificação de rede', async () => {
        const rede = criarPromiseControlada();
        verificarConexao.mockReturnValueOnce(rede.promise);
        const tela = await renderizarTela();
        await waitFor(() => expect(verificarConexao).toHaveBeenCalledTimes(1));
        await tela.unmount();
        await act(async () => { rede.resolver(true); });
        expect(listarCuidadores).not.toHaveBeenCalled();
    });
    test('bloqueia atualização duplicada enquanto GET está pendente', async () => {
        const consulta = criarPromiseControlada();
        listarCuidadores.mockResolvedValueOnce(equipeCompleta).mockReturnValueOnce(consulta.promise);
        await renderizarTela();
        await aguardarEquipe();
        await fireEvent.press(screen.getByLabelText('Atualizar equipe'));
        await waitFor(() => expect(listarCuidadores).toHaveBeenCalledTimes(2));
        await fireEvent.press(screen.getByLabelText('Atualizar equipe'));
        expect(listarCuidadores).toHaveBeenCalledTimes(2);
        await act(async () => { consulta.resolver(equipeAtualizada); });
        expect(await screen.findByText('2 pessoas')).toBeTruthy();
    });
});

describe('CareTeamScreen - Proteção de confirmações', () => {
    test.each(['cancelar', 'atualizar', 'desmontar', 'dispensar'])('invalida confirmação antiga ao %s', async (acao) => {
        const tela = await renderizarTela();
        await aguardarEquipe();
        const botoes = await abrirConfirmacao();
        const remover = botoes.find(b => b.text === 'Remover');
        const chamada = Alert.alert.mock.calls.find(([titulo]) => titulo === 'Remover cuidador?');
        if (acao === 'cancelar') await act(async () => { botoes.find(b => b.text === 'Cancelar').onPress(); });
        if (acao === 'dispensar') await act(async () => { chamada[3].onDismiss(); });
        if (acao === 'desmontar') await tela.unmount();
        if (acao === 'atualizar') {
            await fireEvent.press(screen.getByLabelText('Atualizar equipe'));
            await waitFor(() => expect(listarCuidadores).toHaveBeenCalledTimes(2));
            await aguardarEquipe();
        }
        await act(async () => { await remover.onPress(); });
        expect(removerCuidador).not.toHaveBeenCalled();
    });
    test('não reutiliza confirmação após remoção concluída', async () => {
        listarCuidadores.mockResolvedValueOnce(equipeCompleta).mockResolvedValueOnce(equipeAtualizada);
        await renderizarTela();
        await aguardarEquipe();
        const remover = (await abrirConfirmacao()).find(b => b.text === 'Remover');
        await act(async () => { await remover.onPress(); });
        await act(async () => { await remover.onPress(); });
        expect(removerCuidador).toHaveBeenCalledTimes(1);
    });
    test('não envia DELETE após desmontagem durante verificação de rede', async () => {
        const tela = await renderizarTela();
        await aguardarEquipe();
        const rede = criarPromiseControlada();
        verificarConexao.mockReturnValueOnce(rede.promise);
        const remover = (await abrirConfirmacao()).find(b => b.text === 'Remover');
        let pendente;
        await act(async () => { pendente = remover.onPress(); });
        await waitFor(() => expect(verificarConexao).toHaveBeenCalledTimes(2));
        await tela.unmount();
        await act(async () => { rede.resolver(true); await pendente; });
        expect(removerCuidador).not.toHaveBeenCalled();
    });
    test.each([200, 401, 403])('ignora resposta tardia do DELETE: %i', async (status) => {
        const tela = await renderizarTela();
        await aguardarEquipe();
        const operacao = criarPromiseControlada();
        removerCuidador.mockReturnValueOnce(operacao.promise);
        const remover = (await abrirConfirmacao()).find(b => b.text === 'Remover');
        let pendente;
        await act(async () => { pendente = remover.onPress(); });
        await waitFor(() => expect(removerCuidador).toHaveBeenCalledTimes(1));
        await tela.unmount();
        Alert.alert.mockClear();
        await act(async () => {
            if (status === 200) operacao.resolver({ mensagem: 'Cuidador removido.', cuidador: { id: CUIDADOR_ID, nome: 'Pedro Lima' } });
            else operacao.rejeitar(criarErroHTTP(status, 'Acesso não autorizado.'));
            await pendente;
        });
        expect(listarCuidadores).toHaveBeenCalledTimes(1);
        expect(atualizarAmbiente).not.toHaveBeenCalled();
        expect(Alert.alert).not.toHaveBeenCalled();
    });
});

describe('CareTeamScreen - Integração com o validador', () => {

    const MENSAGEM_VALIDACAO =
        'Não foi possível confirmar os dados da equipe.';

    function criarCopiaEquipe() {

        return JSON.parse(
            JSON.stringify(equipeCompleta)
        );

    }

    function verificarEquipeOculta() {

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

        expect(
            screen.queryByText('Ana Souza')
        ).toBeNull();

        expect(
            screen.queryByText('Carla Santos')
        ).toBeNull();

        expect(
            screen.queryAllByTestId(
                /^remover-cuidador-/
            )
        ).toHaveLength(0);

    }


    // 1. RESPOSTAS INVÁLIDAS

    test.each([
        [
            'total incorreto',
            equipe => {
                equipe.total = 10;
            }
        ],
        [
            'resumo inconsistente',
            equipe => {
                equipe.resumo.cuidadores = 10;
            }
        ],
        [
            'identificador inválido',
            equipe => {
                equipe.cuidadores[1].id = 'id-invalido';
            }
        ],
        [
            'nome inválido',
            equipe => {
                equipe.cuidadores[1].nome = '';
            }
        ],
        [
            'papel desconhecido',
            equipe => {
                equipe.cuidadores[1].papel = 'visitante';
            }
        ],
        [
            'identificadores duplicados',
            equipe => {
                equipe.cuidadores[2].id =
                    equipe.cuidadores[1].id;
            }
        ],
        [
            'identidade incorreta',
            equipe => {
                equipe.cuidadores[0].souEu = false;
                equipe.cuidadores[1].souEu = true;
            }
        ]

    ])(
        'deve rejeitar equipe com %s',
        async (cenario, modificarEquipe) => {

            const equipeInvalida = criarCopiaEquipe();

            modificarEquipe(equipeInvalida);

            listarCuidadores.mockResolvedValueOnce(
                equipeInvalida
            );

            await renderizarTela();

            expect(
                await screen.findByText(
                    MENSAGEM_VALIDACAO
                )
            ).toBeTruthy();

            verificarEquipeOculta();

            expect(removerCuidador)
                .not.toHaveBeenCalled();

        }
    );


    // 2. RECUPERAÇÃO APÓS RESPOSTA INVÁLIDA

    test('deve recuperar equipe válida após nova tentativa', async () => {

        const equipeInvalida = criarCopiaEquipe();

        equipeInvalida.total = 100;

        listarCuidadores
            .mockResolvedValueOnce(equipeInvalida)
            .mockResolvedValueOnce(equipeCompleta);

        await renderizarTela();

        expect(
            await screen.findByText(
                MENSAGEM_VALIDACAO
            )
        ).toBeTruthy();

        verificarEquipeOculta();

        await fireEvent.press(
            screen.getByText('Tentar novamente')
        );

        expect(
            await screen.findByText('Pedro Lima')
        ).toBeTruthy();

        expect(
            screen.getByText('Ana Souza')
        ).toBeTruthy();

        expect(
            screen.getByText('3 pessoas')
        ).toBeTruthy();

        expect(
            screen.queryByText(
                MENSAGEM_VALIDACAO
            )
        ).toBeNull();

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

        expect(removerCuidador)
            .not.toHaveBeenCalled();

    });


    // 3. RESPOSTA INVÁLIDA DURANTE ATUALIZAÇÃO

    test('deve ocultar equipe anterior quando atualização retornar dados inválidos', async () => {

        const equipeInvalida = criarCopiaEquipe();

        equipeInvalida.total = 100;

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeInvalida);

        await renderizarTela();

        await aguardarEquipe();

        expect(
            screen.getByText('3 pessoas')
        ).toBeTruthy();

        await fireEvent.press(
            screen.getByLabelText('Atualizar equipe')
        );

        expect(
            await screen.findByText(
                MENSAGEM_VALIDACAO
            )
        ).toBeTruthy();

        verificarEquipeOculta();

        expect(
            screen.queryByText('3 pessoas')
        ).toBeNull();

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

        expect(removerCuidador)
            .not.toHaveBeenCalled();

    });

});

describe('CareTeamScreen - Validação da resposta DELETE', () => {

    // FUNÇÕES AUXILIARES

    function criarRespostaRemocao() {

        return {
            mensagem: 'Cuidador removido.',
            cuidador: {
                id: CUIDADOR_ID,
                nome: 'Pedro Lima'
            }
        };

    }

    function verificarResultadoIncerto() {

        expect(Alert.alert).toHaveBeenCalledWith(
            'Resultado não confirmado',
            'Não foi possível confirmar a remoção. Atualize a equipe antes de tentar novamente.'
        );

        const alertasSucesso =
            Alert.alert.mock.calls.filter(
                ([titulo]) => titulo === 'Cuidador removido'
            );

        expect(alertasSucesso).toHaveLength(0);

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

        expect(removerCuidador)
            .toHaveBeenCalledWith(
                TOKEN,
                CUIDADOR_ID
            );

    }


    // 1. RESPOSTAS INVÁLIDAS

    test.each([
        [
            'resposta nula',
            () => null
        ],
        [
            'resposta indefinida',
            () => undefined
        ],
        [
            'mensagem ausente',
            resposta => {
                delete resposta.mensagem;
                return resposta;
            }
        ],
        [
            'mensagem vazia',
            resposta => {
                resposta.mensagem = '';
                return resposta;
            }
        ],
        [
            'objeto cuidador ausente',
            resposta => {
                delete resposta.cuidador;
                return resposta;
            }
        ],
        [
            'identificador inválido',
            resposta => {
                resposta.cuidador.id = 'id-invalido';
                return resposta;
            }
        ],
        [
            'identificador de outro cuidador',
            resposta => {
                resposta.cuidador.id =
                    SEGUNDO_CUIDADOR_ID;

                return resposta;
            }
        ],
        [
            'nome inválido',
            resposta => {
                resposta.cuidador.nome = '   ';
                return resposta;
            }
        ]

    ])(
        'deve tratar remoção com %s',
        async (cenario, modificarResposta) => {

            const respostaInvalida =
                modificarResposta(
                    criarRespostaRemocao()
                );

            removerCuidador.mockResolvedValueOnce(
                respostaInvalida
            );

            listarCuidadores
                .mockResolvedValueOnce(equipeCompleta)
                .mockResolvedValueOnce(equipeCompleta);

            await renderizarTela();

            await aguardarEquipe();

            await confirmarRemocao();

            verificarResultadoIncerto();

            expect(listarCuidadores)
                .toHaveBeenCalledTimes(2);

            expect(
                await screen.findByText('Pedro Lima')
            ).toBeTruthy();

            expect(
                screen.getByText('3 pessoas')
            ).toBeTruthy();

        }
    );


    // 2. RESPOSTA INVÁLIDA COM REMOÇÃO EFETIVA

    test('deve atualizar a equipe quando a resposta DELETE for inválida, mas o cuidador tiver sido removido', async () => {

        removerCuidador.mockResolvedValueOnce(null);

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeAtualizada);

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        verificarResultadoIncerto();

        await waitFor(() => {

            expect(
                screen.queryByText('Pedro Lima')
            ).toBeNull();

        });

        expect(
            screen.getByText('Ana Souza')
        ).toBeTruthy();

        expect(
            screen.getByText('Carla Santos')
        ).toBeTruthy();

        expect(
            screen.getByText('2 pessoas')
        ).toBeTruthy();

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

    });


    // 3. RESPOSTA INVÁLIDA E FALHA NA CONSULTA

    test('deve permitir nova consulta sem repetir DELETE quando a atualização falhar', async () => {

        removerCuidador.mockResolvedValueOnce(null);

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockRejectedValueOnce(
                new Error('Falha ao consultar a equipe.')
            )
            .mockResolvedValueOnce(equipeAtualizada);

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        verificarResultadoIncerto();

        expect(
            await screen.findByText(
                'Falha ao consultar a equipe.'
            )
        ).toBeTruthy();

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

        await fireEvent.press(
            screen.getByText('Tentar novamente')
        );

        expect(
            await screen.findByText('2 pessoas')
        ).toBeTruthy();

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

        expect(
            screen.queryByText(
                'Falha ao consultar a equipe.'
            )
        ).toBeNull();

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(3);

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

    });

});

describe('CareTeamScreen - Consistência entre DELETE e GET', () => {

    const MENSAGEM_INCONSISTENCIA =
        'O servidor informou a remoção, mas o cuidador ainda aparece na equipe. Atualize a lista antes de tentar novamente.';


    // FUNÇÕES AUXILIARES

    function criarRespostaValidaRemocao() {

        return {
            mensagem: 'Cuidador removido.',
            cuidador: {
                id: CUIDADOR_ID,
                nome: 'Pedro Lima'
            }
        };

    }

    function verificarAusenciaAlertaSucesso() {

        const alertasSucesso =
            Alert.alert.mock.calls.filter(
                ([titulo]) =>
                    titulo === 'Cuidador removido'
            );

        expect(alertasSucesso).toHaveLength(0);

    }


    // 1. REMOÇÃO CONSISTENTE

    test('deve confirmar remoção quando o cuidador estiver ausente na equipe atualizada', async () => {

        removerCuidador.mockResolvedValueOnce(
            criarRespostaValidaRemocao()
        );

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeAtualizada);

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        expect(Alert.alert).toHaveBeenCalledWith(
            'Cuidador removido',
            'O vínculo do cuidador foi removido com sucesso.'
        );

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

        expect(
            screen.getByText('2 pessoas')
        ).toBeTruthy();

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

    });


    // 2. REMOÇÃO INCONSISTENTE

    test('deve informar inconsistência quando o cuidador permanecer na equipe', async () => {

        removerCuidador.mockResolvedValueOnce(
            criarRespostaValidaRemocao()
        );

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeCompleta);

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        expect(Alert.alert).toHaveBeenCalledWith(
            'Resultado inconsistente',
            MENSAGEM_INCONSISTENCIA
        );

        verificarAusenciaAlertaSucesso();

        expect(
            screen.getByText('Pedro Lima')
        ).toBeTruthy();

        expect(
            screen.getByText('3 pessoas')
        ).toBeTruthy();

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

    });


    // 3. RECUPERAÇÃO APÓS INCONSISTÊNCIA

    test('deve permitir atualizar a equipe sem repetir DELETE após inconsistência', async () => {

        removerCuidador.mockResolvedValueOnce(
            criarRespostaValidaRemocao()
        );

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeAtualizada);

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        expect(Alert.alert).toHaveBeenCalledWith(
            'Resultado inconsistente',
            MENSAGEM_INCONSISTENCIA
        );

        await fireEvent.press(
            screen.getByLabelText('Atualizar equipe')
        );

        expect(
            await screen.findByText('2 pessoas')
        ).toBeTruthy();

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

        verificarAusenciaAlertaSucesso();

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(3);

    });


    // 4. GET COM ESTRUTURA INVÁLIDA

    test('deve informar falha na atualização quando GET retornar equipe inválida após DELETE válido', async () => {

        const equipeInvalida = JSON.parse(
            JSON.stringify(equipeAtualizada)
        );

        equipeInvalida.total = 100;

        removerCuidador.mockResolvedValueOnce(
            criarRespostaValidaRemocao()
        );

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeInvalida);

        await renderizarTela();

        await aguardarEquipe();

        await confirmarRemocao();

        expect(
            await screen.findByText(
                'Não foi possível confirmar os dados da equipe.'
            )
        ).toBeTruthy();

        expect(Alert.alert).toHaveBeenCalledWith(
            'Cuidador removido',
            'O vínculo foi removido com sucesso, mas não foi possível atualizar a equipe. Consulte a lista novamente.'
        );

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

        expect(
            screen.queryByText('Ana Souza')
        ).toBeNull();

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

    });


    // 5. IDENTIFICADORES COM VARIAÇÃO DE LETRAS

    test('deve identificar cuidador presente mesmo quando o GET retornar seu identificador em maiúsculas', async () => {

        const identificador =
            'abcdef1234567890abcdef12';

        const equipeInicial = JSON.parse(
            JSON.stringify(equipeCompleta)
        );

        equipeInicial.cuidadores[1].id =
            identificador;

        const equipePosterior = JSON.parse(
            JSON.stringify(equipeInicial)
        );

        equipePosterior.cuidadores[1].id =
            identificador.toUpperCase();

        removerCuidador.mockResolvedValueOnce({
            mensagem: 'Cuidador removido.',
            cuidador: {
                id: identificador,
                nome: 'Pedro Lima'
            }
        });

        listarCuidadores
            .mockResolvedValueOnce(equipeInicial)
            .mockResolvedValueOnce(equipePosterior);

        await renderizarTela();

        await aguardarEquipe();

        await fireEvent.press(
            screen.getByTestId(
                `remover-cuidador-${identificador}`
            )
        );

        const chamadaConfirmacao =
            Alert.alert.mock.calls.find(
                ([titulo]) =>
                    titulo === 'Remover cuidador?'
            );

        expect(chamadaConfirmacao).toBeDefined();

        const botaoRemover =
            chamadaConfirmacao[2].find(
                botao => botao.text === 'Remover'
            );

        expect(botaoRemover).toBeDefined();

        await act(async () => {

            await botaoRemover.onPress();

        });

        expect(Alert.alert).toHaveBeenCalledWith(
            'Resultado inconsistente',
            MENSAGEM_INCONSISTENCIA
        );

        verificarAusenciaAlertaSucesso();

        expect(
            screen.getByText('Pedro Lima')
        ).toBeTruthy();

        expect(removerCuidador)
            .toHaveBeenCalledWith(
                TOKEN,
                identificador
            );

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

    });

});

describe('CareTeamScreen - Mudanças de permissões', () => {

    // FUNÇÃO AUXILIAR

    function configurarPermissao(permissao) {

        useCare.mockReturnValue({
            idoso,
            idosoId: IDOSO_ID,
            administrador: permissao,
            atualizarAmbiente
        });

        const equipeSimulada = JSON.parse(
            JSON.stringify(equipeCompleta)
        );

        if (!permissao) {

            equipeSimulada.cuidadores =
                equipeSimulada.cuidadores.map(membro => {

                    if (membro.id === ADMIN_ID) {

                        return {
                            ...membro,
                            papel: 'cuidador'
                        };

                    }

                    if (membro.id === SEGUNDO_CUIDADOR_ID) {

                        return {
                            ...membro,
                            papel: 'administrador'
                        };

                    }

                    return membro;

                });

        }

        listarCuidadores.mockResolvedValue(
            equipeSimulada
        );

    }


    // 1. PERDA DE PERMISSÃO

    test('deve ocultar botões de remoção quando administrador perder permissão', async () => {

        const tela = await renderizarTela();

        await aguardarEquipe();

        expect(
            screen.queryAllByTestId(
                /^remover-cuidador-/
            )
        ).toHaveLength(2);

        configurarPermissao(false);

        await tela.rerender(
            <CareTeamScreen navigation={navigation} />
        );

        await waitFor(() => {

            expect(
                screen.getByText('Pedro Lima')
            ).toBeTruthy();

            expect(
                screen.queryAllByTestId(
                    /^remover-cuidador-/
                )
            ).toHaveLength(0);

        });

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

        expect(removerCuidador)
            .not.toHaveBeenCalled();

    });


    // 2. RECEBIMENTO DE PERMISSÃO

    test('deve apresentar botões quando usuário receber permissão administrativa', async () => {

        configurarPermissao(false);

        const tela = await renderizarTela();

        await aguardarEquipe();

        expect(
            screen.queryAllByTestId(
                /^remover-cuidador-/
            )
        ).toHaveLength(0);

        configurarPermissao(true);

        await tela.rerender(
            <CareTeamScreen navigation={navigation} />
        );

        await waitFor(() => {

            expect(
                screen.queryAllByTestId(
                    /^remover-cuidador-/
                )
            ).toHaveLength(2);

        });

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

        expect(removerCuidador)
            .not.toHaveBeenCalled();

    });


    // 3. CONFIRMAÇÃO ANTIGA

    test('deve invalidar confirmação aberta antes da perda de permissão', async () => {

        const tela = await renderizarTela();

        await aguardarEquipe();

        const botoes = await abrirConfirmacao();

        const botaoRemover = botoes.find(
            botao => botao.text === 'Remover'
        );

        expect(botaoRemover).toBeDefined();

        configurarPermissao(false);

        await tela.rerender(
            <CareTeamScreen navigation={navigation} />
        );

        await aguardarEquipe();

        await act(async () => {

            await botaoRemover.onPress();

        });

        expect(removerCuidador)
            .not.toHaveBeenCalled();

        expect(
            screen.getByText('Pedro Lima')
        ).toBeTruthy();

        expect(
            screen.queryAllByTestId(
                /^remover-cuidador-/
            )
        ).toHaveLength(0);

    });


    // 4. ALTERAÇÃO DURANTE VERIFICAÇÃO DE REDE

    test('não deve enviar DELETE quando permissão mudar durante verificação de conexão', async () => {

        const tela = await renderizarTela();

        await aguardarEquipe();

        const rede = criarPromiseControlada();

        verificarConexao.mockReturnValueOnce(
            rede.promise
        );

        const botoes = await abrirConfirmacao();

        const botaoRemover = botoes.find(
            botao => botao.text === 'Remover'
        );

        let operacaoPendente;

        await act(async () => {

            operacaoPendente = botaoRemover.onPress();

        });

        await waitFor(() => {

            expect(verificarConexao)
                .toHaveBeenCalledTimes(2);

        });

        configurarPermissao(false);

        await tela.rerender(
            <CareTeamScreen navigation={navigation} />
        );

        await act(async () => {

            rede.resolver(true);

            await operacaoPendente;

        });

        expect(removerCuidador)
            .not.toHaveBeenCalled();

        expect(
            await screen.findByText('Pedro Lima')
        ).toBeTruthy();

        expect(
            screen.queryAllByTestId(
                /^remover-cuidador-/
            )
        ).toHaveLength(0);

    });


    // 5. ALTERAÇÃO DURANTE DELETE

    test('deve ignorar resposta DELETE pertencente ao ciclo anterior de autorização', async () => {

        const tela = await renderizarTela();

        await aguardarEquipe();

        const operacao = criarPromiseControlada();

        removerCuidador.mockReturnValueOnce(
            operacao.promise
        );

        const botoes = await abrirConfirmacao();

        const botaoRemover = botoes.find(
            botao => botao.text === 'Remover'
        );

        let operacaoPendente;

        await act(async () => {

            operacaoPendente = botaoRemover.onPress();

        });

        await waitFor(() => {

            expect(removerCuidador)
                .toHaveBeenCalledTimes(1);

        });

        configurarPermissao(false);

        await tela.rerender(
            <CareTeamScreen navigation={navigation} />
        );

        await aguardarEquipe();

        Alert.alert.mockClear();

        await act(async () => {

            operacao.resolver({
                mensagem: 'Cuidador removido.',
                cuidador: {
                    id: CUIDADOR_ID,
                    nome: 'Pedro Lima'
                }
            });

            await operacaoPendente;

        });

        expect(Alert.alert)
            .not.toHaveBeenCalled();

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

        expect(listarCuidadores)
        .toHaveBeenCalledTimes(3);

        expect(
            screen.queryAllByTestId(
                /^remover-cuidador-/
            )
        ).toHaveLength(0);

    });

});

describe('CareTeamScreen - Inconsistência de permissões', () => {

    const MENSAGEM_INCONSISTENCIA =
        'As permissões da equipe estão inconsistentes.';


    // FUNÇÕES AUXILIARES

    function criarEquipeUsuarioCuidador() {

        const equipe = JSON.parse(
            JSON.stringify(equipeCompleta)
        );

        equipe.cuidadores = equipe.cuidadores.map(membro => {

            if (membro.id === ADMIN_ID) {

                return {
                    ...membro,
                    papel: 'cuidador'
                };

            }

            if (membro.id === SEGUNDO_CUIDADOR_ID) {

                return {
                    ...membro,
                    papel: 'administrador'
                };

            }

            return membro;

        });

        return equipe;

    }


    function verificarEquipeBloqueada() {

        expect(
            screen.getByText(MENSAGEM_INCONSISTENCIA)
        ).toBeTruthy();

        expect(
            screen.queryByText('Ana Souza')
        ).toBeNull();

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

        expect(
            screen.queryByText('Carla Santos')
        ).toBeNull();

        expect(
            screen.queryByText('3 pessoas')
        ).toBeNull();

        expect(
            screen.queryAllByTestId(
                /^remover-cuidador-/
            )
        ).toHaveLength(0);

        expect(removerCuidador)
            .not.toHaveBeenCalled();

    }


    // 1. ADMINISTRADOR LOCAL E CUIDADOR NO SERVIDOR

    test('deve bloquear equipe quando administrador local for cuidador no servidor', async () => {

        listarCuidadores.mockResolvedValueOnce(
            criarEquipeUsuarioCuidador()
        );

        await renderizarTela();

        await screen.findByText(
            MENSAGEM_INCONSISTENCIA
        );

        verificarEquipeBloqueada();

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(1);

    });


    // 2. CUIDADOR LOCAL E ADMINISTRADOR NO SERVIDOR

    test('deve bloquear equipe quando cuidador local for administrador no servidor', async () => {

        useCare.mockReturnValue({
            idoso,
            idosoId: IDOSO_ID,
            administrador: false,
            atualizarAmbiente
        });

        listarCuidadores.mockResolvedValueOnce(
            equipeCompleta
        );

        await renderizarTela();

        await screen.findByText(
            MENSAGEM_INCONSISTENCIA
        );

        verificarEquipeBloqueada();

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(1);

    });


    // 3. INCONSISTÊNCIA DURANTE ATUALIZAÇÃO

    test('deve ocultar equipe anterior quando atualização apresentar permissões inconsistentes', async () => {

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(
                criarEquipeUsuarioCuidador()
            );

        await renderizarTela();

        await aguardarEquipe();

        expect(
            screen.queryAllByTestId(
                /^remover-cuidador-/
            )
        ).toHaveLength(2);

        await fireEvent.press(
            screen.getByLabelText('Atualizar equipe')
        );

        await screen.findByText(
            MENSAGEM_INCONSISTENCIA
        );

        verificarEquipeBloqueada();

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

    });


    // 4. RECUPERAÇÃO APÓS INCONSISTÊNCIA

    test('deve restaurar equipe quando permissões voltarem a ser consistentes', async () => {

        listarCuidadores
            .mockResolvedValueOnce(
                criarEquipeUsuarioCuidador()
            )
            .mockResolvedValueOnce(equipeCompleta);

        await renderizarTela();

        await screen.findByText(
            MENSAGEM_INCONSISTENCIA
        );

        verificarEquipeBloqueada();

        await fireEvent.press(
            screen.getByText('Tentar novamente')
        );

        await aguardarEquipe();

        expect(
            screen.queryByText(
                MENSAGEM_INCONSISTENCIA
            )
        ).toBeNull();

        expect(
            screen.getByText('3 pessoas')
        ).toBeTruthy();

        expect(
            screen.queryAllByTestId(
                /^remover-cuidador-/
            )
        ).toHaveLength(2);

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

        expect(removerCuidador)
            .not.toHaveBeenCalled();

    });


    // 5. INVALIDAÇÃO DE CONFIRMAÇÃO ANTIGA

    test('deve impedir remoção após detectar inconsistência de permissões', async () => {

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(
                criarEquipeUsuarioCuidador()
            );

        await renderizarTela();

        await aguardarEquipe();

        const botoes = await abrirConfirmacao();

        const botaoRemover = botoes.find(
            botao => botao.text === 'Remover'
        );

        expect(botaoRemover).toBeDefined();

        await fireEvent.press(
            screen.getByLabelText('Atualizar equipe')
        );

        await screen.findByText(
            MENSAGEM_INCONSISTENCIA
        );

        await act(async () => {

            await botaoRemover.onPress();

        });

        verificarEquipeBloqueada();

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

        expect(removerCuidador)
            .not.toHaveBeenCalled();

    });

});

describe('CareTeamScreen - Perda e recuperação de foco', () => {

    // FUNÇÕES AUXILIARES

    async function alterarFoco(tela, focada) {

        mockTelaFocada = focada;

        await tela.rerender(
            <CareTeamScreen navigation={navigation} />
        );

    }


    function criarRespostaRemocao() {

        return {
            mensagem: 'Cuidador removido.',
            cuidador: {
                id: CUIDADOR_ID,
                nome: 'Pedro Lima'
            }
        };

    }


    // 1. PERDA DE FOCO DURANTE GET

    test('deve ignorar consulta antiga após recuperar o foco', async () => {

        const consulta = criarPromiseControlada();

        listarCuidadores
            .mockReturnValueOnce(consulta.promise)
            .mockResolvedValueOnce(equipeAtualizada);

        const tela = await renderizarTela();

        await waitFor(() => {

            expect(listarCuidadores)
                .toHaveBeenCalledTimes(1);

        });

        await alterarFoco(tela, false);

        await alterarFoco(tela, true);

        expect(
            await screen.findByText('2 pessoas')
        ).toBeTruthy();

        await act(async () => {

            consulta.resolver(equipeCompleta);

        });

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

        expect(
            screen.getByText('2 pessoas')
        ).toBeTruthy();

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

    });


    // 2. PERDA DE FOCO DURANTE CONFIRMAÇÃO

    test('deve invalidar confirmação após perder e recuperar o foco', async () => {

        const tela = await renderizarTela();

        await aguardarEquipe();

        const botoes = await abrirConfirmacao();

        const botaoRemover = botoes.find(
            botao => botao.text === 'Remover'
        );

        expect(botaoRemover).toBeDefined();

        await alterarFoco(tela, false);

        await alterarFoco(tela, true);

        await aguardarEquipe();

        await act(async () => {

            await botaoRemover.onPress();

        });

        expect(removerCuidador)
            .not.toHaveBeenCalled();

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

        expect(
            screen.getByText('Pedro Lima')
        ).toBeTruthy();

    });


    // 3. PERDA DE FOCO DURANTE VERIFICAÇÃO DE REDE

    test('não deve enviar DELETE quando perder foco durante verificação de rede', async () => {

        const tela = await renderizarTela();

        await aguardarEquipe();

        const rede = criarPromiseControlada();

        verificarConexao.mockReturnValueOnce(
            rede.promise
        );

        const botoes = await abrirConfirmacao();

        const botaoRemover = botoes.find(
            botao => botao.text === 'Remover'
        );

        let operacaoPendente;

        await act(async () => {

            operacaoPendente = botaoRemover.onPress();

        });

        await waitFor(() => {

            expect(verificarConexao)
                .toHaveBeenCalledTimes(2);

        });

        await alterarFoco(tela, false);

        await act(async () => {

            rede.resolver(true);

            await operacaoPendente;

        });

        expect(removerCuidador)
            .not.toHaveBeenCalled();

        await alterarFoco(tela, true);

        await aguardarEquipe();

        expect(listarCuidadores)
            .toHaveBeenCalledTimes(2);

    });


    // 4. DELETE CONCLUÍDO COM A TELA SEM FOCO

    test('deve liberar controles quando DELETE terminar sem foco', async () => {

        const operacao = criarPromiseControlada();

        removerCuidador.mockReturnValueOnce(
            operacao.promise
        );

        listarCuidadores
            .mockResolvedValueOnce(equipeCompleta)
            .mockResolvedValueOnce(equipeAtualizada);

        const tela = await renderizarTela();

        await aguardarEquipe();

        const botoes = await abrirConfirmacao();

        const botaoRemover = botoes.find(
            botao => botao.text === 'Remover'
        );

        let operacaoPendente;

        await act(async () => {

            operacaoPendente = botaoRemover.onPress();

        });

        await waitFor(() => {

            expect(removerCuidador)
                .toHaveBeenCalledTimes(1);

        });

        await alterarFoco(tela, false);

        Alert.alert.mockClear();

        await act(async () => {

            operacao.resolver(
                criarRespostaRemocao()
            );

            await operacaoPendente;

        });

        expect(Alert.alert)
            .not.toHaveBeenCalled();

        await alterarFoco(tela, true);

        expect(
            await screen.findByText('2 pessoas')
        ).toBeTruthy();

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

        expect(
            screen.getByLabelText('Atualizar equipe')
        ).toBeEnabled();

        expect(
            screen.getByTestId(
                `remover-cuidador-${SEGUNDO_CUIDADOR_ID}`
            )
        ).toBeEnabled();

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

    });


    // 5. RECUPERAÇÃO DE FOCO DURANTE DELETE

    test('deve sincronizar equipe quando DELETE terminar após recuperar o foco', async () => {

        const operacao = criarPromiseControlada();

        removerCuidador.mockReturnValueOnce(
            operacao.promise
        );

        let remocaoConcluida = false;

        listarCuidadores.mockImplementation(async () => {

            return remocaoConcluida
                ? equipeAtualizada
                : equipeCompleta;

        });

        const tela = await renderizarTela();

        await aguardarEquipe();

        const botoes = await abrirConfirmacao();

        const botaoRemover = botoes.find(
            botao => botao.text === 'Remover'
        );

        let operacaoPendente;

        await act(async () => {

            operacaoPendente = botaoRemover.onPress();

        });

        await waitFor(() => {

            expect(removerCuidador)
                .toHaveBeenCalledTimes(1);

        });

        await alterarFoco(tela, false);

        await alterarFoco(tela, true);

        Alert.alert.mockClear();

        await act(async () => {

            remocaoConcluida = true;

            operacao.resolver(
                criarRespostaRemocao()
            );

            await operacaoPendente;

        });

        expect(
            await screen.findByText('2 pessoas')
        ).toBeTruthy();

        expect(
            screen.queryByText('Pedro Lima')
        ).toBeNull();

        expect(
            screen.getByLabelText('Atualizar equipe')
        ).toBeEnabled();

        expect(removerCuidador)
            .toHaveBeenCalledTimes(1);

        expect(Alert.alert)
            .not.toHaveBeenCalled();

    });

});