const mongoose = require('mongoose');

const { Schema } = mongoose;

const careHistorySchema = new Schema({

    idosoId: {
        type: Schema.Types.ObjectId,
        ref: 'Idoso',
        required: true,
        immutable: true
    },

    usuarioId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        immutable: true
    },

    usuarioNome: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
        immutable: true
    },

    categoria: {
        type: String,
        required: true,
        enum: [
            'medicamentos',
            'relatorios',
            'contatos',
            'equipe'
        ],
        immutable: true
    },

    acao: {
        type: String,
        required: true,
        enum: [
            'criado',
            'atualizado',
            'excluido',
            'administrado',
            'vinculado',
            'removido'
        ],
        immutable: true
    },

    titulo: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150,
        immutable: true
    },

    descricao: {
        type: String,
        trim: true,
        maxlength: 500,
        default: '',
        immutable: true
    },

    entidadeTipo: {
        type: String,
        required: true,
        enum: [
            'medicamento',
            'relatorio',
            'contato',
            'endereco',
            'cuidador'
        ],
        immutable: true
    },

    entidadeId: {
        type: Schema.Types.ObjectId,
        required: true,
        immutable: true
    },

    chaveEvento: {
        type: String,
        required: true,
        trim: true,
        maxlength: 250,
        immutable: true,
        select: false
    },

    ocorridoEm: {
        type: Date,
        required: true,
        default: Date.now,
        immutable: true
    }

}, {
    collection: 'care_history',

    timestamps: {
        createdAt: true,
        updatedAt: false
    },

    versionKey: false
});

careHistorySchema.index({
    idosoId: 1,
    ocorridoEm: -1,
    _id: -1
});

careHistorySchema.index({
    idosoId: 1,
    categoria: 1,
    ocorridoEm: -1,
    _id: -1
});

careHistorySchema.index({
    idosoId: 1,
    usuarioId: 1,
    ocorridoEm: -1,
    _id: -1
});

careHistorySchema.index(
    {
        idosoId: 1,
        chaveEvento: 1
    },
    {
        unique: true
    }
);

module.exports = mongoose.model(
    'CareHistory',
    careHistorySchema
);