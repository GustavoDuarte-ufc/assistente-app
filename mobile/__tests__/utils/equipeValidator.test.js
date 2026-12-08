import {
    validarEquipe,
    validarRespostaRemocao,
    confirmarAusenciaCuidador,
    validarPermissaoEquipe
} from '../../src/utils/equipeValidator';

const IDOSO_ID = '674000000000000000000001';
const ADMIN_ID = '674000000000000000000002';
const CUIDADOR_ID = '674000000000000000000003';
const SEGUNDO_CUIDADOR_ID = '674000000000000000000004';

const MENSAGEM_ERRO =
    'Não foi possível confirmar os dados da equipe.';


// DADOS DE TESTE

function criarEquipe() {

    return {
        idosoId: IDOSO_ID,
        total: 3,

        resumo: {
            administradores: 1,
            cuidadores: 2
        },

        cuidadores: [
            {
                id: ADMIN_ID,
                nome: 'Ana Souza',
                papel: 'administrador',
                souEu: true
            },
            {
                id: CUIDADOR_ID,
                nome: 'Pedro Lima',
                papel: 'cuidador',
                souEu: false
            },
            {
                id: SEGUNDO_CUIDADOR_ID,
                nome: 'Carla Santos',
                papel: 'cuidador',
                souEu: false
            }
        ]
    };

}


// FUNÇÃO AUXILIAR

function esperarRejeicao(
    equipe,
    idosoId = IDOSO_ID,
    usuarioId = ADMIN_ID
) {

    expect(() => {
        validarEquipe(equipe, idosoId, usuarioId);
    }).toThrow(MENSAGEM_ERRO);

}


// 1. EQUIPES VÁLIDAS

describe('equipeValidator - Equipes válidas', () => {

    test('deve aceitar uma equipe completa', () => {

        const equipe = criarEquipe();

        expect(
            validarEquipe(equipe, IDOSO_ID, ADMIN_ID)
        ).toEqual(equipe);

    });

    test('deve aceitar equipe formada apenas pelo administrador', () => {

        const equipe = criarEquipe();

        equipe.total = 1;
        equipe.resumo.cuidadores = 0;
        equipe.cuidadores = [equipe.cuidadores[0]];

        expect(
            validarEquipe(equipe, IDOSO_ID, ADMIN_ID)
        ).toEqual(equipe);

    });

    test('deve aceitar equipe consultada por um cuidador', () => {

        const equipe = criarEquipe();

        equipe.cuidadores[0].souEu = false;
        equipe.cuidadores[1].souEu = true;

        expect(
            validarEquipe(equipe, IDOSO_ID, CUIDADOR_ID)
        ).toEqual(equipe);

    });

});


// 2. ESTRUTURA PRINCIPAL

describe('equipeValidator - Estrutura principal', () => {

    test.each([
        [null],
        [undefined],
        [[]],
        ['equipe'],
        [123]
    ])('deve rejeitar resposta inválida: %p', (valor) => {

        esperarRejeicao(valor);

    });

    test('deve rejeitar equipe de outro ambiente', () => {

        const equipe = criarEquipe();

        equipe.idosoId = '674000000000000000000099';

        esperarRejeicao(equipe);

    });

    test('deve rejeitar identificador esperado do idoso inválido', () => {

        esperarRejeicao(
            criarEquipe(),
            'id-invalido',
            ADMIN_ID
        );

    });

    test('deve rejeitar identificador esperado do usuário inválido', () => {

        esperarRejeicao(
            criarEquipe(),
            IDOSO_ID,
            'id-invalido'
        );

    });

    test.each([
        [null],
        [undefined],
        [{}],
        ['cuidadores']
    ])('deve rejeitar lista inválida: %p', (valor) => {

        const equipe = criarEquipe();

        equipe.cuidadores = valor;

        esperarRejeicao(equipe);

    });

    test('deve rejeitar resposta sem resumo', () => {

        const equipe = criarEquipe();

        delete equipe.resumo;

        esperarRejeicao(equipe);

    });

});


// 3. QUANTIDADES E PAPÉIS

describe('equipeValidator - Quantidades e papéis', () => {

    test.each([
        -1,
        1.5,
        '3',
        NaN,
        Infinity
    ])('deve rejeitar total inválido: %p', (valor) => {

        const equipe = criarEquipe();

        equipe.total = valor;

        esperarRejeicao(equipe);

    });

    test('deve rejeitar total diferente da quantidade de membros', () => {

        const equipe = criarEquipe();

        equipe.total = 10;

        esperarRejeicao(equipe);

    });

    test('deve rejeitar resumo incompatível com o total', () => {

        const equipe = criarEquipe();

        equipe.resumo.cuidadores = 10;

        esperarRejeicao(equipe);

    });

    test('deve rejeitar equipe sem administrador', () => {

        const equipe = criarEquipe();

        equipe.resumo.administradores = 0;
        equipe.resumo.cuidadores = 3;
        equipe.cuidadores[0].papel = 'cuidador';

        esperarRejeicao(equipe);

    });

    test('deve rejeitar equipe com dois administradores', () => {

        const equipe = criarEquipe();

        equipe.resumo.administradores = 2;
        equipe.resumo.cuidadores = 1;
        equipe.cuidadores[1].papel = 'administrador';

        esperarRejeicao(equipe);

    });

    test('deve rejeitar papéis incompatíveis com o resumo', () => {

        const equipe = criarEquipe();

        equipe.cuidadores[1].papel = 'administrador';

        esperarRejeicao(equipe);

    });

});


// 4. VALIDAÇÃO DOS MEMBROS

describe('equipeValidator - Membros da equipe', () => {

    test('deve rejeitar membro nulo', () => {

        const equipe = criarEquipe();

        equipe.cuidadores[1] = null;

        esperarRejeicao(equipe);

    });

    test.each([
        null,
        '',
        '123',
        'id-invalido',
        123
    ])('deve rejeitar identificador inválido: %p', (valor) => {

        const equipe = criarEquipe();

        equipe.cuidadores[1].id = valor;

        esperarRejeicao(equipe);

    });

    test.each([
        null,
        '',
        '   ',
        123
    ])('deve rejeitar nome inválido: %p', (valor) => {

        const equipe = criarEquipe();

        equipe.cuidadores[1].nome = valor;

        esperarRejeicao(equipe);

    });

    test('deve rejeitar papel desconhecido', () => {

        const equipe = criarEquipe();

        equipe.cuidadores[1].papel = 'visitante';

        esperarRejeicao(equipe);

    });

    test('deve rejeitar souEu que não seja booleano', () => {

        const equipe = criarEquipe();

        equipe.cuidadores[1].souEu = 'false';

        esperarRejeicao(equipe);

    });

    test('deve rejeitar identificadores duplicados', () => {

        const equipe = criarEquipe();

        equipe.cuidadores[2].id =
            equipe.cuidadores[1].id;

        esperarRejeicao(equipe);

    });

});


// 5. IDENTIDADE DO USUÁRIO

describe('equipeValidator - Identidade do usuário', () => {

    test('deve rejeitar equipe sem usuário identificado', () => {

        const equipe = criarEquipe();

        equipe.cuidadores[0].souEu = false;

        esperarRejeicao(equipe);

    });

    test('deve rejeitar dois membros identificados como usuário atual', () => {

        const equipe = criarEquipe();

        equipe.cuidadores[1].souEu = true;

        esperarRejeicao(equipe);

    });

    test('deve rejeitar identificação atribuída ao membro errado', () => {

        const equipe = criarEquipe();

        equipe.cuidadores[0].souEu = false;
        equipe.cuidadores[1].souEu = true;

        esperarRejeicao(equipe);

    });

    test('deve rejeitar equipe sem o usuário autenticado', () => {

        const equipe = criarEquipe();

        esperarRejeicao(
            equipe,
            IDOSO_ID,
            '674000000000000000000099'
        );

    });

});

describe('equipeValidator - Resposta de remoção', () => {

    const MENSAGEM_ERRO_REMOCAO =
        'Não foi possível confirmar a remoção do cuidador.';


    // FUNÇÕES AUXILIARES

    function criarRespostaRemocao() {

        return {
            mensagem: 'Cuidador removido.',
            cuidador: {
                id: CUIDADOR_ID,
                nome: 'Pedro Lima'
            }
        };

    }

    function esperarRejeicaoRemocao(
        resposta,
        cuidadorId
    ) {

        expect(() => {

            validarRespostaRemocao(
                resposta,
                cuidadorId
            );

        }).toThrow(MENSAGEM_ERRO_REMOCAO);

    }


    // 1. RESPOSTA VÁLIDA

    test('deve aceitar resposta válida de remoção', () => {

        const resposta = criarRespostaRemocao();

        expect(
            validarRespostaRemocao(
                resposta,
                CUIDADOR_ID
            )
        ).toEqual(resposta);

    });


    // 2. IDENTIFICADOR ESPERADO

    test.each([
        [null],
        [undefined],
        [''],
        ['id-invalido'],
        [123]
    ])(
        'deve rejeitar identificador esperado inválido: %p',
        (valor) => {

            esperarRejeicaoRemocao(
                criarRespostaRemocao(),
                valor
            );

        }
    );


    // 3. ESTRUTURA PRINCIPAL

    test.each([
        [null],
        [undefined],
        [[]],
        ['resposta'],
        [123]
    ])(
        'deve rejeitar estrutura de resposta inválida: %p',
        (valor) => {

            esperarRejeicaoRemocao(
                valor,
                CUIDADOR_ID
            );

        }
    );


    // 4. MENSAGEM

    test.each([
        [null],
        [undefined],
        [''],
        ['   '],
        [123]
    ])(
        'deve rejeitar mensagem inválida: %p',
        (valor) => {

            const resposta = criarRespostaRemocao();

            resposta.mensagem = valor;

            esperarRejeicaoRemocao(
                resposta,
                CUIDADOR_ID
            );

        }
    );


    // 5. OBJETO CUIDADOR

    test.each([
        [null],
        [undefined],
        [[]],
        ['cuidador'],
        [123]
    ])(
        'deve rejeitar objeto cuidador inválido: %p',
        (valor) => {

            const resposta = criarRespostaRemocao();

            resposta.cuidador = valor;

            esperarRejeicaoRemocao(
                resposta,
                CUIDADOR_ID
            );

        }
    );


    // 6. IDENTIFICADOR RECEBIDO

    test.each([
        [null],
        [undefined],
        [''],
        ['id-invalido'],
        [123]
    ])(
        'deve rejeitar identificador recebido inválido: %p',
        (valor) => {

            const resposta = criarRespostaRemocao();

            resposta.cuidador.id = valor;

            esperarRejeicaoRemocao(
                resposta,
                CUIDADOR_ID
            );

        }
    );


    // 7. IDENTIDADE DO CUIDADOR

    test('deve rejeitar resposta referente a outro cuidador', () => {

        const resposta = criarRespostaRemocao();

        resposta.cuidador.id = SEGUNDO_CUIDADOR_ID;

        esperarRejeicaoRemocao(
            resposta,
            CUIDADOR_ID
        );

    });


    // 8. NOME DO CUIDADOR

    test.each([
        [null],
        [undefined],
        [''],
        ['   '],
        [123]
    ])(
        'deve rejeitar nome do cuidador inválido: %p',
        (valor) => {

            const resposta = criarRespostaRemocao();

            resposta.cuidador.nome = valor;

            esperarRejeicaoRemocao(
                resposta,
                CUIDADOR_ID
            );

        }
    );

});

describe('equipeValidator - Consistência da remoção', () => {

    const MENSAGEM_ERRO_AUSENCIA =
        'Não foi possível verificar a remoção do cuidador.';


    // FUNÇÕES AUXILIARES

    function criarEquipeParaVerificacao() {

        return {
            idosoId: IDOSO_ID,
            total: 3,

            resumo: {
                administradores: 1,
                cuidadores: 2
            },

            cuidadores: [
                {
                    id: ADMIN_ID,
                    nome: 'Ana Souza',
                    papel: 'administrador',
                    souEu: true
                },
                {
                    id: CUIDADOR_ID,
                    nome: 'Pedro Lima',
                    papel: 'cuidador',
                    souEu: false
                },
                {
                    id: SEGUNDO_CUIDADOR_ID,
                    nome: 'Carla Santos',
                    papel: 'cuidador',
                    souEu: false
                }
            ]
        };

    }

    function esperarRejeicaoAusencia(
        equipe,
        cuidadorId
    ) {

        expect(() => {

            confirmarAusenciaCuidador(
                equipe,
                cuidadorId
            );

        }).toThrow(MENSAGEM_ERRO_AUSENCIA);

    }


    // 1. CUIDADOR AUSENTE

    test('deve confirmar ausência do cuidador removido', () => {

        const equipe = criarEquipeParaVerificacao();

        equipe.cuidadores = equipe.cuidadores.filter(
            membro => membro.id !== CUIDADOR_ID
        );

        equipe.total = 2;
        equipe.resumo.cuidadores = 1;

        expect(
            confirmarAusenciaCuidador(
                equipe,
                CUIDADOR_ID
            )
        ).toBe(true);

    });


    // 2. CUIDADOR PRESENTE

    test('deve retornar false quando o cuidador permanece na equipe', () => {

        const equipe = criarEquipeParaVerificacao();

        expect(
            confirmarAusenciaCuidador(
                equipe,
                CUIDADOR_ID
            )
        ).toBe(false);

    });


    // 3. MAIÚSCULAS E MINÚSCULAS

    test('deve reconhecer identificadores independentemente de maiúsculas e minúsculas', () => {

        const equipe = criarEquipeParaVerificacao();

        const identificador =
            'abcdef1234567890abcdef12';

        equipe.cuidadores[1].id = identificador;

        expect(
            confirmarAusenciaCuidador(
                equipe,
                identificador.toUpperCase()
            )
        ).toBe(false);

    });


    // 4. IDENTIFICADOR SOLICITADO INVÁLIDO

    test.each([
        [null],
        [undefined],
        [''],
        ['id-invalido'],
        [123]
    ])(
        'deve rejeitar identificador solicitado inválido: %p',
        (valor) => {

            esperarRejeicaoAusencia(
                criarEquipeParaVerificacao(),
                valor
            );

        }
    );


    // 5. ESTRUTURA DA EQUIPE INVÁLIDA

    test.each([
        [null],
        [undefined],
        [[]],
        ['equipe'],
        [123]
    ])(
        'deve rejeitar estrutura de equipe inválida: %p',
        (valor) => {

            esperarRejeicaoAusencia(
                valor,
                CUIDADOR_ID
            );

        }
    );


    // 6. LISTA DE CUIDADORES INVÁLIDA

    test.each([
        [null],
        [undefined],
        [{}],
        ['cuidadores']
    ])(
        'deve rejeitar lista de cuidadores inválida: %p',
        (valor) => {

            const equipe =
                criarEquipeParaVerificacao();

            equipe.cuidadores = valor;

            esperarRejeicaoAusencia(
                equipe,
                CUIDADOR_ID
            );

        }
    );


    // 7. ESTRUTURA DO MEMBRO INVÁLIDA

    test.each([
        [null],
        [undefined],
        [[]],
        ['cuidador']
    ])(
        'deve rejeitar estrutura de membro inválida: %p',
        (valor) => {

            const equipe =
                criarEquipeParaVerificacao();

            equipe.cuidadores[0] = valor;

            esperarRejeicaoAusencia(
                equipe,
                CUIDADOR_ID
            );

        }
    );


    // 8. IDENTIFICADOR DO MEMBRO INVÁLIDO

    test.each([
        [null],
        [undefined],
        [''],
        ['id-invalido'],
        [123]
    ])(
        'deve rejeitar identificador de membro inválido: %p',
        (valor) => {

            const equipe =
                criarEquipeParaVerificacao();

            equipe.cuidadores[0].id = valor;

            esperarRejeicaoAusencia(
                equipe,
                CUIDADOR_ID
            );

        }
    );

});

describe('validarPermissaoEquipe', () => {

    const ERRO_PERMISSAO =
        'Não foi possível confirmar as permissões da equipe.';

    const ERRO_INCONSISTENCIA =
        'As permissões da equipe estão inconsistentes.';


    // FUNÇÃO AUXILIAR

    function criarEquipePermissao(
        papel = 'administrador'
    ) {

        return {
            cuidadores: [
                {
                    id: ADMIN_ID,
                    nome: 'Ana Souza',
                    papel,
                    souEu: true
                }
            ]
        };

    }


    // 1. PERMISSÕES CONSISTENTES

    describe('Permissões consistentes', () => {

        test('deve aceitar administrador com permissão administrativa', () => {

            const equipe = criarEquipePermissao(
                'administrador'
            );

            expect(
                validarPermissaoEquipe(equipe, true)
            ).toBe(equipe);

        });


        test('deve aceitar cuidador sem permissão administrativa', () => {

            const equipe = criarEquipePermissao(
                'cuidador'
            );

            expect(
                validarPermissaoEquipe(equipe, false)
            ).toBe(equipe);

        });

    });


    // 2. PERMISSÕES INCONSISTENTES

    describe('Permissões inconsistentes', () => {

        test('deve rejeitar administrador local identificado como cuidador pelo servidor', () => {

            const equipe = criarEquipePermissao(
                'cuidador'
            );

            expect(() => {

                validarPermissaoEquipe(equipe, true);

            }).toThrow(ERRO_INCONSISTENCIA);

        });


        test('deve rejeitar cuidador local identificado como administrador pelo servidor', () => {

            const equipe = criarEquipePermissao(
                'administrador'
            );

            expect(() => {

                validarPermissaoEquipe(equipe, false);

            }).toThrow(ERRO_INCONSISTENCIA);

        });

    });


    // 3. ESTRUTURA INVÁLIDA

    describe('Estrutura inválida da equipe', () => {

        test.each([
            null,
            undefined,
            [],
            'equipe',
            123,
            {}
        ])('deve rejeitar equipe inválida: %p', dados => {

            expect(() => {

                validarPermissaoEquipe(dados, true);

            }).toThrow(ERRO_PERMISSAO);

        });


        test.each([
            null,
            undefined,
            {},
            'cuidadores',
            123
        ])('deve rejeitar lista inválida: %p', cuidadores => {

            const equipe = { cuidadores };

            expect(() => {

                validarPermissaoEquipe(equipe, true);

            }).toThrow(ERRO_PERMISSAO);

        });

    });


    // 4. PERMISSÃO LOCAL INVÁLIDA

    describe('Permissão local inválida', () => {

        test.each([
            null,
            undefined,
            'true',
            'false',
            1,
            0,
            {}
        ])('deve rejeitar permissão inválida: %p', permissao => {

            const equipe = criarEquipePermissao();

            expect(() => {

                validarPermissaoEquipe(
                    equipe,
                    permissao
                );

            }).toThrow(ERRO_PERMISSAO);

        });

    });


    // 5. IDENTIFICAÇÃO DO USUÁRIO

    describe('Identificação do usuário autenticado', () => {

        test('deve rejeitar equipe sem membros', () => {

            const equipe = {
                cuidadores: []
            };

            expect(() => {

                validarPermissaoEquipe(equipe, true);

            }).toThrow(ERRO_PERMISSAO);

        });


        test('deve rejeitar equipe sem usuário identificado', () => {

            const equipe = criarEquipePermissao();

            equipe.cuidadores[0].souEu = false;

            expect(() => {

                validarPermissaoEquipe(equipe, true);

            }).toThrow(ERRO_PERMISSAO);

        });


        test('deve rejeitar equipe com dois usuários identificados', () => {

            const equipe = criarEquipePermissao();

            equipe.cuidadores.push({
                id: CUIDADOR_ID,
                nome: 'Pedro Lima',
                papel: 'cuidador',
                souEu: true
            });

            expect(() => {

                validarPermissaoEquipe(equipe, true);

            }).toThrow(ERRO_PERMISSAO);

        });


        test('deve rejeitar identificação não booleana', () => {

            const equipe = criarEquipePermissao();

            equipe.cuidadores[0].souEu = 'true';

            expect(() => {

                validarPermissaoEquipe(equipe, true);

            }).toThrow(ERRO_PERMISSAO);

        });


        test('deve rejeitar lista contendo apenas membro nulo', () => {

            const equipe = {
                cuidadores: [null]
            };

            expect(() => {

                validarPermissaoEquipe(equipe, true);

            }).toThrow(ERRO_PERMISSAO);

        });

    });


    // 6. PAPÉIS INVÁLIDOS

    describe('Papéis inválidos', () => {

        test.each([
            'visitante',
            'superadmin',
            '',
            null,
            undefined,
            123
        ])('deve rejeitar papel inválido: %p', papel => {

            const equipe = criarEquipePermissao();

            equipe.cuidadores[0].papel = papel;

            expect(() => {

                validarPermissaoEquipe(equipe, true);

            }).toThrow(ERRO_PERMISSAO);

        });

    });

});