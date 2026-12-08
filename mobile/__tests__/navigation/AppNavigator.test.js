import React from 'react';

import {
    render,
    screen
} from '@testing-library/react-native';

import AppNavigator from '../../src/navigation/AppNavigator';

import { useAuth } from '../../src/contexts/AuthContext';
import { useCare } from '../../src/contexts/CareContext';


// ==========================================
// MOCK DOS CONTEXTOS
// ==========================================

jest.mock('../../src/contexts/AuthContext', () => ({
    useAuth: jest.fn()
}));

jest.mock('../../src/contexts/CareContext', () => ({
    useCare: jest.fn()
}));


// ==========================================
// MOCK DOS COMPONENTES
// ==========================================

jest.mock('../../src/components/SharedAgendaRuntime', () => ({
    __esModule: true,
    default: () => null
}));


// ==========================================
// MOCK DA NAVEGAÇÃO
// ==========================================

jest.mock('@react-navigation/native', () => {

    const React = require('react');
    const { View } = require('react-native');

    return {
        NavigationContainer: ({ children }) => (
            <View>{children}</View>
        )
    };

});

jest.mock('@react-navigation/native-stack', () => {

    const React = require('react');
    const { View, Text } = require('react-native');

    return {

        createNativeStackNavigator: () => ({

            Navigator: ({ children }) => (
                <View>{children}</View>
            ),

            Group: ({ children }) => (
                <View>{children}</View>
            ),

            Screen: ({ name }) => (
                <Text testID={`rota-${name}`}>
                    {name}
                </Text>
            )

        })

    };

});


// ==========================================
// MOCK DAS TELAS
// ==========================================

jest.mock('../../src/screens/LoginScreen', () => () => null);

jest.mock('../../src/screens/RegisterScreen', () => () => null);

jest.mock('../../src/screens/HomeScreen', () => () => null);

jest.mock('../../src/screens/MedicamentoScreen', () => () => null);

jest.mock('../../src/screens/CareTeamScreen', () => () => null);

jest.mock('../../src/screens/CareEnvironmentScreen', () => () => null);

jest.mock('../../src/screens/ElderlyRegisterScreen', () => () => null);

jest.mock('../../src/screens/AcceptInvitationScreen', () => () => null);

jest.mock('../../src/screens/CareConnectionScreen', () => () => null);

jest.mock('../../src/screens/SettingsScreen', () => ({
    __esModule: true,
    default: () => null
}));

jest.mock('../../src/screens/SharedAgendaScreen', () => ({
    __esModule: true,
    default: () => null
}));


// ==========================================
// MOCK DA TELA DE RELATÓRIO COM ÁUDIO
// ==========================================

jest.mock('../../src/screens/ReportFormScreen', () => ({
    __esModule: true,
    default: () => null
}));


// ==========================================
// MOCK DOS MÓDULOS NATIVOS
// ==========================================

jest.mock('expo-speech', () => ({
    speak: jest.fn(),
    stop: jest.fn(async () => {}),
    isSpeakingAsync: jest.fn(async () => false),
    getAvailableVoicesAsync: jest.fn(async () => [])
}));


// ==========================================
// MOCK DOS ÍCONES
// ==========================================

jest.mock('@expo/vector-icons', () => ({
    MaterialCommunityIcons: () => null,
    Ionicons: () => null,
    Feather: () => null,
    FontAwesome: () => null
}));


// ==========================================
// DADOS SIMULADOS
// ==========================================

const usuario = {
    id: '674000000000000000000002',
    nome: 'Ana Souza',
    email: 'ana@teste.com'
};

const IDOSO_ID = '674000000000000000000001';

const estadoAuthInicial = {
    autenticado: false,
    inicializando: false,
    usuario: null,
    sessao: null
};

const estadoCareInicial = {
    status: 'inativo',
    carregando: false,
    possuiVinculo: false,
    idosoId: null,
    idoso: null,
    papel: null,
    administrador: false,
    cuidador: false,
    modoOffline: false,
    erro: null
};


// ==========================================
// FUNÇÕES AUXILIARES
// ==========================================

function autenticarUsuario() {

    useAuth.mockReturnValue({

        ...estadoAuthInicial,

        autenticado: true,

        usuario,

        sessao: {
            token: 'token-de-teste',
            usuario
        }

    });

}


function configurarVinculo(alteracoes = {}) {

    useCare.mockReturnValue({

        ...estadoCareInicial,

        status: 'vinculado',

        possuiVinculo: true,

        idosoId: IDOSO_ID,

        idoso: {
            _id: IDOSO_ID,
            nome: 'Maria da Silva'
        },

        papel: 'administrador',

        administrador: true,

        ...alteracoes

    });

}


function verificarRotasPresentes(rotas) {

    rotas.forEach(rota => {

        expect(
            screen.getByTestId(`rota-${rota}`)
        ).toBeTruthy();

    });

}


function verificarRotasAusentes(rotas) {

    rotas.forEach(rota => {

        expect(
            screen.queryByTestId(`rota-${rota}`)
        ).toBeNull();

    });

}


// ==========================================
// ROTAS
// ==========================================

const rotasPublicas = [
    'Login',
    'Cadastro'
];

const rotasPrivadas = [
    'Home',
    'SharedAgenda',
    'CareTeam'
];

const rotasOnboarding = [
    'CareEnvironment',
    'ElderlyRegister',
    'AcceptInvitation'
];

const todasRotas = [
    ...rotasPublicas,
    ...rotasPrivadas,
    ...rotasOnboarding,
    'Loading',
    'CareConnection'
];


function verificarRotasExclusivas(rotasPermitidas) {

    verificarRotasPresentes(rotasPermitidas);

    verificarRotasAusentes(

        todasRotas.filter(
            rota => !rotasPermitidas.includes(rota)
        )

    );

}


// ==========================================
// CONFIGURAÇÃO INICIAL
// ==========================================

beforeEach(() => {

    jest.clearAllMocks();

    useAuth.mockReturnValue({
        ...estadoAuthInicial
    });

    useCare.mockReturnValue({
        ...estadoCareInicial
    });

});


// ==========================================
// TESTES
// ==========================================

describe('AppNavigator', () => {

    test('deve disponibilizar apenas rotas públicas quando não autenticado', async () => {

        await render(<AppNavigator />);

        verificarRotasExclusivas(rotasPublicas);

    });


    test('deve disponibilizar apenas rotas privadas para administrador vinculado', async () => {

        autenticarUsuario();

        configurarVinculo();

        await render(<AppNavigator />);

        verificarRotasExclusivas(rotasPrivadas);

    });


    test('deve apresentar carregamento durante inicialização da autenticação', async () => {

        useAuth.mockReturnValue({

            ...estadoAuthInicial,

            inicializando: true

        });

        await render(<AppNavigator />);

        verificarRotasExclusivas(['Loading']);

    });


    test('deve apresentar carregamento durante consulta do ambiente', async () => {

        autenticarUsuario();

        useCare.mockReturnValue({

            ...estadoCareInicial,

            status: 'carregando',

            carregando: true

        });

        await render(<AppNavigator />);

        verificarRotasExclusivas(['Loading']);

    });


    test('deve aguardar consulta quando ambiente estiver inativo', async () => {

        autenticarUsuario();

        await render(<AppNavigator />);

        verificarRotasExclusivas(['Loading']);

    });


    test('deve apresentar onboarding para usuário sem vínculo', async () => {

        autenticarUsuario();

        useCare.mockReturnValue({

            ...estadoCareInicial,

            status: 'sem_vinculo'

        });

        await render(<AppNavigator />);

        verificarRotasExclusivas(rotasOnboarding);

    });


    test('deve disponibilizar rotas privadas para cuidador vinculado', async () => {

        autenticarUsuario();

        configurarVinculo({

            papel: 'cuidador',

            administrador: false,

            cuidador: true

        });

        await render(<AppNavigator />);

        verificarRotasExclusivas(rotasPrivadas);

    });


    test('deve permitir acesso offline quando existir vínculo local válido', async () => {

        autenticarUsuario();

        configurarVinculo({

            modoOffline: true,

            origem: 'local'

        });

        await render(<AppNavigator />);

        verificarRotasExclusivas(rotasPrivadas);

    });


    test('deve apresentar tela de conexão quando não existir vínculo disponível offline', async () => {

        autenticarUsuario();

        useCare.mockReturnValue({

            ...estadoCareInicial,

            status: 'offline',

            modoOffline: true,

            erro: 'Não foi possível consultar o ambiente.'

        });

        await render(<AppNavigator />);

        verificarRotasExclusivas(['CareConnection']);

    });


    test('deve apresentar tela de conexão quando a sessão estiver expirada', async () => {

        autenticarUsuario();

        useCare.mockReturnValue({

            ...estadoCareInicial,

            status: 'sessao_expirada'

        });

        await render(<AppNavigator />);

        verificarRotasExclusivas(['CareConnection']);

    });


    test('deve apresentar tela de conexão quando ocorrer erro na consulta', async () => {

        autenticarUsuario();

        useCare.mockReturnValue({

            ...estadoCareInicial,

            status: 'erro',

            erro: 'Falha ao consultar ambiente.'

        });

        await render(<AppNavigator />);

        verificarRotasExclusivas(['CareConnection']);

    });


    test('deve disponibilizar rotas privadas após criação ou aceitação do vínculo', async () => {

        autenticarUsuario();

        useCare.mockReturnValue({

            ...estadoCareInicial,

            status: 'sem_vinculo'

        });

        const { rerender } = await render(
            <AppNavigator />
        );

        verificarRotasExclusivas(rotasOnboarding);

        configurarVinculo();

        await rerender(<AppNavigator />);

        verificarRotasExclusivas(rotasPrivadas);

    });


    test('deve remover rotas privadas após logout', async () => {

        autenticarUsuario();

        configurarVinculo();

        const { rerender } = await render(
            <AppNavigator />
        );

        verificarRotasExclusivas(rotasPrivadas);

        useAuth.mockReturnValue({
            ...estadoAuthInicial
        });

        useCare.mockReturnValue({
            ...estadoCareInicial
        });

        await rerender(<AppNavigator />);

        verificarRotasExclusivas(rotasPublicas);

    });


    test('deve remover rotas privadas após perda do vínculo', async () => {

        autenticarUsuario();

        configurarVinculo();

        const { rerender } = await render(
            <AppNavigator />
        );

        verificarRotasExclusivas(rotasPrivadas);

        useCare.mockReturnValue({

            ...estadoCareInicial,

            status: 'sem_vinculo'

        });

        await rerender(<AppNavigator />);

        verificarRotasExclusivas(rotasOnboarding);

    });

});