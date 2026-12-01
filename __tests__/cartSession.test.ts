jest.mock('immer', () => jest.requireActual('../node_modules/immer/dist/cjs/index.js'));
import reducer, { updateCartQuantity, selectCartService, resetCartState } from '../src/features/slice/cartSlice';

const populatedCart = () => {
  let state = reducer(undefined, updateCartQuantity({ businessId: 1, item: { id: 1, type: 'product' }, change: 2 }));
  return reducer(state, selectCartService({ businessId: 2, item: { id: 2, type: 'service' } }));
};

test('session reset removes products and selected services across every listing', () => {
  expect(Object.keys(populatedCart().carts)).toHaveLength(2);
  expect(reducer(populatedCart(), resetCartState()).carts).toEqual({});
});

test('OTP logout also clears all saved carts', () => {
  expect(reducer(populatedCart(), { type: 'otp/logout' }).carts).toEqual({});
});
