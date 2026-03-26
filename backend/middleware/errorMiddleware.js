/**
 * Standardized Error Handling Discipline
 */
const notFound = (req, res, next) => {
    const error = new Error(`Resource Not Found: [${req.method}] ${req.originalUrl}`);
    res.status(404);
    next(error);
};

const errorHandler = (err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    
    // Log error for server auditing
    console.error(`[SYSTEM ERROR] ${err.name}: ${err.message}`);
    if (process.env.NODE_ENV !== 'production') {
        console.error(err.stack);
    }

    res.status(statusCode).json({
        success: false,
        message: err.message || 'An unexpected system error occurred',
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
        timestamp: new Date().toISOString()
    });
};

module.exports = { notFound, errorHandler };
