// Lightweight in-memory rate limiter for the public demo endpoints.
// It protects the OpenRouter/vision budget from casual abuse. On serverless
// platforms memory is per-instance, so treat this as a best-effort guard.

const buckets = new Map();

const WINDOW_MS = parseInt(process.env.DEMO_RATE_LIMIT_WINDOW_MS || '3600000', 10); // 1 hour
const DEFAULT_MAX_REQUESTS = parseInt(process.env.DEMO_RATE_LIMIT_MAX || '5', 10);

// Image generation is one request per item, so it needs a higher ceiling than
// upload/extract to let a visitor try a small menu.
const ACTION_MAX_REQUESTS = {
    image: parseInt(process.env.DEMO_IMAGE_RATE_LIMIT_MAX || '20', 10)
};

const getMaxRequests = (action) => {
    if (Object.prototype.hasOwnProperty.call(ACTION_MAX_REQUESTS, action)) {
        return ACTION_MAX_REQUESTS[action];
    }
    return DEFAULT_MAX_REQUESTS;
};

const getClientIp = (req) => {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.length > 0) {
        return forwarded.split(',')[0].trim();
    }
    return req.ip || req.socket?.remoteAddress || 'unknown';
};

const removeExpiredBuckets = (now) => {
    if (buckets.size < 1000) return;
    for (const [key, bucket] of buckets.entries()) {
        if (now > bucket.resetAt) {
            buckets.delete(key);
        }
    }
};

const demoRateLimit = (action = 'default') => {
    const maxRequests = getMaxRequests(action);

    return (req, res, next) => {
        if (maxRequests <= 0) {
            return next();
        }

        const now = Date.now();
        removeExpiredBuckets(now);

        const key = `${action}:${getClientIp(req)}`;
        let bucket = buckets.get(key);

        if (!bucket || now > bucket.resetAt) {
            bucket = { count: 0, resetAt: now + WINDOW_MS };
            buckets.set(key, bucket);
        }

        bucket.count += 1;

        const remaining = Math.max(0, maxRequests - bucket.count);
        res.set('X-RateLimit-Limit', String(maxRequests));
        res.set('X-RateLimit-Remaining', String(remaining));

        if (bucket.count > maxRequests) {
            const retryAfter = Math.ceil((bucket.resetAt - now) / 1000);
            res.set('Retry-After', String(retryAfter));
            return res.status(429).json({
                message: `Demo limit reached. Please try again in ${Math.ceil(retryAfter / 60)} minute(s).`
            });
        }

        next();
    };
};

module.exports = demoRateLimit;
