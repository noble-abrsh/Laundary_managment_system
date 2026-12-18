/**
 * Check whether a value is a non-null, non-array plain object.
 */
function isPlainObject(value) {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Parse a strict positive integer from a number or numeric string.
 * Returns null when the input is not a positive safe integer.
 */
function parsePositiveInt(value) {
    if (typeof value === 'number') {
        return Number.isSafeInteger(value) && value > 0 ? value : null;
    }
    if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
        const parsed = Number(value.trim());
        return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
    }
    return null;
}

/**
 * Parse a finite non-negative number (>= 0).
 * Returns null when the input is missing or invalid.
 */
function parseNonNegativeNumber(value) {
    if (value === null || value === undefined || typeof value === 'boolean') {
        return null;
    }
    if (typeof value === 'string' && value.trim() === '') {
        return null;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

/**
 * Parse a trimmed non-empty string with an optional max length.
 * Returns null if invalid.
 */
function parseNonEmptyString(value, maxLength = Infinity) {
    if (typeof value !== 'string') {
        return null;
    }
    const trimmed = value.trim();
    if (!trimmed || trimmed.length > maxLength) {
        return null;
    }
    return trimmed;
}

/**
 * Parse a valid date string or Date into an ISO timestamp string.
 * Returns null if invalid.
 */
function parseValidDate(value) {
    if (typeof value !== 'string' || !value.trim()) {
        return null;
    }
    const date = new Date(value.trim());
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/**
 * Middleware factory that validates a positive integer route parameter
 * and attaches it to `req[targetProperty]`.
 */
function validatePositiveIntParam(paramName, targetProperty, label) {
    return function validateParamMiddleware(req, res, next) {
        const parsed = parsePositiveInt(req.params[paramName]);
        if (!parsed) {
            return res.status(400).json({
                success: false,
                message: `Invalid ${label}. It must be a positive integer.`,
            });
        }
        req[targetProperty] = parsed;
        return next();
    };
}

module.exports = {
    isPlainObject,
    parsePositiveInt,
    parseNonNegativeNumber,
    parseNonEmptyString,
    parseValidDate,
    validatePositiveIntParam,
};
