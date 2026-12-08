
import * as Clipboard from 'expo-clipboard';
import { Share } from 'react-native';

function validarCodigo(codigo) {
    if (
        typeof codigo !== 'string' ||
        !/^[a-f0-9]{64}$/.test(codigo)
    ) {
        throw new Error('Código de convite inválido.');
    }
}

export async function copiarCodigoConvite(codigo) {

    validarCodigo(codigo);

    const copiado = await Clipboard.setStringAsync(codigo);

    if (!copiado) {
        throw new Error('Não foi possível copiar o código.');
    }

    return true;
}

export function gerarMensagemConvite(convite) {

    validarCodigo(convite?.codigo);

    const expiracao = new Date(convite.expiraEm);

    if (
        !Number.isFinite(expiracao.getTime()) ||
        expiracao.getTime() <= Date.now()
    ) {
        throw new Error('Convite expirado ou inválido.');
    }

    const validade = expiracao.toLocaleString('pt-BR');

    return [
        'Você recebeu um convite para participar de uma equipe de cuidado!',
        '',
        'Para aceitar o convite:',
        '1. Acesse o aplicativo Agenda App.',
        '2. Entre com sua conta cadastrada.',
        '3. Selecione a opção de participar de uma equipe.',
        '4. Informe o código abaixo.',
        '',
        `Código: ${convite.codigo}`,
        '',
        `Válido até: ${validade}`,
        '',
        'Não compartilhe este código com outras pessoas.'
    ].join('\n');
}

export async function compartilharConvite(convite) {

    const mensagem = gerarMensagemConvite(convite);

    return await Share.share({
        title: 'Convite para equipe de cuidado',
        message: mensagem
    });
}
