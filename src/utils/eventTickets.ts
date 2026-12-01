interface EventTicket {
  id: number | string;
  ticketname: string;
  per_amount: number | string;
  ticketnumber: number | string;
  event_date?: string;
  max_limit_ticket?: number;
}

export const getRecurringTicketDateLabel = (
  eventType: string | undefined,
  bookedDate?: string | null,
  selectedDate?: string | null,
): string | null => {
  if (eventType !== 'recurring') return null;
  const value = bookedDate || selectedDate;
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|[T ])/);
  if (!match) return '—';
  const [, year, month, day] = match;
  // A booking date is a calendar day, not a UTC timestamp.
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (date.getFullYear() !== Number(year) ||
      date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day)) {
    return '—';
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  }).format(date);
};

export const getAvailableEventTickets = (
  event: {event_ticket_type?: string; ticket?: EventTicket[]} | undefined,
  eventDate: string,
): EventTicket[] => {
  const tickets = event?.ticket ?? [];
  return event?.event_ticket_type === 'recurring'
    ? tickets.filter(ticket => ticket.event_date === eventDate)
    : tickets;
};

// History responses omit event_ticket_type. Use booking data while the full
// event loads, and recover legacy recurring dates from the exact booked ticket.
export const getTicketHistoryDateLabel = (
  event: {event_ticket_type?: string; ticket?: EventTicket[]},
  booking: {event_date?: string | null; event_ticket_details?: string | any[]},
): string | null => {
  if (event.event_ticket_type === 'paid') return null;
  let details: any[] = [];
  try {
    const parsed = typeof booking.event_ticket_details === 'string'
      ? JSON.parse(booking.event_ticket_details) : booking.event_ticket_details;
    if (Array.isArray(parsed)) details = parsed;
  } catch {}
  const dates = details.filter(detail => Number(detail.buySeats) > 0).map(detail =>
    detail.event_date || event.ticket?.find(ticket =>
      String(ticket.id) === String(detail.ticket_id))?.event_date,
  );
  const recoveredDate = dates.length > 0 && dates.every(date => date && date === dates[0])
    ? dates[0] : undefined;
  return getRecurringTicketDateLabel('recurring', booking.event_date, recoveredDate);
};

export const buildEventTicketData = (
  tickets: EventTicket[],
  quantities: Record<string, number>,
) => tickets.map(ticket => {
  const buySeats = quantities[ticket.ticketname] ?? 0;
  const perSeatAmount = Number(ticket.per_amount);
  return {
    buySeats,
    ticketname: ticket.ticketname,
    perSeat_amount: perSeatAmount,
    totalTicket: Number(ticket.ticketnumber) - buySeats,
    ticket_id: ticket.id,
    totalAmount: perSeatAmount * buySeats,
  };
});

// Paid events start at start_time. Recurring events start at start_time's
// time of day on the selected date, and only if that date has tickets.
export const hasEventStarted = (
  event: {event_ticket_type?: string; start_time?: string; ticket?: EventTicket[]} | undefined,
  eventDate: string,
  now: Date = new Date(),
): boolean => {
  const start = event?.start_time ? new Date(event.start_time) : null;
  if (!start || Number.isNaN(start.getTime())) return false;
  if (event?.event_ticket_type !== 'recurring') return now > start;
  // The API sends event_date as 'YYYY-MM-DD 00:00:00', so compare the day only.
  const selectedDay = eventDate.slice(0, 10);
  const match = selectedDay.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match || !event.ticket?.some(ticket => ticket.event_date?.slice(0, 10) === selectedDay)) {
    return false;
  }
  const [, year, month, day] = match;
  const sessionStart = new Date(Number(year), Number(month) - 1, Number(day),
    start.getHours(), start.getMinutes());
  return now > sessionStart;
};
