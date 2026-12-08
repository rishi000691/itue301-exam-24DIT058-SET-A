const parcelEvents = require('../events/parcelEvents');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulates sending a booking notification (e.g. email/SMS). Runs in the background:
// the HTTP response has already been sent when this finishes.
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] ${new Date().toISOString()} start -> ${email} | ${trackingId} to ${destinationCity}`);
    await sleep(2000);
    console.log(`[NOTIFY] ${new Date().toISOString()} done  -> ${email} | ${trackingId}`);
  } catch (err) {
    console.error(`[NOTIFY] failed for ${trackingId}:`, err.message);
  }
});
