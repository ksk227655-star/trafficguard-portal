import mongoose from 'mongoose';

const ViolationRuleSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Rule code is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    title: {
      type: String,
      required: [true, 'Violation title is required'],
      trim: true
    },
    category: {
      type: String,
      enum: [
        'Signal & Signage',
        'Speeding',
        'Safety Gear',
        'Parking & Obstruction',
        'Reckless Driving',
        'Documentation'
      ],
      required: true
    },
    baseFine: {
      type: Number,
      required: [true, 'Base fine amount is required'],
      min: [0, 'Fine amount cannot be negative']
    },
    demeritPoints: {
      type: Number,
      default: 1,
      min: 0,
      max: 12
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model('ViolationRule', ViolationRuleSchema);
