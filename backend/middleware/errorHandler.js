const PG_ERROR_MAP = {
    '22001': { status: 400, message: 'Input value exceeds maximum allowed length.' },
    '22003': { status: 400, message: 'Numeric value is out of allowed range.' },
    '22007': { status: 400, message: 'Invalid date or timestamp value.' },
    '22008': { status: 400, message: 'Date or timestamp value is out of range.' },
    '22P02': { status: 400, message: 'Invalid input syntax for database query.' },
    '23502': { status: 400, message: 'Missing required database field.' },
    '23503': { status: 400, message: 'Referenced record does not exist or is still referenced.' },
    '23505': { status: 409, message: 'Duplicate value violates unique constraint.' },
    '23514': { status: 400, message: 'Input value violates database constraints.' },
};

/**
 * Handle unmatched routes with a 404 JSON response.
 */
function notFoundHandler(req, res) {
    res.status(404).json({
        success: false,
        message: 'Route not found',
    });
}

/**
 * Centralized Express error-handling middleware.
 */
function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({
            success: false,
            message: 'Invalid JSON payload.',
        });
    }

    const mapped = err && err.code ? PG_ERROR_MAP[err.code] : null;
    if (mapped) {
        return res.status(mapped.status).json({
            success: false,
            message: mapped.message,
        });
    }

    const statusCode = err && (err.statusCode || err.status);
    if (Number.isInteger(statusCode) && statusCode >= 400 && statusCode < 500) {
        return res.status(statusCode).json({
            success: false,
            message: err.message || 'Bad request.',
        });
    }

    console.error(err);
    return res.status(500).json({
        success: false,
        message: 'Internal server error',
    });
}

module.exports = {
    notFoundHandler,
    errorHandler,
};
