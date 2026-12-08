const mongoose = require('mongoose');

const orientacaoCategoriaSchema = new mongoose.Schema({

    slug: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        match: /^[a-z0-9-]+$/
    },

    nome: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    descricao: {
        type: String,
        required: true,
        trim: true,
        maxlength: 500
    },

    icone: {
        type: String,
        required: true,
        default: 'book-open-variant'
    },

    ordem: {
        type: Number,
        default: 0,
        min: 0
    },

    ativo: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true,
    versionKey: false,
    collection: 'orientacao_categorias'
});

module.exports = mongoose.model(
    'OrientacaoCategoria',
    orientacaoCategoriaSchema
);