import mongoose from 'mongoose';

const auditRecordSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true
  },
  electricityKwh: {
    type: Number,
    required: true,
    min: 0
  },
  commuteKm: {
    type: Number,
    required: true,
    min: 0
  },
  transportMode: {
    type: String,
    required: true,
    enum: ['car', 'bike', 'bus', 'metro']
  },
  cookingFuelType: {
    type: String,
    enum: ['lpg', 'png', 'electric'],
    default: 'lpg'
  },
  cylinderDays: {
    type: Number,
    default: 0,
    min: 0
  },
  pngScm: {
    type: Number,
    default: 0,
    min: 0
  },
  emissions: {
    energyCo2: { type: Number, required: true },
    commuteCo2: { type: Number, required: true },
    lpgCo2: { type: Number, required: true },
    totalMonthlyKg: { type: Number, required: true },
    annualTonnes: { type: Number, required: true }
  },
  highestContributor: {
    type: String,
    required: true,
    enum: ['Electricity', 'Commute', 'LPG', 'Cooking Fuel']
  },
  aiRecommendations: {
    type: [String],
    validate: {
      validator: (arr) => Array.isArray(arr) && arr.length >= 3 && arr.length <= 6,
      message: 'aiRecommendations must contain between 3 and 6 tips'
    },
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const AuditRecord = mongoose.model('AuditRecord', auditRecordSchema);

export default AuditRecord;
