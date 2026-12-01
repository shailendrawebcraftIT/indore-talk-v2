import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { TextInput, Text } from 'react-native';
import OtpInput from '../src/components/ui/OtpInput';

jest.mock('../src/constants/Scaling', () => ({ SemiBold: 'System' }));

let tree: ReactTestRenderer;
const onChange = jest.fn();
beforeEach(() => {
  act(() => {
    tree = create(<OtpInput value="" onChange={onChange} />);
  });
});
afterEach(() => {
  act(() => tree.unmount());
  jest.clearAllMocks();
});

it.each([
  ['1', '1'],
  ['12345', '12345'],
  ['', ''],
  ['012345', '012345'],
  ['123 456', '123456'],
  ['12a345678', '123456'],
])('handles typing, deletion and pasted text %s', (text, expected) => {
  act(() => tree.root.findByType(TextInput).props.onChangeText(text));
  expect(onChange).toHaveBeenCalledWith(expected);
});

it('clears all displayed digits when the parent resets the code for resend', () => {
  act(() => tree.update(<OtpInput value="123456" onChange={onChange} />));
  expect(
    tree.root
      .findAllByType(Text)
      .map(node => node.props.children)
      .join(''),
  ).toBe('123456');
  act(() => tree.update(<OtpInput value="" onChange={onChange} />));
  expect(
    tree.root
      .findAllByType(Text)
      .map(node => node.props.children)
      .join(''),
  ).toBe('');
  expect(tree.root.findByType(TextInput).props.value).toBe('');
});
