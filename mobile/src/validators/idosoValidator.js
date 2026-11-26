export function formatarDataNascimento(valor) {
    const numeros = valor
        .replace(/\D/g, '')
        .slice(0, 8);

    return numeros
        .replace(/^(\d{2})(\d)/, '$1/$2')
        .replace(/^(\d{2}\/\d{2})(\d)/, '$1/$2');
}

export function validarIdoso(dados) {
    const nome = dados.nome.trim();
    const observacoes = dados.observacoes.trim();

    if (!nome) {
        throw new Error('Informe o nome completo.');
    }

    if (nome.length > 150) {
        throw new Error(
            'O nome deve possuir até 150 caracteres.'
        );
    }

    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(
        dados.dataNascimento
    )) {
        throw new Error(
            'Informe a data no formato DD/MM/AAAA.'
        );
    }

    const [dia, mes, ano] = dados.dataNascimento.split('/');

    const dataISO = `${ano}-${mes}-${dia}`;

    const nascimento = new Date(
        `${dataISO}T00:00:00.000Z`
    );

    if (
        Number(ano) < 1 ||
        Number.isNaN(nascimento.getTime()) ||
        nascimento.toISOString().slice(0, 10) !== dataISO
    ) {
        throw new Error('Data de nascimento inválida.');
    }

    const hoje = new Date();

    const hojeISO = [
        hoje.getFullYear(),
        String(hoje.getMonth() + 1).padStart(2, '0'),
        String(hoje.getDate()).padStart(2, '0')
    ].join('-');

    if (dataISO > hojeISO) {
        throw new Error(
            'A data de nascimento não pode ser futura.'
        );
    }

    if (observacoes.length > 1000) {
        throw new Error(
            'As observações devem possuir até 1000 caracteres.'
        );
    }

    return {
        nome,
        dataNascimento: dataISO,
        observacoes
    };
}