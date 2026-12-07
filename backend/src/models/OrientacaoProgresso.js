const mongoose = require('mongoose');

const orientacaoProgressoSchema = new mongoose.Schema({

    usuarioId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    conteudoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'OrientacaoConteudo',
        required: true
    },

    favorito: {
        type: Boolean,
        default: false
    },

    visualizado: {
        type: Boolean,
        default: false
    },

    concluido: {
        type: Boolean,
        default: false
    },

    progressoPercentual: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },

    ultimaVisualizacaoEm: {
        type: Date,
        default: null
    }

}, {
    timestamps: true,
    versionKey: false,
    collection: 'orientacao_progresso'
});

orientacaoProgressoSchema.index(
    {
        usuarioId: 1,
        conteudoId: 1
    },
    {
        unique: true
    }
);

orientacaoProgressoSchema.index({
    usuarioId: 1,
    favorito: 1
});

module.exports = mongoose.model(
    'OrientacaoProgresso',
    orientacaoProgressoSchema
);