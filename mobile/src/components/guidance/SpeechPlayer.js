import React, {
    useState,
    useRef,
    useCallback
} from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    AppState
} from 'react-native';

import {
    useFocusEffect
} from '@react-navigation/native';

import {
    prepararTextoOrientacao,
    iniciarLeitura,
    interromperLeitura
} from '../../services/guidanceSpeechService';

export default function SpeechPlayer({ conteudo }) {

    const [rate, setRate] = useState(1);

    const [status, setStatus] = useState(
        'Pronto para ouvir'
    );

    const [busy, setBusy] = useState(false);

    const active = useRef(false);

    const operation = useRef(0);

    const lock = useRef(false);

    const stop = useCallback(async () => {

        const id = ++operation.current;

        lock.current = true;

        try {

            await interromperLeitura();

            if (
                active.current &&
                id === operation.current
            ) {

                setStatus('Pronto para ouvir');
            }

        } catch {

            if (
                active.current &&
                id === operation.current
            ) {

                setStatus(
                    'Não foi possível interromper a leitura.'
                );
            }

        } finally {

            if (id === operation.current) {

                lock.current = false;

                if (active.current) {
                    setBusy(false);
                }
            }
        }

    }, []);

    useFocusEffect(

        useCallback(() => {

            active.current = true;

            lock.current = false;

            setBusy(false);

            setStatus('Pronto para ouvir');

            const sub = AppState.addEventListener(

                'change',

                s => {

                    if (s !== 'active') {
                        stop();
                    }
                }
            );

            return () => {

                active.current = false;

                operation.current++;

                sub.remove();

                interromperLeitura().catch(() => {});
            };

        }, [stop])
    );

    function play() {

        if (!active.current || lock.current) {
            return;
        }

        lock.current = true;

        setBusy(true);

        setStatus('Preparando leitura');

        const id = ++operation.current;

        const valid = () =>

            active.current &&
            id === operation.current;

        const finish = message => {

            if (valid()) {

                lock.current = false;

                setBusy(false);

                setStatus(message);
            }
        };

        iniciarLeitura(

            prepararTextoOrientacao(conteudo),

            {
                velocidade: rate,

                onInicio: () => {

                    if (valid()) {
                        setStatus('Reproduzindo');
                    }
                },

                onConclusao: () =>
                    finish('Leitura concluída'),

                onErro: () =>
                    finish(
                        'Falha na leitura. Confira as vozes instaladas.'
                    )
            }
        );
    }

    return (

        <View style={s.card}>

            <Text
                accessibilityRole="header"
                style={s.title}
            >
                Ouvir orientação
            </Text>

            <Text
                accessibilityLiveRegion="polite"
                style={s.text}
            >
                {status}
            </Text>

            <View style={s.row}>

                <TouchableOpacity

                    accessibilityRole="button"

                    accessibilityState={{
                        disabled: busy
                    }}

                    disabled={busy}

                    onPress={play}

                    style={[
                        s.button,
                        s.primary,
                        busy && s.disabled
                    ]}

                >

                    <Text style={s.white}>
                        Ouvir
                    </Text>

                </TouchableOpacity>

                <TouchableOpacity

                    accessibilityRole="button"

                    accessibilityState={{
                        disabled: !busy
                    }}

                    disabled={!busy}

                    onPress={stop}

                    style={[
                        s.button,
                        !busy && s.disabled
                    ]}

                >

                    <Text style={s.text}>
                        Parar
                    </Text>

                </TouchableOpacity>

            </View>

            <Text style={s.text}>
                Velocidade da leitura
            </Text>

            <View style={s.row}>

                {[0.75, 1, 1.25, 1.5].map(v => (

                    <TouchableOpacity

                        key={v}

                        accessibilityRole="radio"

                        accessibilityState={{
                            checked: rate === v,
                            disabled: busy
                        }}

                        disabled={busy}

                        onPress={() => setRate(v)}

                        style={[
                            s.button,
                            rate === v && s.selected
                        ]}

                    >

                        <Text style={s.text}>

                            {String(v).replace('.', ',')}x

                        </Text>

                    </TouchableOpacity>

                ))}

            </View>

            <Text style={s.text}>

                Pare a leitura para alterar a velocidade.
                A reprodução recomeça do início.

            </Text>

        </View>
    );
}

const s = StyleSheet.create({

    card: {

        backgroundColor: '#FFFFFF',

        borderRadius: 18,

        padding: 16,

        gap: 12
    },

    title: {

        fontSize: 19,

        fontWeight: '700',

        color: '#183B32'
    },

    text: {

        fontSize: 15,

        color: '#183B32'
    },

    row: {

        flexDirection: 'row',

        flexWrap: 'wrap',

        gap: 8
    },

    button: {

        minHeight: 48,

        minWidth: 60,

        flexGrow: 1,

        padding: 12,

        alignItems: 'center',

        justifyContent: 'center',

        backgroundColor: '#E5F1EB',

        borderRadius: 12
    },

    primary: {

        backgroundColor: '#205B4E'
    },

    white: {

        color: '#FFFFFF',

        fontWeight: '700',

        fontSize: 16
    },

    selected: {

        borderWidth: 2,

        borderColor: '#205B4E'
    },

    disabled: {

        opacity: 0.5
    }
});