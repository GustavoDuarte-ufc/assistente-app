import React from 'react';
import { Alert } from 'react-native';

import {
    render,
    screen,
    fireEvent,
    waitFor,
    act,
} from '@testing-library/react-native';

import InvitationSuccessModal
    from '../../src/components/InvitationSuccessModal';

import {
    copiarCodigoConvite,
    compartilharConvite,
} from '../../src/services/conviteShareService';

jest.mock('../../src/services/conviteShareService', () => ({
    copiarCodigoConvite: jest.fn(),
    compartilharConvite: jest.fn(),
}));

const convite = {
    id: 'a'.repeat(24),
    email: 'cuidador@exemplo.com',
    codigo: 'b'.repeat(64),
    status: 'pendente',
    expiraEm: new Date(Date.now() + 86400000).toISOString(),
};

jest.mock('@expo/vector-icons', () => ({
    MaterialCommunityIcons: () => null,
}));

describe('InvitationSuccessModal', () => {
    let onFechar;

    beforeEach(() => {
        jest.clearAllMocks();

        onFechar = jest.fn();

        copiarCodigoConvite.mockResolvedValue(true);
        compartilharConvite.mockResolvedValue({});
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    async function renderizar(props = {}) {
        return await render(
            <InvitationSuccessModal
                visivel={true}
                convite={convite}
                onFechar={onFechar}
                {...props}
            />
        );
    }

    it('deve apresentar os dados do convite', async () => {
        await renderizar();

        expect(
            screen.getByText('Convite criado com sucesso!')
        ).toBeTruthy();

        expect(
            screen.getByTestId('codigo-convite')
        ).toHaveTextContent(convite.codigo);
    });

    it('não deve apresentar conteúdo sem convite', async () => {
        await renderizar({ convite: null });

        expect(
            screen.queryByTestId('codigo-convite')
        ).toBeNull();
    });

    it('deve copiar o código', async () => {
        await renderizar();

        await fireEvent.press(
            screen.getByTestId('copiar-codigo-convite')
        );

        await waitFor(() => {
            expect(copiarCodigoConvite)
                .toHaveBeenCalledWith(convite.codigo);

            expect(
                screen.getByText('Código copiado!')
            ).toBeTruthy();
        });
    });

    it('deve apresentar erro ao copiar', async () => {
        copiarCodigoConvite.mockRejectedValue(
            new Error('Falha')
        );

        await renderizar();

        await fireEvent.press(
            screen.getByTestId('copiar-codigo-convite')
        );

        expect(
            await screen.findByTestId('erro-compartilhamento')
        ).toHaveTextContent(
            'Não foi possível copiar o código.'
        );
    });

    it('deve compartilhar o convite sem fechar o modal', async () => {
        await renderizar();

        await fireEvent.press(
            screen.getByTestId('compartilhar-convite')
        );

        expect(compartilharConvite)
            .toHaveBeenCalledWith(convite);

        expect(onFechar).not.toHaveBeenCalled();

        expect(
            screen.getByTestId('codigo-convite')
        ).toBeTruthy();
    });

    it('deve apresentar erro de compartilhamento', async () => {
        compartilharConvite.mockRejectedValue(
            new Error('Falha')
        );

        await renderizar();

        await fireEvent.press(
            screen.getByTestId('compartilhar-convite')
        );

        expect(
            await screen.findByTestId('erro-compartilhamento')
        ).toHaveTextContent(
            'Não foi possível compartilhar o convite.'
        );
    });

    it('deve solicitar confirmação antes de fechar', async () => {
        const alerta = jest.spyOn(Alert, 'alert')
            .mockImplementation(() => {});

        await renderizar();

        await fireEvent.press(
            screen.getByTestId('concluir-convite')
        );

        expect(alerta).toHaveBeenCalledWith(
            'Concluir convite?',
            expect.any(String),
            expect.any(Array)
        );

        expect(onFechar).not.toHaveBeenCalled();
    });

    it('deve fechar após confirmar', async () => {
        const alerta = jest.spyOn(Alert, 'alert')
            .mockImplementation(() => {});

        await renderizar();

        await fireEvent.press(
            screen.getByTestId('concluir-convite')
        );

        const botoes = alerta.mock.calls[0][2];

        const confirmar = botoes.find(
            botao => botao.text === 'Concluir'
        );

        await act(async () => {
            confirmar.onPress();
        });

        expect(onFechar).toHaveBeenCalledTimes(1);
    });
});