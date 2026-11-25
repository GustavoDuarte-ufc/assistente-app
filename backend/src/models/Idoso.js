const mongoose = require('mongoose');

const idosoSchema = new mongoose.Schema(
    {
        nome: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        dataNascimento: {
            type: Date,
            required: true,
            validate: {
                validator: function (valor) {
                    return valor <= new Date();
                },
                message: 'A data de nascimento não pode ser futura.'
            }
        },

        observacoes: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ''
        },

        criadoPor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            immutable: true
        }
    },
    {
        timestamps: true,
        collection: 'idosos'
    }
);

module.exports = mongoose.model('Idoso', idosoSchema);