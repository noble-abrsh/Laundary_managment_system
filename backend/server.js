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
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

app.use(express.json());

app.get("/",(req,res)=>{
   res.status(200).send("welecome to main page");
})

app.use('/customers', customerRoutes);
app.use('/orders', orderRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const port = process.env.PORT || 3000;
const host = process.env.HOST || 'localhost';

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
}

module.exports = app;
