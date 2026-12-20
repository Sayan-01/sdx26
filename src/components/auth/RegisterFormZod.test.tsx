import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { signIn } from "next-auth/react";
import RegisterForm from "./RegisterFormZod";
import { IsUserEmailExist, sendCodeThroughNodemailer } from "../../lib/queries";
import { generateVerificationToken } from "../../utils/token";

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

jest.mock("next-auth/react", () => ({
  signIn: jest.fn(),
}));

jest.mock("./Socials", () => () => null);

jest.mock("../../lib/queries", () => ({
  IsUserEmailExist: jest.fn(),
  sendCodeThroughNodemailer: jest.fn(),
}));

jest.mock("../../utils/token", () => ({
  generateVerificationToken: jest.fn(),
}));

describe("RegisterFormZod", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (IsUserEmailExist as jest.Mock).mockResolvedValue(false);
    (generateVerificationToken as jest.Mock).mockResolvedValue({
      otp: "123456",
      expires: new Date(Date.now() + 600000),
    });
    (sendCodeThroughNodemailer as jest.Mock).mockResolvedValue({ status: 200 });
  });

  it("renders the form", () => {
    render(<RegisterForm />);
    expect(screen.getByRole("heading", { name: "Create your account" })).toBeInTheDocument();
  });

  it("should render all input fields", () => {
    render(<RegisterForm />);

    expect(screen.getByPlaceholderText("Your name")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("youremail@gmail.com")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Password")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("OTP")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /continue/i })).toBeInTheDocument();
  });

  it("renders login link", () => {
    render(<RegisterForm />);
    expect(screen.getByRole("link", { name: "Login" })).toHaveAttribute("href", "/auth/login");
  });

  it("should show error when email already exists", async () => {
    const user = userEvent.setup();
    (IsUserEmailExist as jest.Mock).mockResolvedValue(true);

    render(<RegisterForm />);

    await user.type(screen.getByPlaceholderText("youremail@gmail.com"), "test@gmail.com");
    await user.click(screen.getByText("Send code"));

    expect(await screen.findByText("Email already exist")).toBeInTheDocument();
    expect(generateVerificationToken).not.toHaveBeenCalled();
  });

  it("shows error when email is empty", async () => {
    const user = userEvent.setup();

    render(<RegisterForm />);

    await user.click(screen.getByText("Send code"));

    expect(await screen.findByText("Please enter your email first.")).toBeInTheDocument();
  });

  it("sends OTP successfully", async () => {
    const user = userEvent.setup();

    render(<RegisterForm />);

    await user.type(screen.getByPlaceholderText("Your name"), "Sayan");
    await user.type(screen.getByPlaceholderText("youremail@gmail.com"), "test@gmail.com");
    await user.click(screen.getByText("Send code"));

    await waitFor(() => {
      expect(generateVerificationToken).toHaveBeenCalled();
      expect(sendCodeThroughNodemailer).toHaveBeenCalledWith("test@gmail.com", "Sayan", "123456");
    });
  });

  // 7. OTP sending failure
  it("shows error when OTP email sending fails", async () => {
    const user = userEvent.setup();
    (sendCodeThroughNodemailer as jest.Mock).mockResolvedValue({ status: 500 });

    render(<RegisterForm />);

    await user.type(screen.getByPlaceholderText("youremail@gmail.com"), "test@gmail.com");
    await user.click(screen.getByText("Send code"));

    expect(await screen.findByText("Something was wrong via send email")).toBeInTheDocument();
  });

  // 8. OTP mismatch
  it("shows error when OTP does not match", async () => {
    const user = userEvent.setup();

    render(<RegisterForm />);

    await user.type(screen.getByPlaceholderText("Your name"), "Sayan");
    await user.type(screen.getByPlaceholderText("youremail@gmail.com"), "test@gmail.com");
    await user.type(screen.getByPlaceholderText("Password"), "Password123");
    await user.type(screen.getByPlaceholderText("OTP"), "999999");
    await user.click(screen.getByText("Send code"));

    await waitFor(() => {
      expect(sendCodeThroughNodemailer).toHaveBeenCalled();
    });

    await user.click(screen.getByRole("button", { name: /continue/i }));

    expect(await screen.findByText("OTP does not match")).toBeInTheDocument();
  });

  // 9. Email mismatch
  it("shows error when email does not match previously verified email", async () => {
    const user = userEvent.setup();

    render(<RegisterForm />);

    await user.type(screen.getByPlaceholderText("Your name"), "Sayan");
    await user.type(screen.getByPlaceholderText("youremail@gmail.com"), "first@gmail.com");
    await user.click(screen.getByText("Send code"));

    await waitFor(() => {
      expect(sendCodeThroughNodemailer).toHaveBeenCalled();
    });

    await user.clear(screen.getByPlaceholderText("youremail@gmail.com"));
    await user.type(screen.getByPlaceholderText("youremail@gmail.com"), "second@gmail.com");
    await user.type(screen.getByPlaceholderText("Password"), "Password123");
    await user.type(screen.getByPlaceholderText("OTP"), "123456");
    await user.click(screen.getByRole("button", { name: /continue/i }));

    expect(await screen.findByText("Email does not match")).toBeInTheDocument();
  });

  // 10. Successful registration
  it("registers user and redirects after successful registration", async () => {
    const user = userEvent.setup();

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ message: "Registration successful" }),
    }) as jest.Mock;
    (signIn as jest.Mock).mockResolvedValue({ ok: true });

    render(<RegisterForm />);

    await user.type(screen.getByPlaceholderText("Your name"), "Sayan");
    await user.type(screen.getByPlaceholderText("youremail@gmail.com"), "test@gmail.com");
    await user.type(screen.getByPlaceholderText("Password"), "Password123");
    await user.click(screen.getByText("Send code"));

    await waitFor(() => {
      expect(sendCodeThroughNodemailer).toHaveBeenCalled();
    });

    await user.type(screen.getByPlaceholderText("OTP"), "123456");
    await user.click(screen.getByRole("button", { name: /continue/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "/api/auth/register",
        expect.objectContaining({ method: "POST" })
      );
      expect(signIn).toHaveBeenCalledWith(
        "credentials",
        expect.objectContaining({
          email: "test@gmail.com",
          password: "Password123",
          redirect: false,
        })
      );
      expect(mockPush).toHaveBeenCalledWith("/create-agency");
    });
  });

  // 11. Registration API failure
  it("shows API error when registration fails", async () => {
    const user = userEvent.setup();

    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ message: "Registration failed" }),
    }) as jest.Mock;

    render(<RegisterForm />);

    await user.type(screen.getByPlaceholderText("Your name"), "Sayan");
    await user.type(screen.getByPlaceholderText("youremail@gmail.com"), "test@gmail.com");
    await user.type(screen.getByPlaceholderText("Password"), "Password123");
    await user.click(screen.getByText("Send code"));

    await waitFor(() => {
      expect(sendCodeThroughNodemailer).toHaveBeenCalled();
    });

    await user.type(screen.getByPlaceholderText("OTP"), "123456");
    await user.click(screen.getByRole("button", { name: /continue/i }));

    expect(await screen.findByText("Registration failed")).toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();
  });
});
