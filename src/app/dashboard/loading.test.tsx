import { render } from "@testing-library/react";
import DashboardLoading from "./loading";

describe("dashboard/loading", () => {
  it("mounts without errors", () => {
    const { container } = render(<DashboardLoading />);
    expect(container.firstChild).not.toBeNull();
  });
});
