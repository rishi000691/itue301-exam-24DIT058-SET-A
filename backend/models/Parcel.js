const mongoose = require('mongoose');

// Order matters: status can only move to the next index (used by PATCH /status)
const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const parcelSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    originHubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub' },
    destinationCity: { type: String, required: [true, 'Destination city is required'], trim: true },
    weightKg: {
      type: Number,
      min: [0.1, 'Weight must be at least 0.1 kg'],
      max: [30, 'Weight cannot exceed 30 kg'],
    },
    serviceType: { type: String, enum: ['standard', 'express'], default: 'standard' },
    charge: { type: Number, min: 0 },
    status: {
      type: String,
      enum: [...STATUS_FLOW, 'cancelled'],
      default: 'booked',
    },
  },
  { timestamps: true }
);

// Speeds up "my parcels, newest first"
parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model('Parcel', parcelSchema);
module.exports.STATUS_FLOW = STATUS_FLOW;
