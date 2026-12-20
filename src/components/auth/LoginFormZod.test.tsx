import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginForm from "./LoginFormZod";

const mockPush = jest.fn();
const mockRefresh = jest.fn();
let mockSearchParamsMap: Record<string, string> = {};

jest.mock("next/font/google", () => ({
  Paytone_One: () => ({ className: "mock-paytone" }),
}));

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
  useSearchParams: () => ({
    get: (key: string) => mockSearchParamsMap[key] ?? null,
  }),
}));

jest.mock("./Socials", () => {
  return function MockSocials() {
    return <div data-testid="mock-socials" />;
  };
});

describe("LoginFormZod", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParamsMap = {};
    global.fetch = jest.fn();
  });

  it("renders login heading, inputs, submit button, and register link", () => {
    render(<LoginForm />);

    expect(screen.getByText("Welcome back")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("youremail@gmail.com")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Login/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Register" })).toHaveAttribute(
      "href",
      "/auth/register"
    );
  });

  it("prefills email and preserves callbackUrl from search params", () => {
    mockSearchParamsMap = {
      email: "user@example.com",
      callbackUrl: "/dashboard/projects",
    };

    render(<LoginForm />);

    expect(screen.getByPlaceholderText("youremail@gmail.com")).toHaveValue(
      "user@example.com"
    );
    expect(screen.getByRole("link", { name: "Register" })).toHaveAttribute(
      "href",
      "/auth/register?callbackUrl=%2Fdashboard%2Fprojects"
    );
  });

  it("shows validation errors for invalid email and short password without calling fetch", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(
      screen.getByPlaceholderText("youremail@gmail.com"),
      "not-an-email"
    );
    await user.type(screen.getByPlaceholderText("Password"), "123");
    await user.click(screen.getByRole("button", { name: /Login/i }));

    await waitFor(() => {
      expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
      expect(screen.getByText(/6 characters/i)).toBeInTheDocument();
    });

    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("submits credentials, shows success, and redirects to /dashboard", async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ message: "Login successful" }),
    });

    render(<LoginForm />);

    await user.type(
      screen.getByPlaceholderText("youremail@gmail.com"),
      "user@example.com"
    );
    await user.type(screen.getByPlaceholderText("Password"), "secret123");
    await user.click(screen.getByRole("button", { name: /Login/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: "user@example.com",
          password: "secret123",
        }),
      });
      expect(screen.getByText("Login successful")).toBeInTheDocument();
      expect(mockRefresh).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("shows API error message when login fails", async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      json: async () => ({ message: "Invalid credentials" }),
    });

    render(<LoginForm />);

    await user.type(
      screen.getByPlaceholderText("youremail@gmail.com"),
      "user@example.com"
    );
    await user.type(screen.getByPlaceholderText("Password"), "wrongpass");
    await user.click(screen.getByRole("button", { name: /Login/i }));

    await waitFor(() => {
      expect(screen.getByText("Invalid credentials")).toBeInTheDocument();
      expect(mockPush).not.toHaveBeenCalled();
    });
  });
});
