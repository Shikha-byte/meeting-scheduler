export async function fetchParticipants() {
  // Simulate API fetch
  return [
    { name: "Mark", timezone: "America/New_York" }, // UTC-4
    { name: "Claude", timezone: "Europe/London" }, // UTC+1
    // { name: "Chitra", timezone: "Asia/Kolkata" }, UTC+5
    { name: "Max", timezone: "Asia/Tokyo" }, // UTC+9
    //{ name: "ABC", timezone: "America/New_York" },
  ];
}
