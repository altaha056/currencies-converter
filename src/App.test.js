import { render, screen } from "@testing-library/react";
import App from "./App";

beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      status: 200,
      statusText: "OK",
      json: () =>
        Promise.resolve([
          { date: "2026-06-09", base: "USD", quote: "EUR", rate: 0.86 },
          { date: "2026-06-09", base: "USD", quote: "GBP", rate: 0.74 },
          { date: "2026-06-09", base: "USD", quote: "JPY", rate: 159 },
        ]),
    }),
  );
});

test("renders the converter heading", () => {
  render(<App />);
  expect(screen.getByText(/Currency Converter/i)).toBeInTheDocument();
});
