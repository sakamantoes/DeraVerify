import {
  AlertCircle,
  Bell,
  ChevronRight,
  Clock3,
  CreditCard,
  Inbox,
  Loader2,
  MessageSquareText,
  Phone,
  ReceiptText,
  Settings,
  ShieldCheck,
  Smartphone,
  Store,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import EmptyState from "../../components/ui/EmptyState.jsx";
import StatCard from "../../components/ui/StatCard.jsx";
import WalletBalanceCard from "../../components/WalletBalanceCard.jsx";
import useAuth from "../../store/useAuth";
import { GetAllNotifications } from "../../service/notificationApi.js";
import { getMyOrders } from "../../service/number.js";

const stats = [
  {
    label: "Active Orders",
    value: "6",
    change: "2 waiting",
    icon: Phone,
    iconBg: "dashboard-icon-surface",
    iconColor: "dashboard-accent",
    changeBg: "dashboard-change",
  },
  {
    label: "OTP Received",
    value: "0",
    change: "Total OTPs received",
    icon: MessageSquareText,
    iconBg: "dashboard-icon-surface",
    iconColor: "dashboard-accent",
    changeBg: "dashboard-change",
  },
];

const serviceCards = [
  {
    title: "Available Phone Numbers",
    description:
      "Buy SMS-capable numbers listed by admin for app verification.",
    meta: "More 86 countries in stock",
    icon: Smartphone,
    to: "/f/numbers",
  },
  {
    title: "OTP Inbox",
    description:
      "Receive codes from purchased numbers and track completed orders.",
    meta: "Request your OTP codes",
    icon: ShieldCheck,
    to: "/f/otp-box",
  },
];

const quickActions = [
  { label: "Buy Number", icon: Phone, to: "/f/numbers" },
  { label: "OTP Inbox", icon: Inbox, to: "/f/otp-box" },
  { label: "View Deposits", icon: CreditCard, to: "/f/deposits" },
  { label: "View Receipts", icon: ReceiptText, to: "/f/receipts" },
  { label: "Settings", icon: Settings, to: "/f/settings" },
  {label: "Buy Account", icon: Store, to: "/f/community" },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const profile = user?.data || user || {};
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [notificationError, setNotificationError] = useState("");

  // New state for OTP received count
  const [otpReceivedCount, setOtpReceivedCount] = useState(0);
  const [loadingOtp, setLoadingOtp] = useState(true);
  const [activeOrdersCount, setActiveOrdersCount] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  // New function to fetch orders and calculate OTP received count
  const fetchOrdersForStats = async () => {
    try {
      setLoadingOtp(true);
      const response = await getMyOrders();
      const orders = response?.data || [];

      // Count OTP received (status OTP_RECEIVED or COMPLETED)
      const receivedOtps = orders.filter(
        (order) => order.status === "OTP_RECEIVED" || order.status === "COMPLETED"
      ).length;

      // Count active orders (waiting for OTP)
      const activeOrders = orders.filter(
        (order) => order.status === "WAITING_FOR_SMS"
      ).length;

      setOtpReceivedCount(receivedOtps);
      setActiveOrdersCount(activeOrders);


    } catch (error) {
      console.error("Error fetching orders for stats:", error);
      setOtpReceivedCount(0);
      setActiveOrdersCount(0);
    } finally {
      setLoadingOtp(false);
    }
  };

  useEffect(() => {
    const fetchRecentNotifications = async () => {
      try {
        setLoadingNotifications(true);
        setNotificationError("");

        const response = await GetAllNotifications(1, 5, false);
        setRecentNotifications(response?.data?.notifications || []);
      } catch (err) {
        console.error("Failed to fetch recent notifications:", err);
        setNotificationError(
          err?.response?.data?.message || "Failed to load notifications",
        );
      } finally {
        setLoadingNotifications(false);
      }
    };

    void fetchRecentNotifications();
    void fetchOrdersForStats(); // Fetch orders for OTP count
  }, []);

  const formatNotificationDate = (value) => {
    if (!value) return "N/A";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "N/A";

    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  // Update stats with dynamic counts
  const updatedStats = stats.map((stat) => {
    if (stat.label === "OTP Received") {
      return {
        ...stat,
        value: loadingOtp ? "..." : otpReceivedCount.toLocaleString(),
        change: `${((otpReceivedCount / (otpReceivedCount + (loadingOtp ? 1 : 1))) * 100 || 0).toFixed(1)}% success`,
      };
    }
    if (stat.label === "Active Orders") {
      return {
        ...stat,
        value: loadingOtp ? "..." : activeOrdersCount.toLocaleString(),
        change: activeOrdersCount === 1 ? "1 waiting" : `${activeOrdersCount} waiting`,
      };
    }
    return stat;
  });

  const greeting = currentTime.getHours() < 12
    ? "Good morning"
    : currentTime.getHours() < 17
      ? "Good afternoon"
      : "Good evening";
  const userName = profile.username || profile.name?.trim().split(/\s+/)[0] || "there";
  const welcomeDate = currentTime.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const welcomeTime = currentTime.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="mx-auto max-w-7xl space-y-4 px-3 sm:space-y-5 sm:px-4 md:px-6">
      <section className="dashboard-welcome relative overflow-hidden rounded-2xl border px-5 py-5 sm:px-7 sm:py-6">
        <div className="dashboard-welcome-orb pointer-events-none absolute -right-10 -top-24 h-64 w-64 rounded-full" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted sm:text-sm">
            <span>{welcomeDate}</span>
            <span className="dashboard-welcome-dot h-1 w-1 rounded-full" />
            <span className="inline-flex items-center gap-1.5"><Clock3 size={13} />{welcomeTime}</span>
          </div>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
            {greeting}, {userName}
          </h2>
          <p className="mt-1 text-sm text-muted sm:text-base">
            Here&apos;s what&apos;s happening with your numbers today.
          </p>
        </div>
      </section>

      {/* Stats row — Wallet Balance, Active Orders, OTP Received */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <WalletBalanceCard />
        {updatedStats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      {/* Section 3: Quick Actions (left) + Available Services (right) */}
      <section className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        {/* Quick Actions */}
        <div className="dashboard-panel rounded-xl border border-white/10 bg-white/5 p-4 shadow-md sm:p-5">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 sm:text-sm">
            Quick Actions
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:grid-cols-3">
            {quickActions.map(({ label, icon: Icon, to }) => (
              <button
                key={label}
                type="button"
                onClick={() => navigate(to)}
                className="dashboard-action flex flex-col items-center justify-center gap-2 rounded-xl border border-white/10 bg-black/20 px-2 py-5 text-center shadow-md transition-all active:scale-95"
              >
                <Icon size={18} className="dashboard-accent" />
                <span className="text-xs font-semibold leading-tight text-gray-300">
                  {label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Available Services */}
        <div className="dashboard-panel rounded-xl border border-white/10 bg-white/5 p-4 shadow-md sm:p-5">
          <h2 className="text-sm font-semibold text-white sm:text-base">
            Available Services
          </h2>
          <div className="mt-3 space-y-2.5 sm:mt-4">
            {serviceCards.map((service) => (
              <button
                key={service.title}
                type="button"
                onClick={() => navigate(service.to)}
                className="dashboard-action group flex w-full items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3 text-left shadow-md transition-all hover:-translate-y-1 sm:p-4"
              >
                <div className="dashboard-icon-surface flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors">
                  <service.icon size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white">
                    {service.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-gray-500">
                    {service.description}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-widest text-muted">
                    {service.meta}
                  </p>
                </div>
                <ChevronRight
                  size={16}
                  className="dashboard-accent shrink-0 transition-colors"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Recent activity — full width */}
      <section className="dashboard-panel rounded-xl border border-white/10 bg-white/5 p-4 shadow-md sm:p-5">
        <h2 className="text-sm font-semibold text-white">Recent Deposit</h2>
        <div className="mt-4 space-y-1">
          {loadingNotifications ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 size={22} className="dashboard-accent animate-spin" />
            </div>
          ) : notificationError ? (
            <div className="dashboard-notice flex items-center gap-2 rounded-lg border px-3 py-4 text-xs sm:text-sm">
              <AlertCircle size={14} className="shrink-0" />
              <span>{notificationError}</span>
            </div>
          ) : recentNotifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No recent deposits"
              description="Fund your account to see deposits here."
              actionLabel="Fund Account"
              onAction={() =>
                navigate("/f/fund-account", {
                  state: { from: "/f/dashboard" },
                })
              }
            />
          ) : (
            recentNotifications.map((notification) => (
              <div
                key={notification._id}
                className="dashboard-notification flex flex-col gap-2 rounded-lg border-b px-2 py-2.5 shadow-md transition-all hover:-translate-y-1 hover:bg-white/5 sm:flex-row sm:items-center sm:gap-3"
              >
                <div className="flex min-w-0 items-start gap-2 sm:flex-1 sm:gap-3">
                  <div className="dashboard-icon-surface dashboard-accent flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-8 sm:w-8">
                    <Bell size={13} className="sm:h-[15px] sm:w-[15px]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-white sm:text-sm">
                      {notification.title || "Notification"}
                    </p>
                    <p className="line-clamp-2 text-[10px] text-gray-500 sm:text-xs">
                      {notification.message || "No message"}
                    </p>
                  </div>
                </div>
                <p className="pl-9 text-[10px] font-medium text-gray-500 sm:shrink-0 sm:pl-0 sm:text-xs">
                  {formatNotificationDate(notification.createdAt)}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
