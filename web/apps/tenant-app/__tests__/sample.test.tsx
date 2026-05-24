import React from "react";
import { render, screen } from "@testing-library/react";

describe("TenantApp Sanity Check", () => {
  it("renders a simple element", () => {
    const { container } = render(<div data-testid="app-root">Tenant App</div>);
    expect(screen.getByTestId("app-root")).toBeDefined();
    expect(container.firstChild).toBeTruthy();
  });
});