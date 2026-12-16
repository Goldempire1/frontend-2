import { render } from "@testing-library/react";
import Loading from "./loading";

describe("app/loading", () => {
  it("mounts without errors", () => {
    const { container } = render(<Loading />);
    expect(container.firstChild).not.toBeNull();
  });
});
