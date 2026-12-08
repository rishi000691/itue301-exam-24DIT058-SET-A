const Hub = require('../models/Hub');
const cache = require('../config/cache');

const HUBS_KEY = 'hubs:all';

exports.getHubs = async (req, res, next) => {
  try {
    const cached = cache.get(HUBS_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, count: cached.length, data: cached });
    }
    const hubs = await Hub.find().sort('city').lean();
    cache.set(HUBS_KEY, hubs, 60);
    res.set('X-Cache', 'MISS');
    res.json({ success: true, count: hubs.length, data: hubs });
  } catch (err) {
    next(err);
  }
};

// Agent toggles a hub on/off
exports.toggleHub = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(HUBS_KEY); // list is stale now
    res.json({ success: true, data: hub });
  } catch (err) {
    next(err);
  }
};
