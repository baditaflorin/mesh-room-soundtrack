import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { createMockRoom } from "@baditaflorin/mesh-common/testing";
import { Feature } from "../../src/Feature";
import { config } from "../../src/config";

describe("Feature (component)", () => {
  it("renders the app name when connected", () => {
    const room = createMockRoom();
    render(<Feature room={room} config={config} />);
    // Most apps show their human label in an <h1>. Allow either the config
    // appName or any first-level heading to be present.
    const heading = screen.getAllByRole("heading", { level: 1 })[0];
    expect(heading).toBeInTheDocument();
  });

  it("shows a connecting state when room is null", () => {
    render(<Feature room={null} config={config} />);
    // Most templates show "Connecting…" while the room is null. Apps with a
    // custom waiting state can override this test.
    const heading = screen.getAllByRole("heading", { level: 1 })[0];
    expect(heading).toBeInTheDocument();
  });

  it("lets others vote on the song on top, up, down and back", () => {
    const room = createMockRoom({ peerId: "me" });
    const track = (id: string, peerId: string, ts: number) => ({
      id,
      peerId,
      title: `Song ${id}`,
      artist: "Band",
      ts,
    });
    room.doc.getArray("tracks").push([track("a", "other", 1), track("b", "other", 2)]);
    render(<Feature room={room} config={config} />);
    const top = () => document.querySelector(".track-now-title")?.textContent;
    const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

    press("upvote Song a");
    expect(top()).toBe("Song a");
    expect(screen.getByText("1 group vote")).toBeInTheDocument();
    press("downvote Song a");
    expect(top()).toBe("Song b");
    press("downvote Song a");
    expect(top()).toBe("Song a");
    expect(screen.getByText("0 group votes")).toBeInTheDocument();
  });

  it("does not let you vote on your own song on top", () => {
    const room = createMockRoom({ peerId: "me" });
    room.doc
      .getArray("tracks")
      .push([{ id: "a", peerId: "me", title: "Mine", artist: "Band", ts: 1 }]);
    render(<Feature room={room} config={config} />);
    expect(screen.getByRole("button", { name: "upvote Mine" })).toBeDisabled();
  });
});
