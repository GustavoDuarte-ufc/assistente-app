import React from 'react';

import { Alert } from 'react-native';

import {
    render,
    screen,
    fireEvent,
    waitFor,
    act
} from '@testing-library/react-native';

import CareInvitationsScreen from
    '../../src/screens/CareInvitationsScreen';

import { useAuth } from '../../src/contexts/AuthContext';
import { useCare } from '../../src/contexts/CareContext';

import {
    listarConvites,
    criarConvite,
    cancelarConvite
} from '../../src/services/conviteService';

import { verificarConexao } from
    '../../src/services/networkService';

jest.mock('../../src/contexts/AuthContext', () => ({
    useAuth: jest.fn()
}));

jest.mock('../../src/contexts/CareContext', () => ({
    useCare: jest.fn()
}));

jest.mock('../../src/services/conviteService', () => ({
    listarConvites: jest.fn(),
    criarConvite: jest.fn(),
    cancelarConvite: jest.fn()
}));

jest.mock('../../src/services/networkService', () => ({
    verificarConexao: jest.fn()
}));

jest.mock('@expo/vector-icons', () => ({
    MaterialCommunityIcons: () => null,
    Ionicons: () => null
}));

jest.mock('react-native-safe-area-context', () => ({
    SafeAreaView: require('react-native').View
}));

let mockTelaFocada = true;



jest.mock('@react-navigation/native', () => {

    const React = require('react');

    return {

        usePreventRemove: jest.fn(),

        useFocusEffect: callback => {

            React.useEffect(() => {

                if (!mockTelaFocada) {
                    return;
                }

                return callback();

            }, [callback, mockTelaFocada]);
        }
    };
});



describe('CareInvitationsScreen', () => {

    const idosoId = '674000000000000000000001';

    const usuarioId = '674000000000000000000002';

    const conviteId = '674000000000000000000003';

    const token = 'token-de-teste';

    const atualizarAmbiente = jest.fn();

    const navigation = {
        goBack: jest.fn(),
        navigate: jest.fn()
    };

    const resposta = {
        idosoId,
        total: 1,
        resumo: {
            pendentes: 1,
            aceitos: 0,
            cancelados: 0,
            expirados: 0
        },
        convites: [
            {
                id: conviteId,
                email: 'cuidador@exemplo.com',
                status: 'pendente',
                criadoEm: '2026-11-27T12:00:00.000Z',
                expiraEm: '2026-11-28T12:00:00.000Z',
                aceitoEm: null
            }
        ]
    };

    function configurarCare(alteracoes = {}) {

        useCare.mockReturnValue({
            idoso: {
                _id: idosoId,
                nome: 'Dona Maria'
            },
            idosoId,
            administrador: true,
            atualizarAmbiente,
            ...alteracoes
        });
    }

    async function renderizar() {

        return render(
            <CareInvitationsScreen
                navigation={navigation}
            />
        );
    }

    beforeEach(() => {

        jest.resetAllMocks();

        mockTelaFocada = true;

        useAuth.mockReturnValue({
            sessao: {
                token,
                usuario: {
                    id: usuarioId,
                    email:'admin@exemplo.com'
                }
            }
        });

        configurarCare();

        verificarConexao.mockResolvedValue(true);

        listarConvites.mockResolvedValue(resposta);

        atualizarAmbiente.mockResolvedValue(undefined);

    });

    test('deve consultar os convites ao abrir a tela', async () => {

        await renderizar();

        await screen.findByText('cuidador@exemplo.com');

        expect(listarConvites).toHaveBeenCalledTimes(1);

        expect(listarConvites).toHaveBeenCalledWith(token);
    });

    test('deve apresentar o nome do idoso', async () => {

        await renderizar();

        expect(
            screen.getByText(
                'Ambiente de cuidado de Dona Maria'
            )
        ).toBeTruthy();
    });

    test('deve apresentar o resumo dos convites', async () => {

        await renderizar();

        expect(
            await screen.findByText('Resumo dos convites')
        ).toBeTruthy();

        expect(
            screen.getByLabelText('Pendentes: 1')
        ).toBeTruthy();
    });

    test('deve apresentar os convites recebidos da API', async () => {

        await renderizar();

        expect(
            await screen.findByTestId(
                `convite-card-${conviteId}`
            )
        ).toBeTruthy();

        expect(
            screen.getByText('cuidador@exemplo.com')
        ).toBeTruthy();
    });

    test('deve apresentar o estado de lista vazia', async () => {

        listarConvites.mockResolvedValue({
            idosoId,
            total: 0,
            resumo: {
                pendentes: 0,
                aceitos: 0,
                cancelados: 0,
                expirados: 0
            },
            convites: []
        });

        await renderizar();

        expect(
            await screen.findByText(
                'Nenhum convite enviado'
            )
        ).toBeTruthy();
    });

    test('deve bloquear acesso de cuidadores comuns', async () => {

        configurarCare({
            administrador: false
        });

        await renderizar();

        expect(
            screen.getByText('Acesso não permitido')
        ).toBeTruthy();

        expect(listarConvites).not.toHaveBeenCalled();

        expect(verificarConexao).not.toHaveBeenCalled();
    });

    test('deve bloquear consulta sem token', async () => {

        useAuth.mockReturnValue({
            sessao: null
        });

        await renderizar();

        expect(
            await screen.findByText(
                'Não foi possível identificar sua sessão.'
            )
        ).toBeTruthy();

        expect(listarConvites).not.toHaveBeenCalled();
    });

    test('deve tratar ausência de internet', async () => {

        verificarConexao.mockResolvedValue(false);

        await renderizar();

        expect(
            await screen.findByText(
                'Você precisa de internet para consultar os convites.'
            )
        ).toBeTruthy();

        expect(listarConvites).not.toHaveBeenCalled();
    });

    test('deve apresentar erros da API', async () => {

        listarConvites.mockRejectedValue(
            new Error('Falha no servidor')
        );

        await renderizar();

        expect(
            await screen.findByText('Falha no servidor')
        ).toBeTruthy();
    });

    test.each([401, 403])(
        'deve revalidar o ambiente quando receber %s',
        async status => {

            const erro = Object.assign(
                new Error('Acesso negado'),
                { status }
            );

            listarConvites.mockRejectedValue(erro);

            await renderizar();

            await waitFor(() => {

                expect(atualizarAmbiente)
                    .toHaveBeenCalledTimes(1);

            });

            expect(
                await screen.findByText(
                    'Não foi possível confirmar sua autorização.'
                )
            ).toBeTruthy();
        }
    );

    test('deve permitir tentar novamente após um erro', async () => {

        listarConvites
            .mockRejectedValueOnce(
                new Error('Falha temporária')
            )
            .mockResolvedValueOnce(resposta);

        await renderizar();

        await screen.findByText('Falha temporária');

        await fireEvent.press(
            screen.getByTestId(
                'tentar-novamente-convites'
            )
        );

        expect(
            await screen.findByText(
                'cuidador@exemplo.com'
            )
        ).toBeTruthy();

        expect(listarConvites).toHaveBeenCalledTimes(2);
    });

    test('deve atualizar os convites manualmente', async () => {

        await renderizar();

        await screen.findByText('cuidador@exemplo.com');

        await fireEvent.press(
            screen.getByTestId('atualizar-convites')
        );

        await waitFor(() => {

            expect(listarConvites)
                .toHaveBeenCalledTimes(2);

        });
    });

    test('deve consultar novamente ao recuperar o foco', async () => {

        const tela = await renderizar();

        await screen.findByText('cuidador@exemplo.com');

        mockTelaFocada = false;

        await tela.rerender(
            <CareInvitationsScreen
                navigation={navigation}
            />
        );

        mockTelaFocada = true;

        await tela.rerender(
            <CareInvitationsScreen
                navigation={navigation}
            />
        );

        await waitFor(() => {

            expect(listarConvites)
                .toHaveBeenCalledTimes(2);

        });
    });

    test('deve rejeitar dados de outro ambiente', async () => {

        listarConvites.mockResolvedValue({
            ...resposta,
            idosoId: '674000000000000000000099'
        });

        await renderizar();

        expect(
            await screen.findByText(
                'O servidor retornou dados de convites inconsistentes.'
            )
        ).toBeTruthy();

        expect(
            screen.queryByText('cuidador@exemplo.com')
        ).toBeNull();
    });

    test.each([
        null,
        {},
        { ...resposta, convites: null },
        { ...resposta, resumo: null },
        { ...resposta, total: 10 }
    ])(
        'deve rejeitar resposta inconsistente: %p',
        async resultado => {

            listarConvites.mockResolvedValue(resultado);

            await renderizar();

            expect(
                await screen.findByText(
                    'O servidor retornou dados de convites inconsistentes.'
                )
            ).toBeTruthy();
        }
    );

    test('deve apresentar carregamento durante consulta', async () => {

        let resolver;

        listarConvites.mockReturnValue(
            new Promise(resolve => {
                resolver = resolve;
            })
        );

        await renderizar();

        expect(
            screen.getByText('Carregando convites...')
        ).toBeTruthy();

        await waitFor(() => {

            expect(listarConvites)
                .toHaveBeenCalledTimes(1);

        });

        await act(async () => {
            resolver(resposta);
        });

        expect(
            await screen.findByText(
                'cuidador@exemplo.com'
            )
        ).toBeTruthy();
    });

    test('deve ignorar resposta de consulta anterior', async () => {

        let resolverAntigo;

        listarConvites
            .mockReturnValueOnce(
                new Promise(resolve => {
                    resolverAntigo = resolve;
                })
            )
            .mockResolvedValueOnce(resposta);

        const tela = await renderizar();

        await waitFor(() => {

            expect(listarConvites)
                .toHaveBeenCalledTimes(1);

        });

        mockTelaFocada = false;

        await tela.rerender(
            <CareInvitationsScreen
                navigation={navigation}
            />
        );

        mockTelaFocada = true;

        await tela.rerender(
            <CareInvitationsScreen
                navigation={navigation}
            />
        );

        await screen.findByText('cuidador@exemplo.com');

        await act(async () => {

            resolverAntigo({
                ...resposta,
                convites: [
                    {
                        ...resposta.convites[0],
                        email: 'antigo@exemplo.com'
                    }
                ]
            });

        });

        expect(
            screen.queryByText('antigo@exemplo.com')
        ).toBeNull();

        expect(
            screen.getByText('cuidador@exemplo.com')
        ).toBeTruthy();
    });

    test('deve permitir voltar para a equipe', async () => {

        await renderizar();

        await fireEvent.press(
            screen.getByLabelText('Voltar')
        );

        expect(navigation.goBack)
            .toHaveBeenCalledTimes(1);
    });

    test('deve disponibilizar cancelamento para convite pendente', async () => {
        await renderizar();
        expect(await screen.findByTestId(`cancelar-convite-${conviteId}`)).toBeTruthy();
    });

    test.each(['Voltar', 'Cancelar convite'])('deve tratar confirmação: %s', async (acao) => {
        const alerta = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
        try {
            await renderizar();
            const botao = await screen.findByTestId(`cancelar-convite-${conviteId}`);
            await fireEvent.press(botao);
            expect(cancelarConvite).not.toHaveBeenCalled();
            const botoes = alerta.mock.calls[0][2];
            const cancelado = {...resposta.convites[0], status: 'cancelado'};
            cancelarConvite.mockResolvedValue({convite: cancelado});
            listarConvites.mockResolvedValue({...resposta, resumo: {...resposta.resumo, pendentes: 0, cancelados: 1}, convites: [cancelado]});
            await act(async () => { await botoes.find(b => b.text === acao).onPress(); });
            if (acao === 'Voltar') {
                expect(cancelarConvite).not.toHaveBeenCalled();
            } else {
                expect(cancelarConvite).toHaveBeenCalledWith(token, conviteId);
                expect(listarConvites).toHaveBeenCalledTimes(2);
                expect(screen.queryByTestId(`cancelar-convite-${conviteId}`)).toBeNull();
            }
        } finally { alerta.mockRestore(); }
    });

    async function abrirFormulario() {

        await renderizar();

        const botao = await screen.findByTestId('novo-convite');

        await fireEvent.press(botao);
    }

    async function preencherEEnviar(email) {

        await fireEvent.changeText(
            screen.getByTestId('email-convite'),
            email
        );

        await fireEvent.press(
            screen.getByTestId('confirmar-criacao-convite')
        );
    }

    test('deve habilitar a criação de convites', async () => {

        await renderizar();

        expect(
            await screen.findByTestId('novo-convite')
        ).not.toBeDisabled();

    });

    test('deve abrir formulário de criação', async () => {

        await abrirFormulario();

        expect(
            screen.getByTestId('email-convite')
        ).toBeTruthy();

    });

    test('deve rejeitar e-mail inválido', async () => {

        await abrirFormulario();

        await preencherEEnviar('email-invalido');

        expect(
            await screen.findByText('Informe um e-mail válido.')
        ).toBeTruthy();

        expect(criarConvite).not.toHaveBeenCalled();

    });

    test('deve impedir convite para o próprio administrador', async () => {

        await abrirFormulario();

        await preencherEEnviar('admin@exemplo.com');

        expect(
            await screen.findByText(
                'Você não pode convidar a si mesmo.'
            )
        ).toBeTruthy();

        expect(criarConvite).not.toHaveBeenCalled();

    });

    test('deve criar convite e atualizar a lista', async () => {

        const alerta = jest.spyOn(Alert, 'alert')
            .mockImplementation(() => {});

        try {

            criarConvite.mockResolvedValue({
                mensagem: 'Convite criado com sucesso.',
                convite: {
                    id: '674000000000000000000004',
                    email: 'novo@exemplo.com',
                    status: 'pendente',
                    codigo: 'a'.repeat(64),
                    expiraEm: new Date(
                        Date.now() + 86400000
                    ).toISOString()
                }
            });

            await abrirFormulario();

            await preencherEEnviar(' NOVO@EXEMPLO.COM ');

            await waitFor(() => {

                expect(criarConvite).toHaveBeenCalledWith(
                    token,
                    'novo@exemplo.com'
                );

                expect(listarConvites)
                    .toHaveBeenCalledTimes(2);

               
                expect(
                    screen.getByText('Convite criado com sucesso!')
                ).toBeTruthy();

                expect(
                    screen.getByTestId('codigo-convite')
                ).toHaveTextContent('a'.repeat(64));

                expect(
                    screen.getByTestId('copiar-codigo-convite')
                ).toBeTruthy();

                expect(
                    screen.getByTestId('compartilhar-convite')
                ).toBeTruthy();

                expect(
                    screen.getByTestId('concluir-convite')
                ).toBeTruthy();

            });

        } finally {

            alerta.mockRestore();

        }
    });

    test('deve impedir criação sem internet', async () => {

        await abrirFormulario();

        verificarConexao.mockResolvedValue(false);

        await preencherEEnviar('novo@exemplo.com');

        expect(
            await screen.findByText(
                'Você precisa de internet para criar um convite.'
            )
        ).toBeTruthy();

        expect(criarConvite).not.toHaveBeenCalled();

    });

    test.each([
        [400, 'Dados inválidos', 'Dados inválidos'],
        [404, 'Não encontrado', 'Não foi encontrada uma conta com esse e-mail.'],
        [409, 'Convite pendente', 'Convite pendente']
    ])(
        'deve tratar erro HTTP %s na criação',
        async (status, mensagem, esperado) => {

            criarConvite.mockRejectedValue(
                Object.assign(
                    new Error(mensagem),
                    { status }
                )
            );

            await abrirFormulario();

            await preencherEEnviar('novo@exemplo.com');

            expect(
                await screen.findByText(esperado)
            ).toBeTruthy();

        }
    );

    test('deve bloquear criação simultânea', async () => {

        let resolver;

        criarConvite.mockReturnValue(
            new Promise(resolve => {
                resolver = resolve;
            })
        );

        await abrirFormulario();

        await preencherEEnviar('novo@exemplo.com');

        await waitFor(() => {

            expect(criarConvite).toHaveBeenCalledTimes(1);

        });

        const botao = screen.getByTestId(
            'confirmar-criacao-convite'
        );

        expect(botao).toBeDisabled();

        await fireEvent.press(botao);

        expect(criarConvite).toHaveBeenCalledTimes(1);

        await act(async () => {

            // Finaliza a operação sem gerar um código real.

            resolver({
                convite: {
                    id: '674000000000000000000004',
                    email: 'novo@exemplo.com',
                    status: 'pendente',
                    codigo: 'b'.repeat(64),
                    expiraEm: new Date(
                        Date.now() + 86400000
                    ).toISOString()
                }
            });

        });

    });


});
