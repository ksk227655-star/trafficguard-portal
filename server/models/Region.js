import mongoose from 'mongoose';

const RegionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Region name is required'],
      unique: true,
      trim: true
    },
    code: {
      type: String,
      required: [true, 'Region code is required'],
      unique: true,
      trim: true,
      uppercase: true
    },
    city: {
      type: String,
      required: [true, 'City or municipality is required'],
      trim: true
    },
    zones: {
      type: [String],
      default: []
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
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

export default mongoose.model('Region', RegionSchema);
