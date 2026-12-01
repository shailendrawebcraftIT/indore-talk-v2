import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { TouchableOpacity } from 'react-native';
import Modal from 'react-native-modal';
import CustomDropdown from '../src/components/ui/Dropdown';

jest.mock('react-native-modal', () => 'Modal');
jest.mock('react-native-svg', () => ({ SvgXml: 'SvgXml' }));
jest.mock('../src/utils/globle', () => ({ handleSvgIcon: () => '' }));
jest.mock('../src/constants/Scaling', () => ({
  fontSize: {},
  screenWidth: 400,
}));

let tree: ReactTestRenderer;
const onSelect = jest.fn();
const modal = () => tree.root.findByType(Modal);
const open = () =>
  act(() => tree.root.findAllByType(TouchableOpacity)[0].props.onPress());

beforeEach(() => {
  act(() => {
    tree = create(
      <CustomDropdown
        items={['CCTV', 'Dine-in']}
        value="CCTV"
        placeholder="Product Category"
        onSelect={onSelect}
      />,
    );
  });
});
afterEach(() => {
  act(() => tree.unmount());
  jest.clearAllMocks();
});

it.each(['close', 'onBackdropPress', 'onBackButtonPress'])(
  'dismisses via %s without changing the selection and can reopen',
  method => {
    expect(modal().props.isVisible).toBe(false);
    open();
    expect(modal().props.isVisible).toBe(true);
    act(() => {
      if (method === 'close') {
        tree.root
          .findAllByType(TouchableOpacity)
          .find(node => node.props.accessibilityLabel === 'Close selection')!
          .props.onPress();
      } else {
        modal().props[method]();
      }
    });
    expect(modal().props.isVisible).toBe(false);
    expect(onSelect).not.toHaveBeenCalled();
    open();
    expect(modal().props.isVisible).toBe(true);
  },
);

it('selects an option and dismisses the popup', () => {
  open();
  act(() => tree.root.findAllByType(TouchableOpacity)[3].props.onPress());
  expect(onSelect).toHaveBeenCalledWith('Dine-in');
  expect(modal().props.isVisible).toBe(false);
});
