import { useSearchParams } from "react-router-dom";
import { PaymentIssueView } from "../components/errors/ErrorPageShell";

export default function PaymentCancelled({
  defaultVariant = "cancelled",
}: {
  defaultVariant?: "cancelled" | "failed";
}) {
  const [params] = useSearchParams();
  const paramReason = params.get("reason");
  const reason =
    paramReason === "failed"
      ? "failed"
      : paramReason === "cancelled"
        ? "cancelled"
        : defaultVariant;
  return <PaymentIssueView reason={reason} />;
}
