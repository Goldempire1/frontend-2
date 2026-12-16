import { render } from "@testing-library/react";
import MilestonesLoading from "./loading";

describe("milestones/loading", () => {
  it("mounts without errors", () => {
    const { container } = render(<MilestonesLoading />);
    expect(container.firstChild).not.toBeNull();
  });
});
