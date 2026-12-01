import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { TouchableOpacity } from 'react-native';
import ProductServiceSection from '../src/components/listing/ProductServiceSection';
import { fetchCatalog } from '../src/features/catalogService';

jest.mock('../src/components/globle/CustomText', () => 'CustomText');
jest.mock('../src/components/globle/EmptyData', () => 'EmptyData');
jest.mock('../src/components/listing/ProductCard', () => 'ProductCard');
jest.mock('../src/constants/Data', () => ({ CatalogTabData: ['Products', 'Services'] }));
jest.mock('../src/constants/Scaling', () => ({ fontSize: {}, screenWidth: 400 }));
jest.mock('../src/features/catalogService', () => ({
  CATALOG_TYPE: { PRODUCT: 'Products', SERVICE: 'Services' },
  ALL_CATEGORY_ID: 0,
  fetchCatalog: jest.fn(),
  filterByCategory: (items: any[]) => items || [],
}));

const props = {
  businessId: 1,
  getQuantity: () => 0,
  onAdd: jest.fn(), onIncrement: jest.fn(), onDecrement: jest.fn(),
  onSelectService: jest.fn(), onRemove: jest.fn(),
};
let tree: ReactTestRenderer;
afterEach(() => { if (tree) act(() => tree.unmount()); jest.clearAllMocks(); });

async function render(products: any[], services: any[]) {
  (fetchCatalog as jest.Mock).mockImplementation(async tab => ({
    categories: [{ id: 0, name: 'All' }], items: tab === 'Products' ? products : services,
  }));
  await act(async () => { tree = create(<ProductServiceSection {...props} />); });
}

it('keeps both tabs visible when only products exist, including after switching back', async () => {
  await render([{ id: 1, name: 'Product' }], []);
  expect(JSON.stringify(tree.toJSON())).toContain('ProductCard');
  act(() => tree.root.findAllByType(TouchableOpacity)[1].props.onPress());
  expect(JSON.stringify(tree.toJSON())).toContain('No services are available at the moment.');
  expect(tree.root.findAllByType(TouchableOpacity)).toHaveLength(2);
  act(() => tree.root.findAllByType(TouchableOpacity)[0].props.onPress());
  expect(JSON.stringify(tree.toJSON())).toContain('ProductCard');
  expect(fetchCatalog).toHaveBeenCalledTimes(2);
});

it('keeps services reachable when products are empty', async () => {
  await render([], [{ id: 2, name: 'Service' }]);
  expect(JSON.stringify(tree.toJSON())).toContain('No products are available at the moment.');
  act(() => tree.root.findAllByType(TouchableOpacity)[1].props.onPress());
  expect(JSON.stringify(tree.toJSON())).toContain('ProductCard');
});

it('keeps both tabs and the empty message visible when both catalogs are empty', async () => {
  await render([], []);
  expect(tree.root.findAllByType(TouchableOpacity)).toHaveLength(2);
  expect(JSON.stringify(tree.toJSON())).toContain('No products are available at the moment.');
  act(() => tree.root.findAllByType(TouchableOpacity)[1].props.onPress());
  expect(tree.root.findAllByType(TouchableOpacity)).toHaveLength(2);
  expect(JSON.stringify(tree.toJSON())).toContain('No services are available at the moment.');
});
