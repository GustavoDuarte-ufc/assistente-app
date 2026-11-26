const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254
  },

  senha: {
    type: String,
    required: true,
    select: false
  }, 

  idosoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Idoso',
    default: null,
    index: true
  },

  papel: {
      type: String,
      enum: ['administrador', 'cuidador'],
      default: null
  }

}, {
  timestamps: true
});

const User = mongoose.model('User', userSchema);

module.exports = User;
