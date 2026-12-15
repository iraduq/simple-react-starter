import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { Alert } from "../feedback";

interface LoginErrorAlertProps {
  loginError: { message: string; deactivated: boolean };
}

export default function LoginErrorAlert({ loginError }: LoginErrorAlertProps) {
  return (
    <Alert
      variant={loginError.deactivated ? "warning" : "error"}
      icon={loginError.deactivated ? ShieldAlert : undefined}
      title={loginError.deactivated ? "Cont dezactivat" : "Nu te-am putut autentifica"}
      message={loginError.message}
      className="mb-5"
      extra={
        loginError.deactivated ? (
          <Link
            to="/contact"
            className="inline-flex items-center rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-[12px] font-bold text-amber-900 hover:bg-amber-100/70 transition no-underline"
          >
            Contactează-ne
          </Link>
        ) : undefined
      }
    />
  );
}
