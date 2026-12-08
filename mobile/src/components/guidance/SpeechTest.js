import React from 'react';

import SpeechPlayer from './SpeechPlayer';

export default function SpeechTest() {

    return (

        <SpeechPlayer

            conteudo={{

                id: 'teste-leitura',

                titulo: 'Teste de acessibilidade',

                resumo: 'Teste de leitura em voz alta.',

                blocos: [

                    {
                        tipo: 'paragrafo',
                        texto: 'Bem-vindo à central de orientações.'
                    },

                    {
                        tipo: 'lista',
                        itens: [
                            'Primeiro item de teste.',
                            'Segundo item de teste.'
                        ]
                    },

                    {
                        tipo: 'alerta',
                        texto: 'Esta é uma mensagem de teste.'
                    }

                ]
            }}

        />

    );
}