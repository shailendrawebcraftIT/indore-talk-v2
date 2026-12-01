// SDK descriptions may contain serialized error objects, not display text.
export function getPaymentErrorMessage(error: any): string {
  let details = error;
  if (typeof error?.description === 'string') {
    try {
      details = JSON.parse(error.description);
    } catch {
      details = error;
    }
  }
  const failure = details?.error ?? details;
  const reason = String(failure?.reason ?? '').toLowerCase();
  if (reason === 'payment_cancelled' || reason === 'payment_canceled') {
    return 'Payment was cancelled. You can try again when you’re ready.';
  }
  if (reason === 'network_error') {
    return 'Payment could not be completed due to a connection problem. Please check your internet connection and try again.';
  }
  return 'Payment could not be completed. Please try again or choose a different payment method.';
}
