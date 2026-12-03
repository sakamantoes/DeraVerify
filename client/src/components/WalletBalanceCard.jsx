import { Eye, EyeOff, Loader2, RefreshCw, Wallet } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useWallet from "../hooks/useWallet.js";

export default function WalletBalanceCard({
  label = "Wallet Balance",
  className = "",
}) {
  const navigate = useNavigate();
  const [showBalance, setShowBalance] = useState(false);
  const { balance, isLoading, isError, refetch } = useWallet();

  const formattedBalance = new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(balance || 0));

  const walletDisplayValue = showBalance
    ? `NGN ${formattedBalance}`
    : "NGN ******";

  return (
    <div
      className={`dashboard-panel group rounded-xl border border-white/10 shadow-md bg-white/5 p-5 transition-all transform hover:-translate-y-1 hover:border-blue-400/40 hover:bg-white/5 ${className}`.trim()}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="dashboard-icon-surface dashboard-accent flex h-10 w-10 items-center justify-center rounded-lg">
          <Wallet size={19} />
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowBalance((prev) => !prev)}
            className="rounded-lg border border-white/10 p-2 text-gray-400 transition-colors hover:border-blue-400/30 hover:bg-white/10 hover:text-white"
            aria-label={showBalance ? "Hide wallet balance" : "Show wallet balance"}
          >
            {showBalance ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
          <button
            type="button"
            onClick={() => {
              void refetch().catch(() => {});
            }}
            disabled={isLoading}
            className="rounded-lg border border-white/10 p-2 text-gray-400 transition-colors hover:border-blue-400/30 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Refresh wallet balance"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>
      <p className="mt-4 text-xs font-medium uppercase tracking-widest text-gray-500">
        {label}
      </p>
      <div className="mt-1 min-h-[2rem]">
        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Loader2 size={16} className="dashboard-accent animate-spin" />
            <span>Loading balance...</span>
          </div>
        ) : isError ? (
          <p className="dashboard-accent text-sm font-medium">
            Unable to load balance
          </p>
        ) : (
          <p className="text-2xl font-bold tracking-tight text-white">
            {walletDisplayValue}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => navigate("/f/fund-account")}
        className="dashboard-primary-action mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.02] active:scale-95"
      >
        <Wallet size={15} />
        Top Up Wallet
      </button>
    </div>
  );
}
