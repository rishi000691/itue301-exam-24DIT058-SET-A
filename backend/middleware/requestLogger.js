// Logs every request AFTER the response is sent, so the final status code and duration are known.
module.exports = function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${Date.now() - start}ms]`);
  });
  next();
};
