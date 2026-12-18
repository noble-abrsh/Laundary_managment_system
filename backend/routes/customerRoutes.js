const express = require('express');
const {
    createCustomer,
    getAllCustomers,
    searchCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer,
} = require('../controllers/customerController');
const {
    validateCustomerId,
    validateCreateCustomer,
    validateUpdateCustomer,
    validateCustomerSearch,
} = require('../middleware/validateCustomer');

const router = express.Router();

router.post('/', validateCreateCustomer, createCustomer);
router.get('/', getAllCustomers);
router.get('/search', validateCustomerSearch, searchCustomers);
router.get('/:id', validateCustomerId, getCustomerById);
router.put('/:id', validateCustomerId, validateUpdateCustomer, updateCustomer);
router.patch('/:id', validateCustomerId, validateUpdateCustomer, updateCustomer);
router.delete('/:id', validateCustomerId, deleteCustomer);

module.exports = router;
