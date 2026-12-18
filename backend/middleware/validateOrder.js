const {
    isPlainObject,
    parsePositiveInt,
    parseNonNegativeNumber,
    parseNonEmptyString,
    parseValidDate,
    validatePositiveIntParam,
} = require('./validationUtils');

const ALLOWED_ORDER_STATUSES = ['pending', 'completed', 'canceled'];

/**
 * Normalize and validate an order status against the allowed values.
 * Returns the lowercase status string or null if invalid.
 */
function parseOrderStatus(value) {
    if (typeof value !== 'string') {
        return null;
    }
    const normalized = value.trim().toLowerCase();
    return ALLOWED_ORDER_STATUSES.includes(normalized) ? normalized : null;
}

const validateOrderId = validatePositiveIntParam('id', 'orderId', 'order ID');
const validateOrderCustomerId = validatePositiveIntParam('customerId', 'customerId', 'customer ID');

/**
 * Validate and extract partial/full order fields from a request body.
 * Returns `{ data }` on success or `{ error }` on validation failure.
 */
function extractOrderFields(body, requireCoreFields) {
    const { customer_id, description, quantity, total_price, status, order_date } = body;
    const data = {};

    if (requireCoreFields || customer_id !== undefined) {
        const parsedCustomerId = parsePositiveInt(customer_id);
        if (!parsedCustomerId) {
            return { error: 'customer_id is required and must be a positive integer.' };
        }
        data.customer_id = parsedCustomerId;
    }

    if (requireCoreFields || description !== undefined) {
        const parsedDescription = parseNonEmptyString(description, 1000);
        if (!parsedDescription) {
            return { error: 'description is required and must be a non-empty string.' };
        }
        data.description = parsedDescription;
    }

    if (requireCoreFields || quantity !== undefined) {
        const parsedQuantity = parsePositiveInt(quantity);
        if (!parsedQuantity) {
            return { error: 'quantity is required and must be an integer greater than 0.' };
        }
        data.quantity = parsedQuantity;
    }

    if (requireCoreFields || total_price !== undefined) {
        const parsedTotalPrice = parseNonNegativeNumber(total_price);
        if (parsedTotalPrice === null) {
            return { error: 'total_price is required and must be a non-negative number (>= 0).' };
        }
        data.total_price = parsedTotalPrice;
    }

    if (status !== undefined) {
        const normalizedStatus = parseOrderStatus(status);
        if (!normalizedStatus) {
            return {
                error: `Invalid status. Allowed values: ${ALLOWED_ORDER_STATUSES.join(', ')}.`,
            };
        }
        data.status = normalizedStatus;
    } else if (requireCoreFields) {
        data.status = 'pending';
    }

    if (order_date !== undefined) {
        const parsedDate = parseValidDate(order_date);
        if (!parsedDate) {
            return { error: 'order_date must be a valid date string.' };
        }
        data.order_date = parsedDate;
    }

    return { data };
}

/**
 * Middleware to validate request body for creating a new order.
 */
function validateCreateOrder(req, res, next) {
    if (!isPlainObject(req.body)) {
        return res.status(400).json({
            success: false,
            message: 'Request body must be a JSON object.',
        });
    }

    const { data, error } = extractOrderFields(req.body, true);
    if (error) {
        return res.status(400).json({ success: false, message: error });
    }

    req.validatedOrder = data;
    return next();
}

/**
 * Middleware to validate request body for updating an existing order.
 */
function validateUpdateOrder(req, res, next) {
    if (!isPlainObject(req.body)) {
        return res.status(400).json({
            success: false,
            message: 'Request body must be a JSON object.',
        });
    }

    const { data, error } = extractOrderFields(req.body, false);
    if (error) {
        return res.status(400).json({ success: false, message: error });
    }

    if (Object.keys(data).length === 0) {
        return res.status(400).json({
            success: false,
            message: 'At least one order field is required to update.',
        });
    }

    req.validatedOrderUpdates = data;
    return next();
}

/**
 * Middleware to validate request body for updating an order's status.
 */
function validateUpdateOrderStatus(req, res, next) {
    if (!isPlainObject(req.body)) {
        return res.status(400).json({
            success: false,
            message: 'Request body must be a JSON object.',
        });
    }

    const normalizedStatus = parseOrderStatus(req.body.status);
    if (!normalizedStatus) {
        return res.status(400).json({
            success: false,
            message: `Invalid status. Allowed values: ${ALLOWED_ORDER_STATUSES.join(', ')}.`,
        });
    }

    req.validatedStatus = normalizedStatus;
    return next();
}

module.exports = {
    ALLOWED_ORDER_STATUSES,
    parsePositiveInt,
    parseOrderStatus,
    validateOrderId,
    validateOrderCustomerId,
    validateCreateOrder,
    validateUpdateOrder,
    validateUpdateOrderStatus,
};
