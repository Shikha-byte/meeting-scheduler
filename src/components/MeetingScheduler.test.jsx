import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import MeetingScheduler from "../components/MeetingScheduler";
import * as participantAPI from "../api/participants";

// Mock the participants API
jest.mock("../api/participants", () => ({
  fetchParticipants: jest.fn(),
}));

// Mock utility functions
jest.mock("../utils/timeUtils", () => ({
  formatLocalTime: jest.fn((date, timezone) => `${date.toISOString()} (${timezone})`),
  isWithinWorkingHours: jest.fn(() => true),
}));

const mockParticipants = [
  { name: "Alice", timezone: "Asia/Kolkata" },
  { name: "Bob", timezone: "America/New_York" },
];

describe("MeetingScheduler Component", () => {
  beforeEach(() => {
    participantAPI.fetchParticipants.mockResolvedValue(mockParticipants);
  });

  it("renders the heading and input", async () => {
    render(<MeetingScheduler />);

    const heading = screen.getByText("Meeting Scheduler");
    expect(heading).toBeInTheDocument();

    const input = screen.getByLabelText("Select Meeting Time (UTC):");
    expect(input).toBeInTheDocument();

    await waitFor(() =>
      expect(screen.getByText(/Suggested Common Slot/i)).toBeInTheDocument()
    );
  });

  it("renders participant names in table", async () => {
    render(<MeetingScheduler />);

    await waitFor(() => {
      expect(screen.getByText("Alice")).toBeInTheDocument();
      expect(screen.getByText("Bob")).toBeInTheDocument();
    });
  });
});
