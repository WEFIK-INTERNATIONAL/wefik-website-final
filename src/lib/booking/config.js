// When WEFIK takes calls. Change these to change what visitors can book.
export const BOOKING = {
  timeZone: "Asia/Kolkata",
  // Fixed offset for the time zone above (India has no daylight saving).
  utcOffsetMinutes: 330,
  duration: 30, // minutes per call
  days: [1, 2, 3, 4, 5], // Monday to Friday (0 = Sunday)
  start: "10:00",
  end: "19:00",
  noticeHours: 4, // earliest booking from now
  horizonDays: 30, // how far ahead visitors can book
  buffer: 15, // minutes kept free before and after every call
};

export const MEETING_TYPES = ["meet", "zoom", "phone", "whatsapp", "telegram"];
export const NEEDS_PHONE = ["phone", "whatsapp", "telegram"];
