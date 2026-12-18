const {
    isPlainObject,
    parseNonEmptyString,
    validatePositiveIntParam,
} = require('./validationUtils');

const MAX_FULLNAME_LENGTH = 100;
const MAX_PHONE_LENGTH = 20;
const MAX_ADDRESS_LENGTH = 255;
const MAX_EMAIL_LENGTH = 150;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateCustomerId = validatePositiveIntParam('id', 'customerId', 'customer ID');

/**
 * Validate an optional nullable string field (address or email).
 */
function parseOptionalNullableString(value, maxLength, fieldName, validator) {
    if (value === undefined) {
        return { provided: false, value: undefined };
    }
    if (value === null) {
        return { provided: true, value: null };
    }
    const trimmed = parseNonEmptyString(value, maxLength);
    if (!trimmed || (validator && !validator(trimmed))) {
        return {
            provided: true,
            error: `${fieldName} must be a valid non-empty string (max ${maxLength} characters).`,
        };
    }
    return { provided: true, value: trimmed };
}

/**
 * Middleware to validate request body for creating a customer.
 */
function validateCreateCustomer(req, res, next) {
    if (!isPlainObject(req.body)) {
        return res.status(400).json({
            success: false,
            message: 'Request body must be a JSON object.',
        });
    }

    const { fullname, phone, address, email } = req.body;

    const parsedFullname = parseNonEmptyString(fullname, MAX_FULLNAME_LENGTH);
    if (!parsedFullname) {
        return res.status(400).json({
            success: false,
            message: `fullname is required and must be a non-empty string (max ${MAX_FULLNAME_LENGTH} characters).`,
        });
    }

    const parsedPhone = parseNonEmptyString(phone, MAX_PHONE_LENGTH);
    if (!parsedPhone) {
        return res.status(400).json({
            success: false,
            message: `phone is required and must be a non-empty string (max ${MAX_PHONE_LENGTH} characters).`,
        });
    }

    const parsedAddress = parseOptionalNullableString(address, MAX_ADDRESS_LENGTH, 'address');
    if (parsedAddress.error) {
        return res.status(400).json({ success: false, message: parsedAddress.error });
    }

    const parsedEmail = parseOptionalNullableString(
        email,
        MAX_EMAIL_LENGTH,
        'email',
        (val) => EMAIL_REGEX.test(val)
    );
    if (parsedEmail.error) {
        return res.status(400).json({ success: false, message: parsedEmail.error });
    }

    req.validatedCustomer = {
        fullname: parsedFullname,
        phone: parsedPhone,
        address: parsedAddress.provided ? parsedAddress.value : null,
        email: parsedEmail.provided ? parsedEmail.value : null,
    };

    return next();
}

/**
 * Middleware to validate request body for updating an existing customer.
 */
function validateUpdateCustomer(req, res, next) {
    if (!isPlainObject(req.body)) {
        return res.status(400).json({
            success: false,
            message: 'Request body must be a JSON object.',
        });
    }

    const { fullname, phone, address, email } = req.body;
    const updates = {};

    if (fullname !== undefined) {
        const parsedFullname = parseNonEmptyString(fullname, MAX_FULLNAME_LENGTH);
        if (!parsedFullname) {
            return res.status(400).json({
                success: false,
                message: `fullname must be a non-empty string (max ${MAX_FULLNAME_LENGTH} characters).`,
            });
        }
        updates.fullname = parsedFullname;
    }

    if (phone !== undefined) {
        const parsedPhone = parseNonEmptyString(phone, MAX_PHONE_LENGTH);
        if (!parsedPhone) {
            return res.status(400).json({
                success: false,
                message: `phone must be a non-empty string (max ${MAX_PHONE_LENGTH} characters).`,
            });
        }
        updates.phone = parsedPhone;
    }

    const parsedAddress = parseOptionalNullableString(address, MAX_ADDRESS_LENGTH, 'address');
    if (parsedAddress.error) {
        return res.status(400).json({ success: false, message: parsedAddress.error });
    }
    if (parsedAddress.provided) {
        updates.address = parsedAddress.value;
    }

    const parsedEmail = parseOptionalNullableString(
        email,
        MAX_EMAIL_LENGTH,
        'email',
        (val) => EMAIL_REGEX.test(val)
    );
    if (parsedEmail.error) {
        return res.status(400).json({ success: false, message: parsedEmail.error });
    }
    if (parsedEmail.provided) {
        updates.email = parsedEmail.value;
    }

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({
            success: false,
            message: 'At least one field (fullname, phone, address, email) is required to update.',
        });
    }

    req.validatedCustomerUpdates = updates;
    return next();
}

/**
 * Middleware to validate customer search query parameters (?q=, ?query=, ?name=, or ?phone=).
 */
function validateCustomerSearch(req, res, next) {
    const rawTerm = req.query.q ?? req.query.query ?? req.query.name ?? req.query.phone;
    const searchTerm = parseNonEmptyString(rawTerm, 100);

    if (!searchTerm) {
        return res.status(400).json({
            success: false,
            message: 'Search query parameter (q, name, or phone) is required and must be non-empty.',
        });
    }

    req.searchTerm = searchTerm;
    return next();
}

module.exports = {
    validateCustomerId,
    validateCreateCustomer,
    validateUpdateCustomer,
    validateCustomerSearch,
};
