const mongoose = require('mongoose');

const conviteSchema = new mongoose.Schema({
    idosoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Idoso',
        required: true
    },

    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },

    tokenHash: {
        type: String,
        required: true,
        unique: true,
        select: false
    },

    criadoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    status: {
        type: String,
        enum: ['pendente', 'aceito', 'cancelado'],
        default: 'pendente'
    },

    expiraEm: {
        type: Date,
        required: true
    },

    aceitoPor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },

    aceitoEm: {
        type: Date,
        default: null
    }

}, {
    timestamps: true,
    collection: 'convites'
});

conviteSchema.index({
    idosoId: 1,
    email: 1,
    status: 1
});

module.exports = mongoose.model('Convite', conviteSchema);