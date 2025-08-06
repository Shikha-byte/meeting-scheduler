import React, { useEffect, useState } from "react";
import { fetchParticipants } from "../api/participants";
import { formatLocalTime, isWithinWorkingHours } from "../utils/timeUtils";

const MeetingScheduler = () => {
  const [participants, setParticipants] = useState([]);

  const getInitialUTCTime = () => getNextHourUTC();

  const [utcTime, setUtcTime] = useState(getInitialUTCTime());
  const [suggestedTime, setSuggestedTime] = useState(null);

  function getNextHourUTC() {
    const now = new Date();
    now.setMinutes(0, 0, 0);
    now.setHours(now.getHours() + 1);
    return now.toISOString();
  }

  useEffect(() => {
    async function loadData() {
      const data = await fetchParticipants();
      setParticipants(data);

      const initialSuggestedTime = suggestTime(data);
      setSuggestedTime(initialSuggestedTime); // ✅ set it here manually
    }
    loadData();
  }, []);

  //Re-validate suggested slot after data or time change
  useEffect(() => {
    if (!utcTime || participants.length === 0) return;

    const isCurrentSuggestedValid = utcTime
      ? participants.every((p) =>
          isWithinWorkingHours(new Date(utcTime), p.timezone)
        )
      : false;

    console.log("Valid UTC selected time for all?", isCurrentSuggestedValid);

    if (!isCurrentSuggestedValid) {
      const newSuggestedTime = suggestTime(participants, new Date(utcTime));
      console.log("New Suggested Time:", newSuggestedTime);
      setSuggestedTime(newSuggestedTime);
    } else {
      setSuggestedTime(utcTime); // if selected time is valid, suggest that!
    }
  }, [participants, utcTime]); //when participants or selected time changes

  function suggestTime(participantList, startFrom = new Date()) {
    const date = new Date(startFrom);
    date.setMinutes(0, 0, 0); // clear minutes/seconds
    date.setHours(date.getHours() + 1); // start from next hour

    const MAX_ATTEMPTS = 72 * 2; // every 30 mins over 72 hours
    let fallback = null;

    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      const testTime = new Date(date.getTime() + i * 30 * 60 * 1000);

      const unavailable = participantList.filter(
        (p) => !isWithinWorkingHours(testTime, p.timezone)
      );

      if (unavailable.length === 0) {
        console.log("Found perfect time:", testTime.toISOString());
        return testTime.toISOString();
      }

      // Save best fallback
      if (!fallback || unavailable.length < fallback.unavailableCount) {
        fallback = {
          time: testTime,
          unavailableCount: unavailable.length,
        };
      }
    }

    if (fallback) {
      console.log(
        `⚠️ No perfect slot. Best fallback: ${fallback.time.toISOString()} (${
          fallback.unavailableCount
        } unavailable)`
      );
      return fallback.time.toISOString();
    }

    console.log("No valid slot found.");
    return null;
  }

  const handleTimeChange = (e) => {
    const selected = e.target.value;
    if (!selected) return;
    //console.log("Handle chnage called")

    const localDate = new Date(selected);
    const utcISOString = new Date(
      localDate.getTime() - localDate.getTimezoneOffset() * 60000
    ).toISOString();

    if (new Date(utcISOString) < new Date()) {
      alert("Please select a future time.");
      return;
    }

    setUtcTime(utcISOString);
  };

  const meetingDate = new Date(utcTime);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6 text-center">Meeting Scheduler</h1>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <div className="md:w-1/3">
          <label htmlFor="meeting-time" className="block font-semibold mb-2">
            Select Meeting Time (UTC):
          </label>
          <input
            id="meeting-time"
            type="datetime-local"
            value={new Date(utcTime).toISOString().slice(0, 16)}
            onChange={handleTimeChange}
            min={new Date().toISOString().slice(0, 16)}
            className="w-full border rounded px-3 py-2 shadow no-clear"
          />

          {/* Suggested Common Slot */}
          <div className="mt-4 bg-green-100 p-4 rounded-md">
            ✅ <strong>Suggested Common Slot:</strong>
            <br />
            {suggestedTime ? (
              <span className="text-green-700 font-medium">
                {new Date(suggestedTime).toUTCString()}
              </span>
            ) : (
              <span className="text-red-600 font-medium">
                No common slot available
              </span>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="md:w-2/3 overflow-x-auto">
          <table className="w-full border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-4 py-2 text-left">Participant</th>
                <th className="border px-4 py-2 text-left">Local Time</th>
                <th className="border px-4 py-2 text-left">Working Hours</th>
              </tr>
            </thead>
            <tbody>
              {participants.map((p) => {
                const localTime = formatLocalTime(meetingDate, p.timezone);
                const isWorking = isWithinWorkingHours(meetingDate, p.timezone);
                return (
                  <tr
                    key={p.name}
                    className={isWorking ? "bg-green-50" : "bg-red-50"}
                  >
                    <td className="border px-4 py-2 font-medium">
                      {p.name}{" "}
                      <span className="text-xs text-gray-500">
                        ({p.timezone})
                      </span>
                    </td>
                    <td className="border px-4 py-2">{localTime}</td>
                    <td className="border px-4 py-2">
                      {isWorking ? (
                        <span className="text-green-700 font-semibold">
                          ✔ Yes
                        </span>
                      ) : (
                        <span className="text-red-600 font-semibold">✘ No</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MeetingScheduler;
