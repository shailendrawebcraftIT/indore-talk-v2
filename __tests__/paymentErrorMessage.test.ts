import { getPaymentErrorMessage } from '../src/utils/paymentErrorMessage';

test('converts the SDK JSON description into readable payment guidance', () => {
  expect(getPaymentErrorMessage({ description: JSON.stringify({ error: {
    code: 'BAD_REQUEST_ERROR', description: 'Payment Error', reason: 'payment_error',
  } }) })).toBe('Payment could not be completed. Please try again or choose a different payment method.');
});

test('handles cancellation and malformed descriptions without showing JSON', () => {
  expect(getPaymentErrorMessage({ error: { reason: 'payment_cancelled' } })).toContain('cancelled');
  expect(getPaymentErrorMessage({ description: '{invalid json' })).toContain('Payment could not be completed');
  expect(getPaymentErrorMessage(null)).toContain('Payment could not be completed');
});
