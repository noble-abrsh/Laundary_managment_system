const express = require('express');
const {
    createOrder,
    getAllOrders,
    getOrderById,
    getOrdersByCustomer,
    updateOrder,
    updateOrderStatus,
    deleteOrder,
    getDailyOrderSummary,
    getMonthlyOrderSummary,
} = require('../controllers/orderController');
const {
    validateOrderId,
    validateOrderCustomerId,
    validateCreateOrder,
    validateUpdateOrder,
    validateUpdateOrderStatus,
} = require('../middleware/validateOrder');

const router = express.Router();

router.post('/', validateCreateOrder, createOrder);
router.get('/', getAllOrders);
router.get('/summary/daily', getDailyOrderSummary);
router.get('/summary/monthly', getMonthlyOrderSummary);
router.get('/customer/:customerId', validateOrderCustomerId, getOrdersByCustomer);
router.get('/:id', validateOrderId, getOrderById);
router.put('/:id', validateOrderId, validateUpdateOrder, updateOrder);
router.patch('/:id/status', validateOrderId, validateUpdateOrderStatus, updateOrderStatus);
router.delete('/:id', validateOrderId, deleteOrder);

module.exports = router;
