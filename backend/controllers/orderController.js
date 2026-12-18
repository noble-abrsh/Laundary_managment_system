const pool = require('../config/db');
const {
    ALLOWED_ORDER_STATUSES,
    parsePositiveInt,
    parseOrderStatus,
} = require('../middleware/validateOrder');

const ORDER_COLUMNS =
    'order_id, customer_id, description, quantity, total_price, status, order_date';

const ORDER_WITH_CUSTOMER_SELECT = `
    SELECT
        o.order_id,
        o.customer_id,
        o.description,
        o.quantity,
        o.total_price,
        o.status,
        o.order_date,
        c.fullname AS customer_name,
        c.phone AS customer_phone,
        c.address AS customer_address
    FROM orders o
    INNER JOIN customers c ON o.customer_id = c.customer_id
`;

const ALLOWED_UPDATE_FIELDS = [
    'customer_id',
    'description',
    'quantity',
    'total_price',
    'status',
    'order_date',
];

/**
 * Verify that a customer exists by customer_id.
 */
async function customerExists(customerId) {
    const result = await pool.query(
        'SELECT customer_id FROM customers WHERE customer_id = $1',
        [customerId]
    );
    return result.rows.length > 0;
}

/**
 * Create a new order linked to an existing customer.
 */
async function createOrder(req, res, next) {
    try {
        const {
            customer_id,
            description,
            quantity,
            total_price,
            status,
            order_date,
        } = req.validatedOrder;

        if (!(await customerExists(customer_id))) {
            return res.status(404).json({
                success: false,
                message: `Customer with ID ${customer_id} was not found.`,
            });
        }

        const columns = ['customer_id', 'description', 'quantity', 'total_price', 'status'];
        const params = [customer_id, description, quantity, total_price, status];

        if (order_date !== undefined) {
            columns.push('order_date');
            params.push(order_date);
        }

        const placeholders = params.map((_, idx) => `$${idx + 1}`).join(', ');
        const result = await pool.query(
            `INSERT INTO orders (${columns.join(', ')})
             VALUES (${placeholders})
             RETURNING ${ORDER_COLUMNS}`,
            params
        );

        return res.status(201).json({
            success: true,
            message: 'Order created successfully',
            data: result.rows[0],
        });
    } catch (err) {
        return next(err);
    }
}

/**
 * Retrieve all orders along with customer details, with optional status or customer_id filters.
 */
async function getAllOrders(req, res, next) {
    try {
        const conditions = [];
        const params = [];

        if (req.query.customer_id !== undefined) {
            const customerId = parsePositiveInt(req.query.customer_id);
            if (!customerId) {
                return res.status(400).json({
                    success: false,
                    message: 'Query parameter customer_id must be a positive integer.',
                });
            }
            params.push(customerId);
            conditions.push(`o.customer_id = $${params.length}`);
        }

        if (req.query.status !== undefined) {
            const status = parseOrderStatus(req.query.status);
            if (!status) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid status filter. Allowed values: ${ALLOWED_ORDER_STATUSES.join(', ')}.`,
                });
            }
            params.push(status);
            conditions.push(`o.status = $${params.length}`);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const sql = `${ORDER_WITH_CUSTOMER_SELECT} ${whereClause} ORDER BY o.order_id DESC`;

        const result = await pool.query(sql, params);

        return res.status(200).json({
            success: true,
            message: 'Orders retrieved successfully',
            count: result.rows.length,
            data: result.rows,
        });
    } catch (err) {
        return next(err);
    }
}

/**
 * Retrieve a single order by its order_id, joined with customer details.
 */
async function getOrderById(req, res, next) {
    try {
        const result = await pool.query(
            `${ORDER_WITH_CUSTOMER_SELECT} WHERE o.order_id = $1`,
            [req.orderId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: `Order with ID ${req.orderId} was not found.`,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Order retrieved successfully',
            data: result.rows[0],
        });
    } catch (err) {
        return next(err);
    }
}

/**
 * Retrieve all orders belonging to a specific customer.
 */
async function getOrdersByCustomer(req, res, next) {
    try {
        if (!(await customerExists(req.customerId))) {
            return res.status(404).json({
                success: false,
                message: `Customer with ID ${req.customerId} was not found.`,
            });
        }

        const result = await pool.query(
            `${ORDER_WITH_CUSTOMER_SELECT} WHERE o.customer_id = $1 ORDER BY o.order_id DESC`,
            [req.customerId]
        );

        return res.status(200).json({
            success: true,
            message: 'Customer orders retrieved successfully',
            count: result.rows.length,
            data: result.rows,
        });
    } catch (err) {
        return next(err);
    }
}

/**
 * Update an existing order by order_id.
 */
async function updateOrder(req, res, next) {
    try {
        const updates = req.validatedOrderUpdates;

        if (updates.customer_id !== undefined && !(await customerExists(updates.customer_id))) {
            return res.status(404).json({
                success: false,
                message: `Customer with ID ${updates.customer_id} was not found.`,
            });
        }

        const setClauses = [];
        const params = [];

        for (const field of ALLOWED_UPDATE_FIELDS) {
            if (Object.prototype.hasOwnProperty.call(updates, field)) {
                params.push(updates[field]);
                setClauses.push(`${field} = $${params.length}`);
            }
        }

        params.push(req.orderId);
        const result = await pool.query(
            `UPDATE orders
             SET ${setClauses.join(', ')}
             WHERE order_id = $${params.length}
             RETURNING ${ORDER_COLUMNS}`,
            params
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: `Order with ID ${req.orderId} was not found.`,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Order updated successfully',
            data: result.rows[0],
        });
    } catch (err) {
        return next(err);
    }
}

/**
 * Update an order's status by order_id.
 */
async function updateOrderStatus(req, res, next) {
    try {
        const result = await pool.query(
            `UPDATE orders SET status = $1 WHERE order_id = $2 RETURNING ${ORDER_COLUMNS}`,
            [req.validatedStatus, req.orderId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: `Order with ID ${req.orderId} was not found.`,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Order status updated successfully',
            data: result.rows[0],
        });
    } catch (err) {
        return next(err);
    }
}

/**
 * Delete an order by order_id.
 */
async function deleteOrder(req, res, next) {
    try {
        const result = await pool.query(
            `DELETE FROM orders WHERE order_id = $1 RETURNING ${ORDER_COLUMNS}`,
            [req.orderId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: `Order with ID ${req.orderId} was not found.`,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Order deleted successfully',
            data: result.rows[0],
        });
    } catch (err) {
        return next(err);
    }
}

/**
 * Validate YYYY-MM-DD calendar date strings strictly.
 */
function isValidCalendarDate(dateStr) {
    if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return false;
    }
    const [year, month, day] = dateStr.split('-').map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    return (
        parsed.getUTCFullYear() === year &&
        parsed.getUTCMonth() === month - 1 &&
        parsed.getUTCDate() === day
    );
}

/**
 * Shared summary query builder for daily and monthly order aggregations.
 */
async function getOrderSummary(periodType, req, res, next) {
    try {
        const isDaily = periodType === 'daily';
        const formatPattern = isDaily ? 'YYYY-MM-DD' : 'YYYY-MM';
        const truncUnit = isDaily ? 'day' : 'month';

        const conditions = [];
        const params = [];

        if (isDaily && req.query.date !== undefined) {
            const dateStr = String(req.query.date).trim();
            if (!isValidCalendarDate(dateStr)) {
                return res.status(400).json({
                    success: false,
                    message: 'Query parameter date must be a valid date in YYYY-MM-DD format.',
                });
            }
            params.push(dateStr);
            conditions.push(
                `order_date >= $${params.length}::date AND order_date < ($${params.length}::date + INTERVAL '1 day')`
            );
        }

        if (!isDaily && req.query.month !== undefined) {
            const monthStr = String(req.query.month).trim();
            if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(monthStr)) {
                return res.status(400).json({
                    success: false,
                    message: 'Query parameter month must be in YYYY-MM format.',
                });
            }
            params.push(monthStr);
            conditions.push(`DATE_TRUNC('month', order_date) = TO_DATE($${params.length}, 'YYYY-MM')`);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const sql = `
            SELECT
                TO_CHAR(DATE_TRUNC('${truncUnit}', order_date), '${formatPattern}') AS period,
                COUNT(*)::int AS total_orders,
                COALESCE(SUM(quantity), 0)::int AS total_quantity,
                ROUND(COALESCE(SUM(total_price), 0), 2)::float8 AS total_revenue,
                COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_orders,
                COUNT(*) FILTER (WHERE status = 'completed')::int AS completed_orders,
                COUNT(*) FILTER (WHERE status = 'canceled')::int AS canceled_orders
            FROM orders
            ${whereClause}
            GROUP BY DATE_TRUNC('${truncUnit}', order_date)
            ORDER BY DATE_TRUNC('${truncUnit}', order_date) DESC
        `;

        const result = await pool.query(sql, params);

        return res.status(200).json({
            success: true,
            message: `${isDaily ? 'Daily' : 'Monthly'} order summary retrieved successfully`,
            count: result.rows.length,
            data: result.rows,
        });
    } catch (err) {
        return next(err);
    }
}

function getDailyOrderSummary(req, res, next) {
    return getOrderSummary('daily', req, res, next);
}

function getMonthlyOrderSummary(req, res, next) {
    return getOrderSummary('monthly', req, res, next);
}

module.exports = {
    createOrder,
    getAllOrders,
    getOrderById,
    getOrdersByCustomer,
    updateOrder,
    updateOrderStatus,
    deleteOrder,
    getDailyOrderSummary,
    getMonthlyOrderSummary,
};
