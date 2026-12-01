
import React from 'react';

import {
    render,
    screen,
    fireEvent
} from '@testing-library/react-native';

import InvitationCard from
    '../../src/components/InvitationCard';

jest.mock('@expo/vector-icons', () => ({
    Ionicons: () => null
}));

describe('InvitationCard', () => {

    const convite = {
        id: '674000000000000000000001',
        email: 'cuidador@exemplo.com',
        status: 'pendente',
        criadoEm: '2026-11-27T12:00:00.000Z',
        expiraEm: '2026-11-28T12:00:00.000Z',
        aceitoEm: null
    };

    const botaoId = `cancelar-convite-${convite.id}`;

    let onCancelar;

    beforeEach(() => {
        onCancelar = jest.fn();
    });

    test('deve apresentar o email do destinatário', async () => {

        await render(
            <InvitationCard convite={convite} />
        );

        expect(
            screen.getByText(convite.email)
        ).toBeTruthy();
    });

    test('deve apresentar a data de criação', async () => {

        await render(
            <InvitationCard convite={convite} />
        );

        expect(
            screen.getByText(/Enviado em:/)
        ).toBeTruthy();
    });

    test.each([
        ['pendente', 'Pendente'],
        ['aceito', 'Aceito'],
        ['cancelado', 'Cancelado'],
        ['expirado', 'Expirado']
    ])(
        'deve apresentar o status %s',
        async (status, titulo) => {

            await render(
                <InvitationCard
                    convite={{ ...convite, status }}
                />
            );

            expect(
                screen.getByText(titulo)
            ).toBeTruthy();
        }
    );

    test('deve apresentar a data de expiração', async () => {

        await render(
            <InvitationCard convite={convite} />
        );

        expect(
            screen.getByText(/Expira em:/)
        ).toBeTruthy();
    });

    test('deve apresentar a data de aceitação', async () => {

        await render(
            <InvitationCard
                convite={{
                    ...convite,
                    status: 'aceito',
                    aceitoEm: '2026-11-27T14:00:00.000Z'
                }}
            />
        );

        expect(
            screen.getByText(/Aceito em:/)
        ).toBeTruthy();
    });

    test('deve apresentar a data de um convite expirado', async () => {

        await render(
            <InvitationCard
                convite={{
                    ...convite,
                    status: 'expirado'
                }}
            />
        );

        expect(
            screen.getByText(/Expirou em:/)
        ).toBeTruthy();
    });

    test('deve permitir cancelamento pelo administrador', async () => {

        await render(
            <InvitationCard
                convite={convite}
                administrador
                onCancelar={onCancelar}
            />
        );

        await fireEvent.press(
            screen.getByTestId(botaoId)
        );

        expect(onCancelar).toHaveBeenCalledTimes(1);

        expect(onCancelar).toHaveBeenCalledWith(convite);
    });

    test('não deve permitir cancelamento pelo cuidador', async () => {

        await render(
            <InvitationCard
                convite={convite}
                administrador={false}
                onCancelar={onCancelar}
            />
        );

        expect(
            screen.queryByTestId(botaoId)
        ).toBeNull();
    });

    test.each([
        'aceito',
        'cancelado',
        'expirado'
    ])(
        'não deve permitir cancelar convite %s',
        async status => {

            await render(
                <InvitationCard
                    convite={{ ...convite, status }}
                    administrador
                    onCancelar={onCancelar}
                />
            );

            expect(
                screen.queryByTestId(botaoId)
            ).toBeNull();
        }
    );

    test('deve bloquear interação durante cancelamento', async () => {

        await render(
            <InvitationCard
                convite={convite}
                administrador
                cancelando
                onCancelar={onCancelar}
            />
        );

        const botao = screen.getByTestId(botaoId);

        expect(botao).toBeDisabled();

        expect(
            screen.getByText('Cancelando...')
        ).toBeTruthy();

        await fireEvent.press(botao);

        expect(onCancelar).not.toHaveBeenCalled();
    });

    test('deve respeitar o bloqueio externo', async () => {

        await render(
            <InvitationCard
                convite={convite}
                administrador
                desabilitado
                onCancelar={onCancelar}
            />
        );

        const botao = screen.getByTestId(botaoId);

        expect(botao).toBeDisabled();

        await fireEvent.press(botao);

        expect(onCancelar).not.toHaveBeenCalled();
    });

    test('não deve apresentar botão sem callback', async () => {

        await render(
            <InvitationCard
                convite={convite}
                administrador
            />
        );

        expect(
            screen.queryByTestId(botaoId)
        ).toBeNull();
    });

    test('deve tratar status desconhecido', async () => {

        await render(
            <InvitationCard
                convite={{
                    ...convite,
                    status: 'invalido'
                }}
                administrador
                onCancelar={onCancelar}
            />
        );

        expect(
            screen.getByText('Desconhecido')
        ).toBeTruthy();

        expect(
            screen.queryByTestId(botaoId)
        ).toBeNull();
    });

    test('deve tratar data inválida', async () => {

        await render(
            <InvitationCard
                convite={{
                    ...convite,
                    criadoEm: 'data-invalida'
                }}
            />
        );

        expect(
            screen.getByText('Enviado em: Data inválida')
        ).toBeTruthy();
    });

    test('deve tratar data ausente', async () => {

        await render(
            <InvitationCard
                convite={{
                    ...convite,
                    criadoEm: null
                }}
            />
        );

        expect(
            screen.getByText('Enviado em: Não informada')
        ).toBeTruthy();
    });

    test('não deve renderizar sem convite', async () => {

        await render(
            <InvitationCard />
        );

        expect(
            screen.queryByTestId(botaoId)
        ).toBeNull();

        expect(
            screen.queryByText(/Enviado em:/)
        ).toBeNull();
    });
});