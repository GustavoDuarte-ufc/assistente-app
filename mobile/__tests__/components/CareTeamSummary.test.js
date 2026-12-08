import React from 'react';

import {
    render
} from '@testing-library/react-native';

import CareTeamSummary from '../../src/components/CareTeamSummary';


jest.mock('@expo/vector-icons', () => ({
    MaterialCommunityIcons: () => null
}));


describe('CareTeamSummary', () => {

    test('deve apresentar os títulos do resumo', async () => {

        const { getByText } = await render(

            <CareTeamSummary
                total={3}
                resumo={{
                    administradores: 1,
                    cuidadores: 2
                }}
            />

        );

        expect(getByText('Membros')).toBeTruthy();

        expect(getByText('Admin.')).toBeTruthy();

        expect(getByText('Cuidadores')).toBeTruthy();

    });


    test('deve apresentar as quantidades da equipe', async () => {

        const { getByText } = await render(

            <CareTeamSummary
                total={3}
                resumo={{
                    administradores: 1,
                    cuidadores: 2
                }}
            />

        );

        expect(getByText('3')).toBeTruthy();

        expect(getByText('1')).toBeTruthy();

        expect(getByText('2')).toBeTruthy();

    });


    test('deve apresentar equipe sem cuidadores', async () => {

        const {
            getByText,
            getAllByText
        } = await render(

            <CareTeamSummary
                total={1}
                resumo={{
                    administradores: 1,
                    cuidadores: 0
                }}
            />

        );

        expect(getAllByText('1')).toHaveLength(2);

        expect(getByText('0')).toBeTruthy();

    });


    test('deve atualizar as quantidades após mudança das propriedades', async () => {

        const {
            getByText,
            queryByText,
            rerender
        } = await render(

            <CareTeamSummary
                total={4}
                resumo={{
                    administradores: 1,
                    cuidadores: 3
                }}
            />

        );

        expect(getByText('4')).toBeTruthy();

        await rerender(

            <CareTeamSummary
                total={3}
                resumo={{
                    administradores: 1,
                    cuidadores: 2
                }}
            />

        );

        expect(queryByText('4')).toBeNull();

        expect(getByText('3')).toBeTruthy();

        expect(getByText('2')).toBeTruthy();

    });

});