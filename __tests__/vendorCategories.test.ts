jest.mock('../src/features/apiConfig', () => ({ __esModule: true, default: { get: jest.fn() } }));
import api from '../src/features/apiConfig';
import { fetchVendorCategories } from '../src/features/vendorCategories';
const get = api.get as jest.Mock;
beforeEach(() => jest.clearAllMocks());
it.each([
  ['product', 'vendor/products/category', { id: 85, name: 'Bakery' }],
  ['service', 'vendor/services/category', { id: 78, name: 'Catering' }],
] as const)('loads %s categories with their IDs for submission', async (kind, path, category) => {
  get.mockResolvedValue({ data: { status: 'success', data: { categories: [category] } } });
  const signal = new AbortController().signal;
  await expect(fetchVendorCategories(kind, signal)).resolves.toEqual([category]);
  expect(get).toHaveBeenCalledWith(path, { signal });
});
it('accepts an empty category list', async () => {
  get.mockResolvedValue({ data: { status: 'success', data: { categories: [] } } });
  await expect(fetchVendorCategories('product')).resolves.toEqual([]);
});
it('rejects a malformed response', async () => {
  get.mockResolvedValue({ data: { status: 'success', data: {} } });
  await expect(fetchVendorCategories('service')).rejects.toThrow('Unable to load categories');
});
