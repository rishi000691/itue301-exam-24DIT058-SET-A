require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
require('./listeners/notificationListener'); // registers event listeners

const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5050;

// Order: requestLogger -> express.json -> cors -> routes -> 404 -> error handler
app.use(requestLogger);
app.use(express.json());
app.use(cors());

app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/hubs', require('./routes/hubRoutes'));
app.use('/api/v1/parcels', require('./routes/parcelRoutes'));

app.use(notFound);
app.use(errorHandler);

connectDB()
  .then(() => app.listen(PORT, () => console.log(`[SERVER] Running on port ${PORT}`)))
  .catch((err) => {
    console.error('[DB] Connection failed:', err.message);
    process.exit(1);
  });
