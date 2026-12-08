const mongoose = require('mongoose');

const blocoSchema = new mongoose.Schema({

    tipo: {
        type: String,
        enum: [
            'titulo',
            'paragrafo',
            'lista',
            'passo',
            'alerta',
            'imagem'
        ],
        required: true
    },

    texto: {
        type: String,
        default: '',
        maxlength: 10000
    },

    itens: [{
        type: String,
        maxlength: 2000
    }],

    imagemUrl: {
        type: String,
        default: ''
    },

    textoAlternativo: {
        type: String,
        default: ''
    },

    credito: {
        type: String,
        default: ''
    },

    fonteImagemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'OrientacaoFonte',
        default: null
    }

}, {
    _id: false
});

const referenciaSchema = new mongoose.Schema({

    fonteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'OrientacaoFonte',
        required: true
    },

    paginas: [{
        type: Number,
        min: 1
    }],

    secao: {
        type: String,
        default: ''
    }

}, {
    _id: false
});

const orientacaoConteudoSchema = new mongoose.Schema({

    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[a-z0-9-]+$/
    },

    categoriaId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'OrientacaoCategoria',
        required: true,
        index: true
    },

    titulo: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200
    },

    resumo: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000
    },

    tipo: {
        type: String,
        enum: [
            'artigo',
            'video',
            'ilustrado',
            'curso'
        ],
        required: true
    },

    blocos: {
        type: [blocoSchema],
        default: []
    },

    referencias: {
        type: [referenciaSchema],
        default: []
    },

    urlExterna: {
        type: String,
        default: ''
    },

    palavrasChave: [{
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 100
    }],

    tempoLeituraMinutos: {
        type: Number,
        default: 0,
        min: 0
    },

    duracaoSegundos: {
        type: Number,
        default: 0,
        min: 0
    },

    disponivelOffline: {
        type: Boolean,
        default: true
    },

    destaque: {
        type: Boolean,
        default: false
    },

    status: {
        type: String,
        enum: [
            'rascunho',
            'em_revisao',
            'publicado',
            'arquivado'
        ],
        default: 'rascunho',
        index: true
    },

    revisadoPor: {
        type: String,
        default: ''
    },

    revisadoEm: {
        type: Date,
        default: null
    },

    publicadoEm: {
        type: Date,
        default: null
    },

    versao: {
        type: Number,
        default: 1,
        min: 1
    }

}, {
    timestamps: true,
    versionKey: false,
    collection: 'orientacao_conteudos'
});

orientacaoConteudoSchema.index({
    status: 1,
    categoriaId: 1,
    tipo: 1,
    publicadoEm: -1
});

orientacaoConteudoSchema.index({
    status: 1,
    updatedAt: 1
});

module.exports = mongoose.model(
    'OrientacaoConteudo',
    orientacaoConteudoSchema
);