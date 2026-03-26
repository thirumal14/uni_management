/**
 * Standardized Response Wrapper for API Discipline
 */
const sendSuccess = (res, data, message = 'Success', status = 200) => {
    res.status(status).json({
        success: true,
        message,
        data,
    });
};

const sendError = (res, message = 'Error', status = 500, errors = null) => {
    res.status(status).json({
        success: false,
        message,
        errors,
    });
};

module.exports = {
    sendSuccess,
    sendError,
};
