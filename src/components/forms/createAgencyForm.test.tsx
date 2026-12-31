import { render, screen, waitFor } from "@testing-library/react";
import CreateAgencyForm from "./createAgencyForm";
import userEvent from "@testing-library/user-event";
import { createAgency } from "../../lib/queries";

const mockPush = jest.fn();
const mockUpdate = jest.fn();

jest.mock("../../lib/queries", () => ({
  createAgency: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

jest.mock("next-auth/react", () => ({
  useSession: () => ({
    data: null,
    update: mockUpdate,
  }),
}));



describe("createAgencyForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders login heading, inputs, submit button, and register link", () => {
    render(<CreateAgencyForm />);

    expect(screen.getByText("Setup your agency")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Pixel Perfect Studio")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("https://example.com/logo.png")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Finish Setup/i })).toBeInTheDocument();
  });

  it("should show and error when agency name is empty", async () => {
    const user = userEvent.setup();

    render(<CreateAgencyForm />);

    await user.click(screen.getByRole("button", { name: /Finish Setup/i }));

    expect(screen.getByText("Agency name is required")).toBeInTheDocument();
  });

  it("should create an agency and update the session", async () => {
    const user = userEvent.setup();

    (createAgency as jest.Mock).mockResolvedValue({
      agency: {
        id: "agency-123",
        slug: "pixel-perfect",
      },
      error: null,
    });

    render(<CreateAgencyForm />);

    await user.type(screen.getByPlaceholderText("Pixel Perfect Studio"), "Pixel Perfect Studio");
    await user.type(screen.getByPlaceholderText("https://example.com/logo.png"), "https://example.com/logo.png");

    await user.click(screen.getByRole("button", { name: /Finish Setup/i }));
    await waitFor(() => {
      expect(createAgency).toHaveBeenCalledWith({
        name: "Pixel Perfect Studio",
        logoUrl: "https://example.com/logo.png",
      });
    });

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith({
        agencyId: "agency-123",
        agencySlug: "pixel-perfect",
      });

      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });

   it("should display an error when agency creation fails", async () => {
     const user = userEvent.setup();

     (createAgency as jest.Mock).mockResolvedValue({
       error: "Agency creation failed",
       agency: null,
     });

     render(<CreateAgencyForm />);

     await user.type(screen.getByPlaceholderText("Pixel Perfect Studio"), "Pixel Perfect");

     await user.click(screen.getByRole("button", { name: /finish setup/i }));

     expect(await screen.findByText("Agency creation failed")).toBeInTheDocument();

     expect(mockPush).not.toHaveBeenCalled();
     expect(mockUpdate).not.toHaveBeenCalled();
   });

});

