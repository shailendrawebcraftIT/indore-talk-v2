// Temporary booking diagnostics. Disable after investigating the booking issue.
// Never log Axios config/headers or customer data.
const CHECKOUT_LOGS_ENABLED = true;
const sensitiveKey = /token|authorization|signature|key|name|email|mobile|phone|contact|address|prefill|user|customer/i;

const sanitize = (value: any, depth = 0): any => {
  if (depth > 8) return '[truncated]';
  if (typeof value === 'string') {
    try {
      return sanitize(JSON.parse(value), depth + 1);
    } catch {
      return value
        .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]')
        .replace(/\b\d{10,}\b/g, '[number]');
    }
  }
  if (Array.isArray(value)) return value.map(item => sanitize(item, depth + 1));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [
      key, sensitiveKey.test(key) ? '[redacted]' : sanitize(item, depth + 1),
    ]));
  }
  return value;
};

export const checkoutDebug = (step: string, details: any) => {
  if (CHECKOUT_LOGS_ENABLED) {
    /* console.log(`[Checkout] ${step}`, JSON.stringify(sanitize(details))); */
  }
};

export const checkoutDebugError = (step: string, error: any) => {
  checkoutDebug(step, {
    code: error?.code,
    message: error?.message,
    description: error?.description,
    httpStatus: error?.response?.status,
    response: error?.response?.data,
  });
};
