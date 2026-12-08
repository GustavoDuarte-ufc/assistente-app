
const mongoose = require('mongoose');

const CATEGORIAS = {
    contato: [
        'familiar',
        'medico',
        'enfermeiro',
        'fisioterapeuta',
        'cuidador',
        'emergencia',
        'outro'
    ],

    endereco: [
        'hospital',
        'clinica',
        'farmacia',
        'laboratorio',
        'residencia',
        'outro'
    ]
};

const contatoEnderecoSchema = new mongoose.Schema({

    idosoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Idoso',
        required: true,
        immutable: true
    },

    tipo: {
        type: String,
        enum: ['contato', 'endereco'],
        required: true,
        immutable: true
    },

    nome: {
        type: String,
        required: true,
        trim: true,
        maxlength: 120
    },

    categoria: {
        type: String,
        required: true,

        validate: {
            validator: function (valor) {
                return CATEGORIAS[this.tipo]?.includes(valor);
            },

            message: 'Categoria inválida.'
        }
    },

    telefone: {
        type: String,
        default: '',
        maxlength: 30
    },

    whatsapp: {
        type: String,
        default: '',
        maxlength: 30
    },

    email: {
        type: String,
        default: '',
        maxlength: 254
    },

    cep: {
        type: String,
        default: '',
        maxlength: 9
    },

    rua: {
        type: String,
        default: '',
        maxlength: 200
    },

    numero: {
        type: String,
        default: '',
        maxlength: 20
    },

    bairro: {
        type: String,
        default: '',
        maxlength: 100
    },

    cidade: {
        type: String,
        default: '',
        maxlength: 100
    },

    estado: {
        type: String,
        default: '',
        maxlength: 2
    },

    complemento: {
        type: String,
        default: '',
        maxlength: 200
    },

    observacoes: {
        type: String,
        default: '',
        maxlength: 2000
    },

    favorito: {
        type: Boolean,
        default: false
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
    }

}, {
    timestamps: true,
    versionKey: false,
    collection: 'contatos_enderecos'
});

contatoEnderecoSchema.index({
    idosoId: 1,
    excluidoEm: 1,
    tipo: 1,
    favorito: -1,
    nome: 1
});

contatoEnderecoSchema.index({
    idosoId: 1,
    updatedAt: 1
});

module.exports = mongoose.model(
    'ContatoEndereco',
    contatoEnderecoSchema
);
