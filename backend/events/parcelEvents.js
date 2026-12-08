const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

// Export ONE instance so every require() gets the same emitter
module.exports = new ParcelEvents();
