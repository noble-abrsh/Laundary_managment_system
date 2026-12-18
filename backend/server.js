
const fs = require('fs');
const path = require('path');
const express = require('express');

try {
    require('dotenv').config();
} catch (err) {
    if (err.code !== 'MODULE_NOT_FOUND') {
        throw err;
    }

    const envPath = path.join(__dirname, '.env');

    if (typeof process.loadEnvFile === 'function' && fs.existsSync(envPath)) {
        process.loadEnvFile(envPath);
    }
}

const app = express();

const customerRoutes = require('./routes/customerRoutes');
const orderRoutes = require('./routes/orderRoutes');

const {
    notFoundHandler,
    errorHandler
} = require('./middleware/errorHandler');

// Middleware
app.use(express.json());

// Root route
app.get('/', (req, res) => {
    res.status(200).send('Welcome to Laundry Management System API');
});

// API routes
app.use('/customers', customerRoutes);
app.use('/orders', orderRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Server configuration
const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';

// Start server
if (require.main === module) {
    app.listen(PORT, HOST, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
