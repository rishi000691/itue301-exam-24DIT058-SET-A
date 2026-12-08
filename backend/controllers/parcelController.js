const crypto = require('crypto');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');
const { STATUS_FLOW } = require('../models/Parcel');

// Charge is ALWAYS computed on the server - any client-sent charge is ignored.
const calcCharge = (kg, serviceType) => Math.round((50 + 20 * kg) * (serviceType === 'express' ? 1.5 : 1));

const makeTrackingId = () => `SP${Date.now()}${crypto.randomInt(1000, 10000)}`;

exports.createParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg } = req.body;
    const serviceType = req.body.serviceType || 'standard';

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
    }

    const kg = Number(weightKg);
    const parcel = await Parcel.create({
      trackingId: makeTrackingId(),
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: kg,
      serviceType,
      charge: calcCharge(kg, serviceType),
    });

    res.status(201).json({ success: true, data: parcel });

    // Fire-and-forget: response is already sent, the listener runs in the background
    Customer.findById(req.user.id)
      .select('email')
      .lean()
      .then((customer) =>
        parcelEvents.emit('parcel-booked', {
          trackingId: parcel.trackingId,
          destinationCity: parcel.destinationCity,
          email: customer ? customer.email : null,
        })
      )
      .catch((err) => console.error('[EVENT] parcel-booked emit failed:', err.message));
  } catch (err) {
    next(err);
  }
};

exports.getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort('-createdAt')
      .populate('originHubId', 'name city')
      .lean();
    res.json({ success: true, count: parcels.length, data: parcels });
  } catch (err) {
    next(err);
  }
};

exports.cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (String(parcel.customerId) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own parcels' });
    }
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: `Cannot cancel a parcel that is ${parcel.status}` });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    res.json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
};

// Agent moves status strictly one step forward along STATUS_FLOW
exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body || {};
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });

    const current = STATUS_FLOW.indexOf(parcel.status); // -1 when cancelled
    const target = STATUS_FLOW.indexOf(status);
    if (current === -1 || target !== current + 1) {
      const expected = current === -1 ? 'none (parcel is cancelled)' : STATUS_FLOW[current + 1] || 'none (already delivered)';
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from ${parcel.status} to ${status}. Allowed next: ${expected}`,
      });
    }
    parcel.status = status;
    await parcel.save();
    res.json({ success: true, data: parcel });
  } catch (err) {
    next(err);
  }
};
