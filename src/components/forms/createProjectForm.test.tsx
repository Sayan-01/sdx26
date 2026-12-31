import { render, screen, waitFor } from "@testing-library/react";
import CreateProjectForm from "./createProjectForm";
import { createProject } from "@server/projects";
import userEvent from "@testing-library/user-event";

const validFormData = {
  projectName: "Website Redesign",
  projectDescription: "UI/UX and frontend development",
  clientName: "John Smith",
  clientEmail: "john@example.com",
};

jest.mock("../../../server/projects", () => ({
  createProject: jest.fn(),
}));

describe("CreateProjectForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render the form basics", () => {
    render(<CreateProjectForm />);
    expect(screen.getByText("Initialize Project")).toBeInTheDocument();
    expect(screen.getByText("Project Details")).toBeInTheDocument();
    expect(screen.getByText("Client Identity")).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: /Initialize Workspace/i,
      }),
    ).toBeInTheDocument();
  });

  it("should render the form inputs", () => {
    render(<CreateProjectForm />);
    expect(screen.getByPlaceholderText("e.g. Q1 Brand Identity")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("e.g. Strategy, UI/UX and Asset Delivery")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("e.g. Sarah J. Parker")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("client@agency.com")).toBeInTheDocument();
  });

  it("should show an error for invalid email address", async () => {
    const user = userEvent.setup();

    render(<CreateProjectForm />);

    await user.type(screen.getByPlaceholderText("e.g. Q1 Brand Identity"), "Website");
    await user.type(screen.getByPlaceholderText("e.g. Sarah J. Parker"), "John");
    await user.type(screen.getByPlaceholderText("client@agency.com"), "invalid-email");
    await user.click(
      screen.getByRole("button", {
        name: /Initialize Workspace/i,
      }),
    );

    expect(await screen.findByText("Invalid client email address")).toBeInTheDocument();

    expect(createProject).not.toHaveBeenCalled();
  });

  it("should call createProject with valid form data", async () => {
    const user = userEvent.setup();

    (createProject as jest.Mock).mockResolvedValue({
      success: true,
      projectId: "project-123",
      magicToken: "token-123",
    });

    render(<CreateProjectForm />);
    await user.type(screen.getByPlaceholderText("e.g. Q1 Brand Identity"), validFormData.projectName);
    await user.type(screen.getByPlaceholderText("e.g. Strategy, UI/UX and Asset Delivery"), validFormData.projectDescription);
    await user.type(screen.getByPlaceholderText("e.g. Sarah J. Parker"), validFormData.clientName);
    await user.type(screen.getByPlaceholderText("client@agency.com"), validFormData.clientEmail);

    await user.click(
      screen.getByRole("button", {
        name: /Initialize Workspace/i,
      }),
    );

    await waitFor(() => {
      expect(createProject).toHaveBeenCalledWith(validFormData);
    });
  });


});
