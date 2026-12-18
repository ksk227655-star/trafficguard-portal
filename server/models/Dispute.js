import mongoose from 'mongoose';

const DisputeEvidenceSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    mediaType: {
      type: String,
      enum: ['image', 'video'],
      required: true
    },
    size: { type: Number, required: true }
  },
  { _id: false }
);

const DisputeSchema = new mongoose.Schema(
  {
    disputeNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    fine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Fine',
      required: true
    },
    filedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    region: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Region',
      required: true
    },
    reasonCategory: {
      type: String,
      enum: [
        'Incorrect Vehicle Plate',
        'Not at Location / Time',
        'Emergency Exemption',
        'Unclear / Invalid Evidence',
        'Duplicate Citation',
        'Other'
      ],
      required: [true, 'Dispute category is required']
    },
    statement: {
      type: String,
      required: [true, 'A written explanation is required'],
      trim: true,
      maxlength: [1500, 'Statement cannot exceed 1500 characters']
    },
    evidenceFiles: {
      type: [DisputeEvidenceSchema],
      default: []
    },
    status: {
      type: String,
      enum: ['pending', 'under_review', 'approved', 'rejected'],
      default: 'pending'
    },
    refundRequested: {
      type: Boolean,
      default: false
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    reviewedAt: {
      type: Date,
      default: null
    },
    resolutionNotes: {
      type: String,
      trim: true,
      default: ''
    },
    refundIssued: {
      type: Boolean,
      default: false
    },
    refundAmount: {
      type: Number,
      default: 0
    },
    refundTransactionId: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

DisputeSchema.index({ fine: 1 });
DisputeSchema.index({ filedBy: 1, createdAt: -1 });
DisputeSchema.index({ region: 1, status: 1, createdAt: -1 });

export default mongoose.model('Dispute', DisputeSchema);
