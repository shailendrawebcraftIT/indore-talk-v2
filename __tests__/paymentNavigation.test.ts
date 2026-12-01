jest.mock('@react-navigation/native', () => ({
  createNavigationContainerRef: () => ({ isReady: jest.fn(() => true), dispatch: jest.fn() }),
  CommonActions: { reset: (payload: any) => ({ type: 'RESET', payload }) },
  StackActions: {},
}));
import { navigationRef, openOrdersAfterPayment, openTicketAfterPayment, returnToEventsAfterTicket } from '../src/utils/navigationUtils';

test('opening a paid ticket leaves only Events beneath it for native back navigation', () => {
  const item = { id: 42 };
  openTicketAfterPayment(item);
  expect(navigationRef.dispatch).toHaveBeenLastCalledWith({ type: 'RESET', payload: {
    index: 1,
    routes: [
      { name: 'BottomTab', params: { screen: 'Events' } },
      { name: 'ViewTicket', params: { item } },
    ],
  } });
});

test('payment success leaves Listing under order history with the purchased tab selected', () => {
  openOrdersAfterPayment('Services');
  expect(navigationRef.dispatch).toHaveBeenCalledWith({ type: 'RESET', payload: {
    index: 1,
    routes: [
      { name: 'BottomTab', state: { index: 1, routes: [{ name: 'Explore' }, { name: 'Listing' }] } },
      { name: 'MyOrders', params: { tab: 'Services' } },
    ],
  } });
});


test('ticket back opens the nested Events tab and removes completed payment screens', () => {
  returnToEventsAfterTicket();
  expect(navigationRef.dispatch).toHaveBeenLastCalledWith({ type: 'RESET', payload: {
    index: 0,
    routes: [{ name: 'BottomTab', params: { screen: 'Events' } }],
  } });
});

 test('carries the selected recurring day to View Ticket', () => {
  openTicketAfterPayment({id: 42}, '2026-10-12');
  expect(navigationRef.dispatch).toHaveBeenLastCalledWith(expect.objectContaining({
    payload: expect.objectContaining({routes: [
      {name: 'BottomTab', params: {screen: 'Events'}},
      {name: 'ViewTicket', params: {item: {id: 42}, eventDate: '2026-10-12'}},
    ]}),
  }));
});
