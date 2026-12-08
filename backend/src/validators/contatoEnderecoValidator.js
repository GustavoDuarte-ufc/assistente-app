
const CATEGORIAS = {
    contato: [
        'familiar',
        'medico',
        'enfermeiro',
        'fisioterapeuta',
        'cuidador',
        'emergencia',
        'outro'
    ],

    endereco: [
        'hospital',
        'clinica',
        'farmacia',
        'laboratorio',
        'residencia',
        'outro'
    ]
};

const ESTADOS = [
    'AC', 'AL', 'AP', 'AM', 'BA',
    'CE', 'DF', 'ES', 'GO', 'MA',
    'MT', 'MS', 'MG', 'PA', 'PB',
    'PR', 'PE', 'PI', 'RJ', 'RN',
    'RS', 'RO', 'RR', 'SC', 'SP',
    'SE', 'TO'
];

function erroValidacao(mensagem) {
    const erro = new Error(mensagem);
    erro.status = 400;

    throw erro;
}

function texto(
    valor,
    campo,
    limite,
    obrigatorio = false
) {
    if (valor === undefined || valor === null) {
        if (obrigatorio) {
            erroValidacao(`${campo} é obrigatório.`);
        }

        return '';
    }

    if (typeof valor !== 'string') {
        erroValidacao(`${campo} inválido.`);
    }

    const resultado = valor.trim();

    if (obrigatorio && !resultado) {
        erroValidacao(`${campo} é obrigatório.`);
    }

    if (resultado.length > limite) {
        erroValidacao(
            `${campo} deve possuir até ${limite} caracteres.`
        );
    }

    return resultado;
}

function validarTelefone(
    valor,
    campo,
    obrigatorio = false
) {
    const resultado = texto(
        valor,
        campo,
        30,
        obrigatorio
    );

    if (!resultado) return '';

    if (!/^\+?[\d\s().-]+$/.test(resultado)) {
        erroValidacao(`${campo} inválido.`);
    }

    const digitos = resultado.replace(/\D/g, '');

    // Permite números curtos de emergência,
    // como 192, 190 e 193.
    if (digitos.length < 3 || digitos.length > 15) {
        erroValidacao(`${campo} inválido.`);
    }

    return resultado;
}

function validarWhatsapp(valor) {
    const resultado = texto(
        valor,
        'WhatsApp',
        30
    );

    if (!resultado) return '';

    if (!/^\+?[\d\s().-]+$/.test(resultado)) {
        erroValidacao('WhatsApp inválido.');
    }

    const digitos = resultado.replace(/\D/g, '');

    if (digitos.length < 10 || digitos.length > 15) {
        erroValidacao('WhatsApp inválido.');
    }

    return resultado;
}

function validarEmail(valor) {
    const resultado = texto(
        valor,
        'E-mail',
        254
    );

    if (!resultado) return '';

    const formato = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formato.test(resultado)) {
        erroValidacao('E-mail inválido.');
    }

    return resultado;
}

function validarCep(valor) {
    const resultado = texto(
        valor,
        'CEP',
        9
    );

    if (!resultado) return '';

    if (!/^\d{5}-?\d{3}$/.test(resultado)) {
        erroValidacao('CEP inválido.');
    }

    const digitos = resultado.replace(/\D/g, '');

    return `${digitos.slice(0, 5)}-${digitos.slice(5)}`;
}

function validarEstado(valor) {
    const resultado = texto(
        valor,
        'Estado',
        2,
        true
    ).toUpperCase();

    if (!ESTADOS.includes(resultado)) {
        erroValidacao('Estado inválido.');
    }

    return resultado;
}

function validarVersao(valor) {
    if (
        !Number.isSafeInteger(valor) ||
        valor < 1
    ) {
        erroValidacao('Versão inválida.');
    }

    return valor;
}

function validarTipo(valor) {
    if (!['contato', 'endereco'].includes(valor)) {
        erroValidacao('Tipo de registro inválido.');
    }

    return valor;
}

function validarRegistro(body) {
    if (
        !body ||
        typeof body !== 'object' ||
        Array.isArray(body)
    ) {
        erroValidacao('Dados inválidos.');
    }

    const tipo = validarTipo(body.tipo);

    const nome = texto(
        body.nome,
        'Nome',
        120,
        true
    );

    const categoria = texto(
        body.categoria,
        'Categoria',
        40,
        true
    );

    if (!CATEGORIAS[tipo].includes(categoria)) {
        erroValidacao(
            'Categoria inválida para este tipo de registro.'
        );
    }

    if (
        body.favorito !== undefined &&
        typeof body.favorito !== 'boolean'
    ) {
        erroValidacao('Favorito deve ser verdadeiro ou falso.');
    }

    const dados = {
        tipo,
        nome,
        categoria,

        observacoes: texto(
            body.observacoes,
            'Observações',
            2000
        ),

        favorito: body.favorito ?? false,

        telefone: '',
        whatsapp: '',
        email: '',
        cep: '',
        rua: '',
        numero: '',
        bairro: '',
        cidade: '',
        estado: '',
        complemento: ''
    };

    if (tipo === 'contato') {

        dados.telefone = validarTelefone(
            body.telefone,
            'Telefone',
            true
        );

        dados.whatsapp = validarWhatsapp(
            body.whatsapp
        );

        dados.email = validarEmail(
            body.email
        );

    } else {

        dados.cep = validarCep(body.cep);

        dados.rua = texto(
            body.rua,
            'Rua',
            200,
            true
        );

        dados.numero = texto(
            body.numero,
            'Número',
            20,
            true
        );

        dados.bairro = texto(
            body.bairro,
            'Bairro',
            100
        );

        dados.cidade = texto(
            body.cidade,
            'Cidade',
            100,
            true
        );

        dados.estado = validarEstado(
            body.estado
        );

        dados.complemento = texto(
            body.complemento,
            'Complemento',
            200
        );
    }

    return dados;
}

module.exports = {
    validarRegistro,
    validarVersao,
    validarTipo
};
