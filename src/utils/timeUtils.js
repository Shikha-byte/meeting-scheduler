// Function to check if the given date (in a given time zone) falls within working hours (9 AM to 6 PM)
export function isWithinWorkingHours(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    hour12: false,
    timeZone,
  }).formatToParts(date);

  const hourPart = parts.find((p) => p.type === "hour");
  const hour = parseInt(hourPart?.value, 10);

  return hour >= 9 && hour < 18; // 9 AM to 5:59 PM
}
// Function to format the given date into a readable string in a specific time zone
export function formatLocalTime(date, timeZone) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium", // Example: "Aug 5, 2025"
    timeStyle: "short", // Example: "1:00 PM"
    timeZone, // Convert and format the time in this time zone
  }).format(date);
}
