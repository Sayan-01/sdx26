import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PayNoticeButton from "@/app/portal/_components/pay-notice-button";

describe("PayNoticeButton", () => {
  it("renders the button with the given label", () => {
    render(
      <PayNoticeButton
        milestoneTitle="Design Phase"
        amount={500}
        label="Pay Now"
      />
    );

    expect(screen.getByRole("button", { name: "Pay Now" })).toBeInTheDocument();
  });

  it("opens the payment notice popup when clicked and triggers onReportPaid", async () => {
    const user = userEvent.setup();
    const handleReportPaid = jest.fn();

    render(
      <PayNoticeButton
        milestoneTitle="Design Phase"
        amount={500}
        label="Pay Now"
        onReportPaid={handleReportPaid}
      />
    );

    // Initially, the notice popup should not be visible
    expect(screen.queryByText("Payment requested")).not.toBeInTheDocument();

    // Click the "Pay Now" button
    await user.click(screen.getByRole("button", { name: "Pay Now" }));

    // Popup should open and show milestone details
    expect(screen.getByText("Payment requested")).toBeInTheDocument();
    expect(screen.getByText("Design Phase")).toBeInTheDocument();
    expect(screen.getByText("$500")).toBeInTheDocument();

    // Click "I Have Paid" inside the popup
    await user.click(screen.getByRole("button", { name: "I Have Paid" }));

    // Callback should be called once, and popup should close
    expect(handleReportPaid).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Payment requested")).not.toBeInTheDocument();
  });
});
