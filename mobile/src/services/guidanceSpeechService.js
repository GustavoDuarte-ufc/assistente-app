import * as Speech from 'expo-speech';

let generation = 0;

export function prepararTextoOrientacao(c) {

    if (!c) return '';

    const parts = [c.titulo, c.resumo];

    for (const b of c.blocos || []) {

        if (b.tipo === 'alerta') {
            parts.push('Atenção');
        }

        if (b.tipo === 'imagem') {
            parts.push(b.textoAlternativo);
        } else {
            parts.push(b.texto, ...(b.itens || []));
        }
    }

    return parts
        .filter(x => typeof x === 'string' && x.trim())
        .map(x =>
            x.trim()
                .replace(/\s+/g, ' ')
                .replace(/[.!?]?$/, '.')
        )
        .join(' ');
}

export async function interromperLeitura() {

    generation++;

    await Speech.stop();
}

export async function iniciarLeitura(
    texto,
    {
        velocidade = 1,
        onInicio,
        onConclusao,
        onErro
    } = {}
) {

    const current = ++generation;

    const fail = e => {

        if (current === generation) {

            generation++;

            onErro?.(e);
        }
    };

    try {

        await Speech.stop();

        if (current !== generation) return;

        let rest = texto.trim();

        if (!rest) {
            throw new Error('Texto vazio');
        }

        const limit = Math.min(
            2000,
            Speech.maxSpeechInputLength || 2000
        );

        const next = () => {

            if (current !== generation) return;

            if (!rest) {

                generation++;

                onConclusao?.();

                return;
            }

            let cut = rest.length <= limit
                ? rest.length
                : rest.lastIndexOf(' ', limit);

            if (cut <= 0) {
                cut = limit;
            }

            const chunk = rest.slice(0, cut);

            rest = rest.slice(cut).trim();

            try {

                Speech.speak(chunk, {

                    language: 'pt-BR',

                    rate: velocidade,

                    onStart: () => {

                        if (current === generation) {
                            onInicio?.();
                        }
                    },

                    onDone: next,

                    onStopped: () => {

                        if (current === generation) {

                            generation++;

                            onConclusao?.();
                        }
                    },

                    onError: fail
                });

            } catch (e) {

                fail(e);
            }
        };

        next();

    } catch (e) {

        fail(e);
    }
}