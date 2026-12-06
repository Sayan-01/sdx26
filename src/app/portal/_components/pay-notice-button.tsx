"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CreditCard, CheckCircle2 } from "lucide-react";

interface PayNoticeButtonProps {
  milestoneTitle: string;
  amount: number;
  label?: string;
  className?: string;
  showIcon?: boolean;
  onReportPaid?: () => void;
}

export default function PayNoticeButton({ milestoneTitle, amount, label = "Pay Now", className, showIcon = false, onReportPaid }: PayNoticeButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        size="sm"
        onClick={() => setOpen(true)}
        className={className || "h-8 rounded-md bg-zinc-900 px-4 text-xs font-medium text-white hover:bg-zinc-700"}
      >
        {showIcon && <CreditCard className="mr-1.5 h-3.5 w-3.5" />}
        {label}
      </Button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
      >
        <DialogContent className="sm:max-w-[400px] border-zinc-200 bg-white p-6 text-zinc-950 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950 dark:text-white">
          <DialogHeader className="space-y-1.5">
            <DialogTitle className="text-lg font-semibold tracking-tight">Payment requested</DialogTitle>

            <DialogDescription className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">Complete the payment for this milestone to proceed.</DialogDescription>
          </DialogHeader>

          <div className="mt-3 space-y-4">
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{milestoneTitle}</p>

              <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">${Number(amount || 0).toLocaleString()}</p>

              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Amount due</p>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">How to complete payment</p>

              <p className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                Transfer the amount to your agency&apos;s bank account or UPI. Once paid, submit your transaction reference (UTR/UPI) and payment receipt for verification.
              </p>

              <p className="text-xs text-zinc-500 dark:text-zinc-500">Deliverables will be unlocked after your agency verifies the payment.</p>
            </div>
          </div>

          <DialogFooter className="mt-2 flex-row gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1 sm:flex-none"
            >
              Close
            </Button>

            {onReportPaid && (
              <Button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onReportPaid();
                }}
                className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700 sm:flex-none"
              >
                <CheckCircle2 className="mr-1.5 h-4 w-4" />I Have Paid
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
