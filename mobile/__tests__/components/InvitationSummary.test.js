
import React from 'react';

import {
    render,
    screen
} from '@testing-library/react-native';

import InvitationSummary from
    '../../src/components/InvitationSummary';

jest.mock('@expo/vector-icons', () => ({
    Ionicons: () => null
}));

describe('InvitationSummary', () => {

    const resumo = {
        pendentes: 2,
        aceitos: 5,
        cancelados: 1,
        expirados: 3
    };

    test('deve apresentar o título', async () => {

        await render(
            <InvitationSummary resumo={resumo} />
        );

        expect(
            screen.getByText('Resumo dos convites')
        ).toBeTruthy();
    });

    test.each([
        ['pendentes', 'Pendentes', 2],
        ['aceitos', 'Aceitos', 5],
        ['cancelados', 'Cancelados', 1],
        ['expirados', 'Expirados', 3]
    ])(
        'deve apresentar a categoria %s',
        async (chave, titulo, quantidade) => {

            await render(
                <InvitationSummary resumo={resumo} />
            );

            expect(
                screen.getByTestId(`resumo-${chave}`)
            ).toBeTruthy();

            expect(
                screen.getByLabelText(
                    `${titulo}: ${quantidade}`
                )
            ).toBeTruthy();

            expect(
                screen.getByText(String(quantidade))
            ).toBeTruthy();
        }
    );

    test('deve apresentar categorias com valor zero', async () => {

        await render(
            <InvitationSummary
                resumo={{
                    pendentes: 0,
                    aceitos: 0,
                    cancelados: 0,
                    expirados: 0
                }}
            />
        );

        expect(
            screen.getAllByText('0')
        ).toHaveLength(4);
    });

    test('não deve renderizar sem resumo', async () => {

        await render(
            <InvitationSummary />
        );

        expect(
            screen.queryByText('Resumo dos convites')
        ).toBeNull();
    });
});