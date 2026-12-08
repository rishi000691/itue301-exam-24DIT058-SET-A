const NodeCache = require('node-cache');

// Single shared cache instance (default TTL 60s)
module.exports = new NodeCache({ stdTTL: 60 });
