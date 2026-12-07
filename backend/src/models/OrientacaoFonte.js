const mongoose = require('mongoose');

const orientacaoFonteSchema = new mongoose.Schema({

    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[a-z0-9-]+$/
    },

    titulo: {
        type: String,
        required: true,
        trim: true,
        maxlength: 300
    },

    instituicao: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },

    autores: [{
        type: String,
        trim: true,
        maxlength: 200
    }],

    tipo: {
        type: String,
        enum: [
            'pdf',
            'video',
            'site',
            'curso',
            'pictograma'
        ],
        required: true
    },

    url: {
        type: String,
        required: true,
        match: /^https?:\/\/\S+$/
    },

    ano: {
        type: Number,
        default: null
    },

    licenca: {
        type: String,
        default: 'Não verificada'
    },

    credito: {
        type: String,
        default: ''
    },

    usoAutorizado: {
        type: String,
        enum: [
            'pendente',
            'somente-link',
            'reproducao-autorizada'
        ],
        default: 'pendente'
    },

    verificadoEm: {
        type: Date,
        default: null
    },

    ativo: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true,
    versionKey: false,
    collection: 'orientacao_fontes'
});

module.exports = mongoose.model(
    'OrientacaoFonte',
    orientacaoFonteSchema
);