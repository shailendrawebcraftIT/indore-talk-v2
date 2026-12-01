import {buildEventTicketData, getAvailableEventTickets, getRecurringTicketDateLabel, getTicketHistoryDateLabel, hasEventStarted} from '../src/utils/eventTickets';

const tickets = [
  {id: 1, ticketname: 'Silver', per_amount: '2.00', ticketnumber: '10'},
  {id: 2, ticketname: 'Gold', per_amount: '2.00', ticketnumber: '10'},
];

it('carries paid tickets without dates to checkout with a ₹6 subtotal', () => {
  const available = getAvailableEventTickets(
    {event_ticket_type: 'paid', ticket: tickets}, '2026-10-06',
  );
  const selected = buildEventTicketData(available, {Silver: 1, Gold: 2})
    .filter(ticket => ticket.buySeats > 0);
  expect(selected).toEqual([
    {ticket_id: 1, ticketname: 'Silver', buySeats: 1, perSeat_amount: 2, totalAmount: 2, totalTicket: 9},
    {ticket_id: 2, ticketname: 'Gold', buySeats: 2, perSeat_amount: 2, totalAmount: 4, totalTicket: 8},
  ]);
  expect(selected.reduce((sum, ticket) => sum + ticket.totalAmount, 0)).toBe(6);
});

it('only includes tickets for the selected recurring date', () => {
  const available = getAvailableEventTickets({
    event_ticket_type: 'recurring',
    ticket: [
      {...tickets[0], event_date: '2026-10-11'},
      {...tickets[1], event_date: '2026-10-12'},
    ],
  }, '2026-10-12');
  expect(buildEventTicketData(available, {Silver: 1, Gold: 2}))
    .toEqual([expect.objectContaining({ticket_id: 2, buySeats: 2, totalAmount: 4})]);
});

it('recalculates totals when a ticket is deselected', () => {
  const data = buildEventTicketData(tickets, {Silver: 0, Gold: 2});
  expect(data.filter(ticket => ticket.buySeats > 0)).toHaveLength(1);
  expect(data.reduce((sum, ticket) => sum + ticket.totalAmount, 0)).toBe(4);
  expect(buildEventTicketData(tickets, {}).every(ticket => ticket.totalAmount === 0)).toBe(true);
});

 it('shows the booked recurring day instead of the event range', () => {
  expect(getRecurringTicketDateLabel('recurring', '2026-10-12', '2026-10-11')).toBe('Oct 12, 2026');
  expect(getRecurringTicketDateLabel('recurring', null, '2026-10-11')).toBe('Oct 11, 2026');
  expect(getRecurringTicketDateLabel('recurring', '2026-10-12 00:00:00')).toBe('Oct 12, 2026');
});

it('preserves paid date ranges and does not invent missing recurring dates', () => {
  expect(getRecurringTicketDateLabel('paid', '2026-10-12')).toBeNull();
  expect(getRecurringTicketDateLabel('recurring')).toBe('—');
  expect(getRecurringTicketDateLabel('recurring', '2026-02-30')).toBe('—');
});


describe('history API date resolution', () => {
  const booking = {
    event_date: '2026-10-12',
    event_ticket_details: JSON.stringify([{ticket_id: 2, buySeats: 1}]),
  };
  it('uses the selected booking date when the API omits the event type', () => {
    expect(getTicketHistoryDateLabel({}, booking)).toBe('Oct 12, 2026');
  });
  it('keeps paid events on their admin date even if a booking date is present', () => {
    expect(getTicketHistoryDateLabel({event_ticket_type: 'paid'}, booking)).toBeNull();
  });
  it('recovers a legacy recurring date by booked ticket ID, not the first event date', () => {
    const event = {event_ticket_type: 'recurring', ticket: [
      {...tickets[0], event_date: '2026-10-05'},
      {...tickets[1], event_date: '2026-10-12'},
    ]};
    expect(getTicketHistoryDateLabel(event, {...booking, event_date: null})).toBe('Oct 12, 2026');
  });
  it('does not invent a selected day when the API and ticket metadata lack it', () => {
    expect(getTicketHistoryDateLabel({}, {...booking, event_date: null})).toBe('—');
    expect(getTicketHistoryDateLabel({event_ticket_type: 'recurring'}, {
      event_date: null, event_ticket_details: 'invalid',
    })).toBe('—');
  });
});

describe('hasEventStarted', () => {
  const now = new Date(2026, 9, 7, 20, 0); // 7 Oct 2026, 8:00 PM local
  const startTime = new Date(2026, 9, 10, 18, 0).toISOString(); // 10 Oct, 6:00 PM

  it('keeps a future paid event open even after its start time of day passes today', () => {
    expect(hasEventStarted({event_ticket_type: 'paid', start_time: startTime}, '2026-10-07', now)).toBe(false);
  });

  it('closes a paid event once its start_time has passed', () => {
    expect(hasEventStarted({event_ticket_type: 'paid', start_time: startTime}, '2026-10-07',
      new Date(2026, 9, 10, 18, 1))).toBe(true);
  });

  const recurring = {
    event_ticket_type: 'recurring',
    start_time: startTime,
    ticket: [
      {id: 1, ticketname: 'Silver', per_amount: '2', ticketnumber: '10', event_date: '2026-10-07'},
      {id: 2, ticketname: 'Silver', per_amount: '2', ticketnumber: '10', event_date: '2026-10-08'},
    ],
  };

  it('keeps a recurring date open when today is not one of its dates', () => {
    expect(hasEventStarted({...recurring, ticket: [recurring.ticket[1]]}, '2026-10-07', now)).toBe(false);
  });

  it('keeps a future recurring date open', () => {
    expect(hasEventStarted(recurring, '2026-10-08', now)).toBe(false);
  });

  it('closes a recurring date once its session time has passed', () => {
    expect(hasEventStarted(recurring, '2026-10-07', now)).toBe(true);
    expect(hasEventStarted(recurring, '2026-10-07', new Date(2026, 9, 7, 17, 59))).toBe(false);
  });

  it('closes a passed recurring date when the API sends event_date with a time', () => {
    const apiEvent = {
      event_ticket_type: 'recurring',
      start_time: '2026-10-07 18:38:00',
      ticket: [
        {id: 345, ticketname: 'gold', per_amount: '2', ticketnumber: 100, event_date: '2026-10-07 00:00:00'},
        {id: 346, ticketname: 'Gold', per_amount: '2', ticketnumber: 45, event_date: '2026-10-08 00:00:00'},
      ],
    };
    const at = new Date(2026, 9, 7, 18, 41);
    expect(hasEventStarted(apiEvent, '2026-10-07 00:00:00', at)).toBe(true);
    expect(hasEventStarted(apiEvent, '2026-10-08 00:00:00', at)).toBe(false);
  });

  it('treats a missing or invalid start_time as not started', () => {
    expect(hasEventStarted({event_ticket_type: 'paid'}, '2026-10-07', now)).toBe(false);
    expect(hasEventStarted({event_ticket_type: 'paid', start_time: 'bad'}, '2026-10-07', now)).toBe(false);
  });
});
