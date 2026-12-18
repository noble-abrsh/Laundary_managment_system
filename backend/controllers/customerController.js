const pool = require('../config/db');

const CUSTOMER_COLUMNS = 'customer_id, fullname, phone, address, email, created_at';
const ALLOWED_UPDATE_FIELDS = ['fullname', 'phone', 'address', 'email'];

/**
 * Create a new customer record.
 */
async function createCustomer(req, res, next) {
    try {
        const { fullname, phone, address, email } = req.validatedCustomer;

        const result = await pool.query(
            `INSERT INTO customers (fullname, phone, address, email)
             VALUES ($1, $2, $3, $4)
             RETURNING ${CUSTOMER_COLUMNS}`,
            [fullname, phone, address, email]
        );

        return res.status(201).json({
            success: true,
            message: 'Customer created successfully',
            data: result.rows[0],
        });
    } catch (err) {
        return next(err);
    }
}

/**
 * Retrieve all customers ordered by newest first.
 */
async function getAllCustomers(req, res, next) {
    try {
        const result = await pool.query(
            `SELECT ${CUSTOMER_COLUMNS} FROM customers ORDER BY customer_id DESC`
        );

        return res.status(200).json({
            success: true,
            message: 'Customers retrieved successfully',
            count: result.rows.length,
            data: result.rows,
        });
    } catch (err) {
        return next(err);
    }
}

/**
 * Search customers by fullname or phone (case-insensitive partial match).
 */
async function searchCustomers(req, res, next) {
    try {
        const escapedTerm = req.searchTerm.replace(/[\\%_]/g, '\\$&');
        const pattern = `%${escapedTerm}%`;

        const result = await pool.query(
            `SELECT ${CUSTOMER_COLUMNS}
             FROM customers
             WHERE fullname ILIKE $1 ESCAPE '\\'
                OR COALESCE(phone, '') ILIKE $1 ESCAPE '\\'
             ORDER BY customer_id DESC`,
            [pattern]
        );

        return res.status(200).json({
            success: true,
            message: 'Customers retrieved successfully',
            count: result.rows.length,
            data: result.rows,
        });
    } catch (err) {
        return next(err);
    }
}

/**
 * Retrieve a single customer by customer_id.
 */
async function getCustomerById(req, res, next) {
    try {
        const result = await pool.query(
            `SELECT ${CUSTOMER_COLUMNS} FROM customers WHERE customer_id = $1`,
            [req.customerId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: `Customer with ID ${req.customerId} was not found.`,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Customer retrieved successfully',
            data: result.rows[0],
        });
    } catch (err) {
        return next(err);
    }
}

/**
 * Update an existing customer's details by customer_id.
 */
async function updateCustomer(req, res, next) {
    try {
        const setClauses = [];
        const params = [];

        for (const field of ALLOWED_UPDATE_FIELDS) {
            if (Object.prototype.hasOwnProperty.call(req.validatedCustomerUpdates, field)) {
                params.push(req.validatedCustomerUpdates[field]);
                setClauses.push(`${field} = $${params.length}`);
            }
        }

        params.push(req.customerId);
        const result = await pool.query(
            `UPDATE customers
             SET ${setClauses.join(', ')}
             WHERE customer_id = $${params.length}
             RETURNING ${CUSTOMER_COLUMNS}`,
            params
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: `Customer with ID ${req.customerId} was not found.`,
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Customer updated successfully',
            data: result.rows[0],
        });
    } catch (err) {
        return next(err);
    }
}

/**
 * Delete a customer by customer_id, preventing deletion if orders exist.
 */
async function deleteCustomer(req, res, next) {
    try {
        const existingCustomer = await pool.query(
            'SELECT customer_id FROM customers WHERE customer_id = $1',
            [req.customerId]
        );

        if (existingCustomer.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: `Customer with ID ${req.customerId} was not found.`,
            });
        }

        const existingOrders = await pool.query(
            'SELECT 1 FROM orders WHERE customer_id = $1 LIMIT 1',
            [req.customerId]
        );

        if (existingOrders.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Cannot delete customer with existing orders.',
            });
        }

        const result = await pool.query(
            `DELETE FROM customers WHERE customer_id = $1 RETURNING ${CUSTOMER_COLUMNS}`,
            [req.customerId]
        );

        return res.status(200).json({
            success: true,
            message: 'Customer deleted successfully',
            data: result.rows[0],
        });
    } catch (err) {
        return next(err);
    }
}

module.exports = {
    createCustomer,
    getAllCustomers,
    searchCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer,
};
