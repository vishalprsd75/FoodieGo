const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  method: { type: String, enum: ['cod', 'online'], required: true },
  status: { type: String, enum: ['pending', 'completed', 'paid', 'failed', 'refunded'], default: 'pending' },
  transactionId: { type: String, default: '' },
  paidAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);

