import React from 'react';
import { act, create } from 'react-test-renderer';
import PaymentModal from '../src/components/ui/PaymentModal';
import { openTicketAfterPayment } from '../src/utils/navigationUtils';

jest.mock('react-native-modal', () => 'Modal');
jest.mock('react-native-svg', () => ({ SvgXml: 'SvgXml' }));
jest.mock('../src/components/globle/CustomText', () => 'CustomText');
jest.mock('../src/components/globle/CustomButton', () => 'CustomButton');
jest.mock('../src/utils/navigationUtils', () => ({ openTicketAfterPayment: jest.fn() }));

afterEach(() => jest.clearAllMocks());

it('closes the native modal before opening the ticket and ignores repeated taps', () => {
  const onPress = jest.fn();
  const item = { id: 42 };
  let tree: any;
  act(() => { tree = create(<PaymentModal modalVisible isSuccess eventDate="2026-10-12" item={item} onPress={onPress} />); });
  const button = tree.root.findByType('CustomButton');
  act(() => { button.props.onPress(); button.props.onPress(); });
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(openTicketAfterPayment).not.toHaveBeenCalled();
  act(() => { tree.update(<PaymentModal modalVisible={false} isSuccess eventDate="2026-10-12" item={item} onPress={onPress} />); });
  act(() => { tree.root.findByType('Modal').props.onModalHide(); });
  expect(openTicketAfterPayment).toHaveBeenCalledWith(item, '2026-10-12');
  act(() => { tree.root.findByType('Modal').props.onModalHide(); });
  expect(openTicketAfterPayment).toHaveBeenCalledTimes(1);
  act(() => tree.unmount());
});

it('does not open a ticket when the popup is dismissed normally', () => {
  let tree: any;
  act(() => { tree = create(<PaymentModal modalVisible isSuccess item={{ id: 42 }} onPress={jest.fn()} />); });
  act(() => { tree.root.findByType('Modal').props.onModalHide(); });
  expect(openTicketAfterPayment).not.toHaveBeenCalled();
  act(() => tree.unmount());
});
