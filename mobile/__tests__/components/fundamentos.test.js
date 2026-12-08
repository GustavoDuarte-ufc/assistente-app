import React, { useState } from 'react';

import {
  View,
  Text,
  Button,
  TextInput
} from 'react-native';

import {
  render,
  screen,
  fireEvent,
  userEvent
} from '@testing-library/react-native';

function Saudacao({ nome }) {

  return (
    <View>
      <Text>Olá, {nome}!</Text>
    </View>
  );

}


describe('Fundamentos de testes de interface', () => {

  test('Deve renderizar uma saudação', async () => {

    await render(<Saudacao nome="Usuário" />);

    expect(
      screen.getByText('Olá, Usuário!')
    ).toBeTruthy();

  });

});

function Contador() {

  const [contador, setContador] = useState(0);

  return (
    <View>

      <Text>Contador: {contador}</Text>

      <Button
        title="Incrementar"
        onPress={() => {
          setContador(valor => valor + 1);
        }}
      />

    </View>
  );
}

describe('Eventos e estados', () => {

  test('Deve iniciar o contador em zero', async () => {

    await render(<Contador />);

    expect(
      screen.getByText('Contador: 0')
    ).toBeOnTheScreen();

  });


  test('Deve incrementar ao pressionar o botão', async () => {

    await render(<Contador />);

    const botao = screen.getByRole('button', {
      name: 'Incrementar'
    });

    await fireEvent.press(botao);

    expect(
      screen.getByText('Contador: 1')
    ).toBeOnTheScreen();

  });

  function Formulario() {

    const [nome, setNome] = useState('');

    return (
        <View>

        <TextInput
            placeholder="Digite seu nome"
            value={nome}
            onChangeText={setNome}
        />

        <Text>Nome: {nome}</Text>

        </View>
    );
    }

    function Formulario() {

    const [nome, setNome] = useState('');

    return (
        <View>

        <TextInput
            placeholder="Digite seu nome"
            value={nome}
            onChangeText={setNome}
        />

        <Text>Nome: {nome}</Text>

        </View>
    );

    
    }

    test('Deve atualizar o nome ao preencher o campo', async () => {

    await render(<Formulario />);

    const campo = screen.getByPlaceholderText(
        'Digite seu nome'
    );

    await fireEvent.changeText(campo, 'Usuário teste');

    expect(
        screen.getByText('Nome: Usuário teste')
    ).toBeOnTheScreen();

    });

    test('Deve incrementar utilizando userEvent', async () => {

        const usuario = userEvent.setup();

        await render(<Contador />);

        await usuario.press(
            screen.getByRole('button', {
            name: 'Incrementar'
            })
        );

        expect(
            screen.getByText('Contador: 1')
        ).toBeOnTheScreen();

        });
});

