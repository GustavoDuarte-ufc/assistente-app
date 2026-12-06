const mongoose = require('mongoose');

const CATEGORIAS = [
    'general',
    'feeding',
    'hydration',
    'mobility',
    'positioning',
    'sleep',
    'elimination',
    'skin_hygiene',
    'medication',
    'vital_signs',
    'incident',
    'other'
];

const observacaoSchema = new mongoose.Schema({

    category: {
        type: String,
        enum: CATEGORIAS,
        required: true
    },

    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000
    },

    reported_time: {
        type: String,
        default: null,
        maxlength: 100
    },

    evidence_text: {
        type: String,
        default: '',
        maxlength: 2000
    }

}, {
    _id: false
});

const relatorioSchema = new mongoose.Schema({

    clientId: {
        type: String,
        required: true,
        immutable: true
    },

    idosoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Idoso',
        required: true,
        immutable: true
    },

    criadoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        immutable: true
    },

    atualizadoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    source: {
        type: String,
        enum: ['audio', 'text', 'manual'],
        required: true
    },

    content: {
        type: String,
        default: '',
        maxlength: 30000
    },

    dataReferencia: {
        type: String,
        required: true,
        match: /^\d{4}-\d{2}-\d{2}$/
    },

    observations: {
        type: [observacaoSchema],
        required: true
    },

    missing_information: {
        type: [String],
        default: []
    },

    revisadoEm: {
        type: Date,
        required: true
    },

    versao: {
        type: Number,
        default: 1,
        min: 1
    },

    excluidoEm: {
        type: Date,
        default: null
    },

    excluidoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },

    hashCriacao: {
        type: String,
        required: true,
        immutable: true,
        select: false
    }

}, {
    timestamps: true,
    versionKey: false,
    collection: 'relatorios'
});

relatorioSchema.index(
    {
        idosoId: 1,
        clientId: 1
    },
    {
        unique: true
    }
);

relatorioSchema.index({
    idosoId: 1,
    excluidoEm: 1,
    dataReferencia: -1
});

module.exports = mongoose.model(
    'Relatorio',
    relatorioSchema
);