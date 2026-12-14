// Booking rules for the free chat. Edit here, then redeploy (see _booking/README.md).
// Anything already in the hello@automait.au Google Calendar (meetings, "Busy" blocks you add yourself) also blocks time.
export const RULES = {
  tz: 'Australia/Melbourne',
  days: [1, 2, 3, 4, 5],          // Mon to Fri (0 = Sunday)
  start: '09:00',                  // first possible start, Melbourne time
  end: '17:00',                    // calls must finish by this time
  minutes: 20,                     // length of the call
  buffer: 15,                      // free minutes kept before and after every call and calendar event
  step: 30,                        // a start time every 30 minutes
  noticeBusinessDays: 1,           // earliest booking is the next business day
  horizonDays: 21,                 // bookable up to 3 weeks ahead
  // Whole days off. Victorian public holidays to the end of January 2027 are in already; add your own as 'YYYY-MM-DD'.
  blocked: ['2026-12-25', '2026-12-28', '2027-01-01', '2027-01-26'],
};
