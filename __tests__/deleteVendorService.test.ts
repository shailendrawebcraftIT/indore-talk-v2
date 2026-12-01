jest.mock('../src/features/apiConfig', () => ({ __esModule: true, default: { delete: jest.fn() } }));
jest.mock('../src/utils/globle', () => ({ formatDuration: jest.fn(), getImageSource: jest.fn() }));
import api from '../src/features/apiConfig';
import { deleteVendorService } from '../src/features/vendorService';
const remove = api.delete as jest.Mock;
beforeEach(() => jest.clearAllMocks());
test('sends DELETE with the required encoded body and accepts confirmed deletion', async () => {
  remove.mockResolvedValue({ data: { status: 'success', data: { deleted: true, item_id: 77 } } });
  await expect(deleteVendorService(77, 1, 'google')).resolves.toEqual({ deleted: true, item_id: 77 });
  expect(remove).toHaveBeenCalledWith('services/77', {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    data: 'user_id=1&login_type=google',
  });
});
test.each([{ deleted: false, item_id: 77 }, { deleted: true, item_id: 76 }])('rejects unconfirmed deletion', async data => {
  remove.mockResolvedValue({ data: { status: 'success', data } });
  await expect(deleteVendorService(77, 1, 'mobile')).rejects.toThrow('Unable to delete');
});
