export function validarCodigoConvite(valor) {

    if (typeof valor !== 'string') {
        throw new Error('Código de convite inválido.');
    }

    const codigo = valor.trim().toLowerCase();

    if (!codigo) {
        throw new Error('Informe o código do convite.');
    }

    if (!/^[a-f0-9]{64}$/.test(codigo)) {
        throw new Error(
            'O código do convite deve possuir 64 caracteres hexadecimais.'
        );
    }

    return codigo;
}