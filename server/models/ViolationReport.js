import mongoose from 'mongoose';

const EvidenceFileSchema = new mongoose.Schema(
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

const TimelineEntrySchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    actorName: { type: String, required: true },
    actorRole: { type: String, required: true },
    note: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now }
  },
  { _id: false }
);

const ViolationReportSchema = new mongoose.Schema(
  {
    reportNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    region: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Region',
      required: [true, 'Region is required']
    },
    assignedOfficer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    violationRule: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ViolationRule',
      required: [true, 'Violation category is required']
    },
    violationType: {
      type: String,
      required: true,
      trim: true
    },
    vehiclePlate: {
      type: String,
      required: [true, 'Vehicle plate number is required'],
      trim: true,
      uppercase: true
    },
    vehicleType: {
      type: String,
      enum: [
        'Car / Sedan',
        'Motorcycle / Two-Wheeler',
        'SUV / Pickup',
        'Commercial Truck',
        'Bus / Transit',
        'Auto / Taxi'
      ],
      default: 'Car / Sedan'
    },
    location: {
      type: String,
      required: [true, 'Incident location is required'],
      trim: true
    },
    incidentDate: {
      type: Date,
      required: [true, 'Incident date and time is required']
    },
    description: {
      type: String,
      required: [true, 'Incident description is required'],
      trim: true,
      maxlength: [1500, 'Description cannot exceed 1500 characters']
    },
    evidenceFiles: {
      type: [EvidenceFileSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one photo or video evidence file is required'
      }
    },
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'info_requested', 'verified', 'rejected'],
      default: 'submitted'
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
    reviewNotes: {
      type: String,
      trim: true,
      default: ''
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: ''
    },
    fine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Fine',
      default: null
    },
    timeline: {
      type: [TimelineEntrySchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

ViolationReportSchema.index({ region: 1, status: 1, createdAt: -1 });
ViolationReportSchema.index({ reportedBy: 1, createdAt: -1 });
ViolationReportSchema.index({ vehiclePlate: 1 });
ViolationReportSchema.index({ assignedOfficer: 1, status: 1 });

export default mongoose.model('ViolationReport', ViolationReportSchema);
