import React from 'react';

import {
    render,
    screen,
    fireEvent,
} from '@testing-library/react-native';

import CreateInvitationModal
    from '../../src/components/CreateInvitationModal';

jest.mock('@expo/vector-icons', () => ({
    MaterialCommunityIcons: () => null,
}));    

describe('CreateInvitationModal', () => {
    let onCriar;
    let onFechar;

    beforeEach(() => {
        onCriar = jest.fn();
        onFechar = jest.fn();
    });

    async function renderizar(props = {}) {
        return await render(
            <CreateInvitationModal
                visivel={true}
                criando={false}
                erro={null}
                onCriar={onCriar}
                onFechar={onFechar}
                {...props}
            />
        );
    }

    it('deve apresentar o formulário', async () => {
        await renderizar();

        expect(
            screen.getByTestId('email-convite')
        ).toBeTruthy();

        expect(
            screen.getByTestId('confirmar-criacao-convite')
        ).toBeTruthy();
    });

    it('deve permitir informar o e-mail', async () => {
        await renderizar();

        await fireEvent.changeText(
            screen.getByTestId('email-convite'),
            'cuidador@exemplo.com'
        );

        expect(
            screen.getByTestId('email-convite')
        ).toHaveDisplayValue('cuidador@exemplo.com');
    });

    it('deve enviar o e-mail informado', async () => {
        await renderizar();

        await fireEvent.changeText(
            screen.getByTestId('email-convite'),
            'cuidador@exemplo.com'
        );

        await fireEvent.press(
            screen.getByTestId('confirmar-criacao-convite')
        );

        expect(onCriar).toHaveBeenCalledWith(
            'cuidador@exemplo.com'
        );
    });

    it('deve permitir cancelar o formulário', async () => {
        await renderizar();

        await fireEvent.press(
            screen.getByTestId('cancelar-formulario-convite')
        );

        expect(onFechar).toHaveBeenCalledTimes(1);
    });

    it('deve apresentar mensagens de erro', async () => {
        await renderizar({
            erro: 'Informe um e-mail válido.',
        });

        expect(
            screen.getByTestId('erro-criacao-convite')
        ).toHaveTextContent('Informe um e-mail válido.');
    });

    it('deve desabilitar o envio durante a criação', async () => {
        await renderizar({ criando: true });

        expect(
            screen.getByTestId('confirmar-criacao-convite')
        ).toBeDisabled();
    });

    it('deve impedir cancelamento durante a criação', async () => {
        await renderizar({ criando: true });

        await fireEvent.press(
            screen.getByTestId('cancelar-formulario-convite')
        );

        expect(onFechar).not.toHaveBeenCalled();
    });

    it('deve impedir novo envio durante a criação', async () => {
        await renderizar({ criando: true });

        await fireEvent.press(
            screen.getByTestId('confirmar-criacao-convite')
        );

        expect(onCriar).not.toHaveBeenCalled();
    });
});