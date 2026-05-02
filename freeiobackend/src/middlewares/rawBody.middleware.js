/**
 * Middleware to capture raw body for Stripe webhook signature verification
 * Stripe requires the raw body to verify webhook signatures
 */
export const captureRawBody = (req, res, next) => {
  if (req.originalUrl === '/api/payments/webhook') {
    let data = '';
    req.setEncoding('utf8');

    req.on('data', (chunk) => {
      data += chunk;
    });

    req.on('end', () => {
      req.rawBody = data;
      next();
    });
  } else {
    next();
  }
};
