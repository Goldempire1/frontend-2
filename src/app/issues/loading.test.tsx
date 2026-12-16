import { render } from "@testing-library/react";
import IssuesLoading from "./loading";

describe("issues/loading", () => {
  it("mounts without errors", () => {
    const { container } = render(<IssuesLoading />);
    expect(container.firstChild).not.toBeNull();
  });
});
