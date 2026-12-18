import mongoose from 'mongoose';

const FineSchema = new mongoose.Schema(
  {
    fineNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    report: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ViolationReport',
      default: null
    },
    region: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Region',
      required: true
    },
    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    offender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    vehiclePlate: {
      type: String,
      required: [true, 'Vehicle plate number is required'],
      trim: true,
      uppercase: true
    },
    violationRule: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ViolationRule',
      default: null
    },
    violationTitle: {
      type: String,
      required: true,
      trim: true
    },
    amount: {
      type: Number,
      required: [true, 'Fine amount is required'],
      min: [1, 'Fine amount must be greater than zero']
    },
    demeritPoints: {
      type: Number,
      default: 0,
      min: 0
    },
    dueDate: {
      type: Date,
      required: true
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: ['unpaid', 'paid', 'disputed', 'refunded', 'cancelled'],
      default: 'unpaid'
    },
    payment: {
      method: {
        type: String,
        enum: ['card', 'upi', 'netbanking', null],
        default: null
      },
      transactionId: { type: String, default: '' },
      paidAt: { type: Date, default: null },
      paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      payerName: { type: String, default: '' },
      last4: { type: String, default: '' },
      lateFeePaid: { type: Number, default: 0 },
      paidAmount: { type: Number, default: 0 }
    },
    refund: {
      refundId: { type: String, default: '' },
      amount: { type: Number, default: 0 },
      refundedAt: { type: Date, default: null },
      reason: { type: String, default: '' }
    }
  },
  {
    timestamps: true
  }
);

FineSchema.index({ vehiclePlate: 1, status: 1 });
FineSchema.index({ offender: 1, status: 1 });
FineSchema.index({ region: 1, status: 1, createdAt: -1 });

export default mongoose.model('Fine', FineSchema);
