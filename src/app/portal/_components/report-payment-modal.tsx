"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, CheckCircle2, AlertCircle } from "lucide-react";
import { uploadToImageKit } from "@/lib/imagekit-client";
import { reportManualPayment } from "@/app/portal/payments/actions";
import { toast } from "sonner";

interface ReportPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  milestoneId: string;
  milestoneTitle: string;
  amount: number;
  rejectionReason?: string | null;
  onSuccess?: (payment: {
    id: string;
    status: string;
    gatewayPaymentId: string | null;
    receiptUrl: string | null;
  }) => void;
}

export default function ReportPaymentModal({
  open,
  onOpenChange,
  projectId,
  milestoneId,
  milestoneTitle,
  amount,
  rejectionReason,
  onSuccess,
}: ReportPaymentModalProps) {
  const [reference, setReference] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reference.trim()) {
      toast.error("Please enter your transaction reference (UTR / UPI Ref)");
      return;
    }
    if (!file) {
      toast.error("Please attach a payment screenshot or slip");
      return;
    }

    setSubmitting(true);
    try {
      const toastId = toast.loading("Uploading payment proof...");
      const uploadRes = await uploadToImageKit(file, {
        projectId,
        folder: "/payment-receipts",
        onProgress: (p) => setUploadProgress(p),
      });
      toast.dismiss(toastId);

      const res = await reportManualPayment({
        milestoneId,
        reference: reference.trim(),
        receiptUrl: uploadRes.url,
      });

      if (res.error) {
        toast.error(res.error);
        return;
      }

      toast.success("Payment reported! Waiting for agency verification.");
      setReference("");
      setFile(null);
      setUploadProgress(null);
      onOpenChange(false);
      if (res.payment && onSuccess) {
        onSuccess(res.payment);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to submit payment proof");
    } finally {
      setSubmitting(false);
      setUploadProgress(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#151518] border-zinc-800 text-zinc-100 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-white">
            Report Payment — {milestoneTitle}
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-400">
            Submit your transaction reference and payment slip for{" "}
            <span className="text-white font-semibold">${amount.toLocaleString()}</span>.
            Deliverables will unlock once the agency verifies receipt.
          </DialogDescription>
        </DialogHeader>

        {rejectionReason && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300">
            <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-rose-200">Previous submission rejected</p>
              <p className="mt-0.5 text-rose-300/90">{rejectionReason}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="payment-ref" className="text-xs text-zinc-300">
              Transaction Reference (UTR / UPI Ref / Bank Ref) *
            </Label>
            <Input
              id="payment-ref"
              placeholder="e.g. 412345678901 or UPI/123456"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              disabled={submitting}
              className="bg-[#19191b] border-zinc-800 text-zinc-100 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="payment-slip" className="text-xs text-zinc-300">
              Payment Screenshot or Slip *
            </Label>
            <label
              htmlFor="payment-slip"
              className="flex items-center justify-between gap-3 p-3 rounded-lg border border-dashed border-zinc-700 bg-[#19191b] hover:border-indigo-500/50 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {file ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                ) : (
                  <Upload className="h-4 w-4 text-zinc-400 shrink-0" />
                )}
                <span className="text-xs text-zinc-300 truncate">
                  {file ? file.name : "Choose screenshot or PDF slip..."}
                </span>
              </div>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-indigo-400 shrink-0">
                Browse
              </span>
              <input
                id="payment-slip"
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                disabled={submitting}
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>

            {uploadProgress !== null && (
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[10px] text-zinc-400">
                  <span>Uploading proof...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
              className="text-zinc-400 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                  Submitting...
                </>
              ) : (
                "Submit Payment Proof"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
