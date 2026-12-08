import React from 'react';

import {
    render,
    fireEvent
} from '@testing-library/react-native';

import CareMemberCard from '../../src/components/CareMemberCard';


jest.mock('@expo/vector-icons', () => ({
    MaterialCommunityIcons: () => null
}));


const cuidador = {
    id: '674000000000000000000003',
    nome: 'Pedro Lima',
    papel: 'cuidador',
    souEu: false
};


const administrador = {
    id: '674000000000000000000002',
    nome: 'Ana Souza',
    papel: 'administrador',
    souEu: true
};


describe('CareMemberCard', () => {

    test('deve apresentar o nome do cuidador', async () => {

        const { getByText } = await render(
            <CareMemberCard membro={cuidador} />
        );

        expect(getByText('Pedro Lima')).toBeTruthy();

    });


    test('deve gerar as iniciais do membro', async () => {

        const { getByText } = await render(
            <CareMemberCard membro={cuidador} />
        );

        expect(getByText('PL')).toBeTruthy();

    });


    test('deve apresentar o papel de cuidador', async () => {

        const { getByText } = await render(
            <CareMemberCard membro={cuidador} />
        );

        expect(getByText('Cuidador')).toBeTruthy();

    });


    test('deve apresentar o papel de administrador', async () => {

        const { getByText } = await render(
            <CareMemberCard membro={administrador} />
        );

        expect(getByText('Administrador')).toBeTruthy();

    });


    test('deve identificar o usuário autenticado', async () => {

        const { getByText } = await render(
            <CareMemberCard membro={administrador} />
        );

        expect(getByText('Você')).toBeTruthy();

    });


    test('não deve identificar outro membro como Você', async () => {

        const { queryByText } = await render(
            <CareMemberCard membro={cuidador} />
        );

        expect(queryByText('Você')).toBeNull();

    });


    test('deve apresentar botão de remoção quando permitido', async () => {

        const { getByTestId } = await render(

            <CareMemberCard
                membro={cuidador}
                podeRemover={true}
                onRemover={jest.fn()}
            />

        );

        expect(
            getByTestId(`remover-cuidador-${cuidador.id}`)
        ).toBeTruthy();

    });


    test('não deve apresentar remoção sem permissão', async () => {

        const { queryByTestId } = await render(

            <CareMemberCard
                membro={cuidador}
                podeRemover={false}
                onRemover={jest.fn()}
            />

        );

        expect(
            queryByTestId(`remover-cuidador-${cuidador.id}`)
        ).toBeNull();

    });


    test('não deve permitir remover administrador', async () => {

        const { queryByTestId } = await render(

            <CareMemberCard
                membro={{
                    ...administrador,
                    souEu: false
                }}
                podeRemover={true}
                onRemover={jest.fn()}
            />

        );

        expect(
            queryByTestId(`remover-cuidador-${administrador.id}`)
        ).toBeNull();

    });


    test('não deve permitir remover a si mesmo', async () => {

        const { queryByTestId } = await render(

            <CareMemberCard
                membro={{
                    ...cuidador,
                    souEu: true
                }}
                podeRemover={true}
                onRemover={jest.fn()}
            />

        );

        expect(
            queryByTestId(`remover-cuidador-${cuidador.id}`)
        ).toBeNull();

    });


    test('deve chamar onRemover ao pressionar o botão', async () => {

        const onRemover = jest.fn();

        const { getByTestId } = await render(

            <CareMemberCard
                membro={cuidador}
                podeRemover={true}
                onRemover={onRemover}
            />

        );

        await fireEvent.press(
            getByTestId(`remover-cuidador-${cuidador.id}`)
        );

        expect(onRemover).toHaveBeenCalledTimes(1);

        expect(onRemover).toHaveBeenCalledWith(cuidador);

    });


    test('não deve executar remoção com botão desabilitado', async () => {

        const onRemover = jest.fn();

        const { getByTestId } = await render(

            <CareMemberCard
                membro={cuidador}
                podeRemover={true}
                desabilitado={true}
                onRemover={onRemover}
            />

        );

        await fireEvent.press(
            getByTestId(`remover-cuidador-${cuidador.id}`)
        );

        expect(onRemover).not.toHaveBeenCalled();

    });


    test('não deve executar outra remoção durante carregamento', async () => {

        const onRemover = jest.fn();

        const { getByTestId } = await render(

            <CareMemberCard
                membro={cuidador}
                podeRemover={true}
                removendo={true}
                onRemover={onRemover}
            />

        );

        await fireEvent.press(
            getByTestId(`remover-cuidador-${cuidador.id}`)
        );

        expect(onRemover).not.toHaveBeenCalled();

    });

});