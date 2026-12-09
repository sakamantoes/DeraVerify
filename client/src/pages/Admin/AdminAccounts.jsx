import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Eye,
  Loader2,
  PackageOpen,
  RefreshCw,
  Save,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import {
  getAdminAccountListings,
  getAdminAccountOrderById,
  getAdminAccountOrders,
  updateAccountListingSellingPrice,
} from "../../service/accounts.js";
import { formatCurrency } from "../../utils/transaction.js";

const PAGE_SIZE = 20;

const formatDate = (value) => {
  if (!value) return "N/A";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "N/A" : date.toLocaleString();
};

const statusClass = (status) => {
  switch (String(status || "").toLowerCase()) {
    case "completed":
    case "delivered":
    case "active":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-300";
    case "failed":
    case "cancelled":
    case "inactive":
      return "border-rose-500/20 bg-rose-500/10 text-rose-300";
    default:
      return "border-amber-500/20 bg-amber-500/10 text-amber-300";
  }
};

function StatusPill({ children }) {
  return (
    <span
      className={`inline-flex max-w-full items-center rounded-full border px-2.5 py-1 text-xs capitalize ${statusClass(children)}`}
    >
      {String(children || "unknown").replaceAll("_", " ")}
    </span>
  );
}

function AccountOrderDetails({ order, loading, onClose }) {
  if (!order && !loading) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="account-order-details-title"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-white/10 bg-[#101014] p-5 text-white shadow-2xl sm:rounded-2xl sm:p-6"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-widest text-gray-500">
              Admin · Account order
            </p>
            <h2
              className="mt-1 truncate text-lg font-semibold"
              id="account-order-details-title"
            >
              {order?.receiptNo || "Order details"}
            </h2>
          </div>
          <button
            aria-label="Close order details"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 text-gray-300 hover:bg-white/10"
            onClick={onClose}
            type="button"
          >
            <X size={17} />
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-gold-400" />
          </div>
        ) : order ? (
          <div className="mt-5 space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["Customer", order.userId?.username || "Unknown"],
                ["Email", order.userId?.email || "N/A"],
                ["Product", order.accountListingId?.name || "Account product"],
                ["Quantity", order.quantity],
                ["Amount", formatCurrency(order.amount)],
                ["Created", formatDate(order.createdAt)],
              ].map(([label, value]) => (
                <div
                  className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] p-3"
                  key={label}
                >
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="mt-1 break-words text-sm font-medium text-white">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <StatusPill>{order.purchaseStatus}</StatusPill>
              <StatusPill>{order.deliveryStatus}</StatusPill>
            </div>

            {order.accountDetails ? (
              <div>
                <h3 className="mb-2 text-sm font-semibold">Delivered account details</h3>
                <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-all rounded-xl border border-white/10 bg-black/40 p-4 text-xs leading-5 text-gray-300">
                  {typeof order.accountDetails === "string"
                    ? order.accountDetails
                    : JSON.stringify(order.accountDetails, null, 2)}
                </pre>
              </div>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}

export default function AdminAccounts() {
  const [activeTab, setActiveTab] = useState("listings");
  const [listings, setListings] = useState([]);
  const [listingLoading, setListingLoading] = useState(true);
  const [listingError, setListingError] = useState("");
  const [listingSearchInput, setListingSearchInput] = useState("");
  const [listingSearch, setListingSearch] = useState("");
  const [listingPage, setListingPage] = useState(1);
  const [listingPages, setListingPages] = useState(1);
  const [listingTotal, setListingTotal] = useState(0);
  const [priceDrafts, setPriceDrafts] = useState({});
  const [savingListingId, setSavingListingId] = useState("");

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [orderSearchInput, setOrderSearchInput] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [purchaseStatus, setPurchaseStatus] = useState("");
  const [deliveryStatus, setDeliveryStatus] = useState("");
  const [orderPage, setOrderPage] = useState(1);
  const [orderPages, setOrderPages] = useState(1);
  const [orderTotal, setOrderTotal] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchListings = useCallback(async () => {
    try {
      setListingLoading(true);
      setListingError("");
      const response = await getAdminAccountListings({
        page: listingPage,
        limit: PAGE_SIZE,
        search: listingSearch || undefined,
      });
      const rows = Array.isArray(response?.data) ? response.data : [];
      setListings(rows);
      setListingPages(Math.max(Number(response?.pagination?.totalPages) || 1, 1));
      setListingTotal(Number(response?.pagination?.total) || 0);
      setPriceDrafts((previous) => ({
        ...previous,
        ...Object.fromEntries(
          rows.map((listing) => [
            listing._id,
            String(listing.sellingPrice ?? 0),
          ]),
        ),
      }));
    } catch (error) {
      setListingError(
        error?.response?.data?.message || "Could not load account listings",
      );
    } finally {
      setListingLoading(false);
    }
  }, [listingPage, listingSearch]);

  const fetchOrders = useCallback(async () => {
    try {
      setOrdersLoading(true);
      setOrdersError("");
      const response = await getAdminAccountOrders({
        page: orderPage,
        limit: PAGE_SIZE,
        search: orderSearch || undefined,
        purchaseStatus: purchaseStatus || undefined,
        deliveryStatus: deliveryStatus || undefined,
      });
      setOrders(Array.isArray(response?.data) ? response.data : []);
      setOrderPages(Math.max(Number(response?.pagination?.totalPages) || 1, 1));
      setOrderTotal(Number(response?.pagination?.total) || 0);
    } catch (error) {
      setOrdersError(
        error?.response?.data?.message || "Could not load account orders",
      );
    } finally {
      setOrdersLoading(false);
    }
  }, [deliveryStatus, orderPage, orderSearch, purchaseStatus]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchListings();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchListings]);

  useEffect(() => {
    if (activeTab !== "orders") return undefined;

    const timeoutId = window.setTimeout(() => {
      void fetchOrders();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [activeTab, fetchOrders]);

  const applyListingSearch = (event) => {
    event.preventDefault();
    setListingPage(1);
    setListingSearch(listingSearchInput.trim());
  };

  const applyOrderSearch = (event) => {
    event.preventDefault();
    setOrderPage(1);
    setOrderSearch(orderSearchInput.trim());
  };

  const savePrice = async (listing) => {
    const sellingPrice = Number(priceDrafts[listing._id]);
    if (
      !Number.isFinite(sellingPrice) ||
      sellingPrice < 0 ||
      (sellingPrice > 0 && Math.round(sellingPrice * 100) < 1)
    ) {
      toast.error("Enter zero to hide the listing, or a price of at least 0.01");
      return;
    }

    try {
      setSavingListingId(listing._id);
      await updateAccountListingSellingPrice(listing._id, sellingPrice);
      toast.success("Account listing price updated");
      await fetchListings();
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Could not update the listing price",
      );
    } finally {
      setSavingListingId("");
    }
  };

  const viewOrder = async (id) => {
    setSelectedOrder({});
    setDetailLoading(true);
    try {
      const response = await getAdminAccountOrderById(id);
      setSelectedOrder(response?.data || null);
    } catch (error) {
      setSelectedOrder(null);
      toast.error(
        error?.response?.data?.message || "Could not load order details",
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const closeOrder = () => {
    setSelectedOrder(null);
    setDetailLoading(false);
  };

  return (
    <div className="mx-auto w-full max-w-7xl min-w-0 space-y-4 text-white sm:space-y-5">
      <section className="flex flex-col gap-4 rounded-xl border border-white/10 bg-gradient-to-br from-gold-950/30 via-black to-black px-5 py-5 shadow-md sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-300">
            Admin workspace
          </p>
          <h2 className="mt-1 text-xl font-bold sm:text-2xl">
            Account marketplace
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Manage listing prices and review customer orders.
          </p>
        </div>
        <button
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-white/10 px-4 text-sm font-medium text-gray-200 transition-colors hover:bg-white/10 disabled:opacity-50"
          disabled={listingLoading || ordersLoading}
          onClick={() =>
            activeTab === "listings" ? void fetchListings() : void fetchOrders()
          }
          type="button"
        >
          <RefreshCw
            className={
              listingLoading || ordersLoading ? "animate-spin" : undefined
            }
            size={15}
          />
          Refresh
        </button>
      </section>

      <section className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] shadow-md">
        <div
          aria-label="Account management sections"
          className="flex border-b border-white/10"
          role="tablist"
        >
          {[
            ["listings", "Listings & pricing", PackageOpen],
            ["orders", "Account orders", ShoppingBag],
          ].map(([tab, label, Icon]) => (
            <button
              aria-selected={activeTab === tab}
              className={`flex min-w-0 flex-1 items-center justify-center gap-2 px-3 py-3 text-sm font-medium transition-colors sm:flex-none sm:px-5 ${
                activeTab === tab
                  ? "border-b-2 border-gold-light text-gold-300"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
              key={tab}
              onClick={() => setActiveTab(tab)}
              role="tab"
              type="button"
            >
              <Icon className="shrink-0" size={16} />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>

        {activeTab === "listings" ? (
          <div role="tabpanel">
            <div className="flex flex-col gap-3 border-b border-white/10 bg-black/20 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold">Listings</h3>
                <p className="mt-0.5 text-xs text-gray-500">
                  {listingTotal} total · set price to 0 to hide a product
                </p>
              </div>
              <form
                className="flex min-w-0 gap-2"
                onSubmit={applyListingSearch}
              >
                <label className="relative min-w-0 flex-1 sm:w-72 sm:flex-none">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                    size={15}
                  />
                  <input
                    className="h-10 w-full rounded-lg border border-white/10 bg-black/40 pl-9 pr-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-gold-light/50"
                    onChange={(event) =>
                      setListingSearchInput(event.target.value)
                    }
                    placeholder="Search account listings"
                    value={listingSearchInput}
                  />
                </label>
                <button
                  aria-label="Search listings"
                  className="flex h-10 shrink-0 items-center justify-center rounded-lg bg-white/10 px-3 text-gray-200 hover:bg-white/15"
                  type="submit"
                >
                  Search
                </button>
              </form>
            </div>

            {listingLoading ? (
              <div className="flex justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-gold-400" />
              </div>
            ) : listingError ? (
              <div className="flex items-center justify-center gap-2 px-5 py-12 text-center text-rose-300">
                <AlertCircle className="shrink-0" size={18} />
                <span>{listingError}</span>
              </div>
            ) : listings.length === 0 ? (
              <EmptyState
                description={
                  listingSearch
                    ? "Try another search term."
                    : "Listings will appear after the provider sync runs."
                }
                icon={PackageOpen}
                title={
                  listingSearch ? "No listings found" : "No account listings"
                }
              />
            ) : (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full table-fixed divide-y divide-white/10">
                    <thead className="bg-black/30">
                      <tr>
                        <th className="w-[30%] px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Product
                        </th>
                        <th className="w-[14%] px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Status / stock
                        </th>
                        <th className="w-[16%] px-3 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Provider price
                        </th>
                        <th className="w-[24%] px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Selling price
                        </th>
                        <th className="w-[16%] px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {listings.map((listing) => (
                        <tr
                          className="transition-colors hover:bg-white/[0.03]"
                          key={listing._id}
                        >
                          <td className="px-4 py-4">
                            <p className="truncate text-sm font-semibold text-white">
                              {listing.name}
                            </p>
                            <p className="mt-1 truncate text-xs text-gray-500">
                              {listing.category || listing.productType || "—"}
                            </p>
                          </td>
                          <td className="px-3 py-4">
                            <StatusPill>{listing.status}</StatusPill>
                            <p className="mt-1 text-xs text-gray-500">
                              {Number(listing.quantity || 0)} available
                            </p>
                          </td>
                          <td className="px-3 py-4 text-right text-sm text-gray-300">
                            {formatCurrency(listing.providerPrice)}
                          </td>
                          <td className="px-3 py-4">
                            <label className="sr-only" htmlFor={`price-${listing._id}`}>
                              Selling price for {listing.name}
                            </label>
                            <input
                              className="h-10 w-full min-w-0 rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white outline-none focus:border-gold-light/50"
                              id={`price-${listing._id}`}
                              min="0"
                              onChange={(event) =>
                                setPriceDrafts((previous) => ({
                                  ...previous,
                                  [listing._id]: event.target.value,
                                }))
                              }
                              step="0.01"
                              type="number"
                              value={priceDrafts[listing._id] ?? ""}
                            />
                          </td>
                          <td className="px-4 py-4 text-right">
                            <button
                              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-gold-light to-gold-dark px-3 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                              disabled={savingListingId === listing._id}
                              onClick={() => void savePrice(listing)}
                              type="button"
                            >
                              {savingListingId === listing._id ? (
                                <Loader2 className="animate-spin" size={14} />
                              ) : (
                                <Save size={14} />
                              )}
                              Save
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid gap-3 p-3 lg:hidden">
                  {listings.map((listing) => (
                    <article
                      className="min-w-0 rounded-xl border border-white/10 bg-black/20 p-4"
                      key={listing._id}
                    >
                      <div className="flex min-w-0 items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="break-words text-sm font-semibold text-white">
                            {listing.name}
                          </h4>
                          <p className="mt-1 truncate text-xs text-gray-500">
                            {listing.category || listing.productType || "—"}
                          </p>
                        </div>
                        <StatusPill>{listing.status}</StatusPill>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                        <p className="min-w-0">
                          <span className="block text-gray-500">Stock</span>
                          <span className="mt-1 block font-medium text-white">
                            {Number(listing.quantity || 0)} available
                          </span>
                        </p>
                        <p className="min-w-0">
                          <span className="block text-gray-500">Provider cost</span>
                          <span className="mt-1 block truncate font-medium text-white">
                            {formatCurrency(listing.providerPrice)}
                          </span>
                        </p>
                      </div>
                      <form
                        className="mt-4 flex min-w-0 items-end gap-2 border-t border-white/10 pt-3"
                        onSubmit={(event) => {
                          event.preventDefault();
                          void savePrice(listing);
                        }}
                      >
                        <label className="min-w-0 flex-1 text-xs text-gray-500">
                          Selling price
                          <input
                            className="mt-1 h-10 w-full min-w-0 rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white outline-none focus:border-gold-light/50"
                            min="0"
                            onChange={(event) =>
                              setPriceDrafts((previous) => ({
                                ...previous,
                                [listing._id]: event.target.value,
                              }))
                            }
                            step="0.01"
                            type="number"
                            value={priceDrafts[listing._id] ?? ""}
                          />
                        </label>
                        <button
                          aria-label={`Save price for ${listing.name}`}
                          className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-gold-light to-gold-dark px-3 text-xs font-semibold text-white disabled:opacity-50"
                          disabled={savingListingId === listing._id}
                          type="submit"
                        >
                          {savingListingId === listing._id ? (
                            <Loader2 className="animate-spin" size={14} />
                          ) : (
                            <Save size={14} />
                          )}
                          Save
                        </button>
                      </form>
                    </article>
                  ))}
                </div>

                <div className="border-t border-white/10 px-4 py-3 sm:px-5">
                  <Pagination
                    className="gap-2"
                    onPageChange={setListingPage}
                    page={listingPage}
                    totalPages={listingPages}
                  />
                </div>
              </>
            )}
          </div>
        ) : (
          <div role="tabpanel">
            <div className="flex flex-col gap-3 border-b border-white/10 bg-black/20 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold">Account orders</h3>
                <p className="mt-0.5 text-xs text-gray-500">
                  {orderTotal} total
                </p>
              </div>
              <form
                className="flex min-w-0 flex-col gap-2 sm:flex-row"
                onSubmit={applyOrderSearch}
              >
                <label className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                    size={15}
                  />
                  <input
                    className="h-10 w-full rounded-lg border border-white/10 bg-black/40 pl-9 pr-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-gold-light/50"
                    onChange={(event) => setOrderSearchInput(event.target.value)}
                    placeholder="Search orders or receipt"
                    value={orderSearchInput}
                  />
                </label>
                <select
                  aria-label="Filter by purchase status"
                  className="h-10 min-w-0 rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white outline-none focus:border-gold-light/50"
                  onChange={(event) => {
                    setOrderPage(1);
                    setPurchaseStatus(event.target.value);
                  }}
                  value={purchaseStatus}
                >
                  <option value="">All purchase statuses</option>
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="completed">Completed</option>
                  <option value="failed">Failed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <select
                  aria-label="Filter by delivery status"
                  className="h-10 min-w-0 rounded-lg border border-white/10 bg-black/40 px-3 text-sm text-white outline-none focus:border-gold-light/50"
                  onChange={(event) => {
                    setOrderPage(1);
                    setDeliveryStatus(event.target.value);
                  }}
                  value={deliveryStatus}
                >
                  <option value="">All delivery statuses</option>
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="delivered">Delivered</option>
                  <option value="failed">Failed</option>
                </select>
                <button
                  aria-label="Search orders"
                  className="flex h-10 shrink-0 items-center justify-center rounded-lg bg-white/10 px-3 text-sm text-gray-200 hover:bg-white/15"
                  type="submit"
                >
                  Search
                </button>
              </form>
            </div>

            {ordersLoading ? (
              <div className="flex justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-gold-400" />
              </div>
            ) : ordersError ? (
              <div className="flex items-center justify-center gap-2 px-5 py-12 text-center text-rose-300">
                <AlertCircle className="shrink-0" size={18} />
                <span>{ordersError}</span>
              </div>
            ) : orders.length === 0 ? (
              <EmptyState
                description="Orders will appear here after customers make purchases."
                icon={ShoppingBag}
                title="No account orders"
              />
            ) : (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full table-fixed divide-y divide-white/10">
                    <thead className="bg-black/30">
                      <tr>
                        <th className="w-[22%] px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Customer
                        </th>
                        <th className="w-[22%] px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Product / receipt
                        </th>
                        <th className="w-[13%] px-3 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Amount
                        </th>
                        <th className="w-[23%] px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Status
                        </th>
                        <th className="w-[12%] px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Date
                        </th>
                        <th className="w-[8%] px-3 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Details
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {orders.map((order) => (
                        <tr
                          className="transition-colors hover:bg-white/[0.03]"
                          key={order._id}
                        >
                          <td className="px-4 py-4">
                            <p className="truncate text-sm font-semibold text-white">
                              {order.userId?.username || "Unknown user"}
                            </p>
                            <p className="mt-1 truncate text-xs text-gray-500">
                              {order.userId?.email || "No email"}
                            </p>
                          </td>
                          <td className="px-3 py-4">
                            <p className="truncate text-sm text-white">
                              {order.accountListingId?.name || "Account product"}
                            </p>
                            <p className="mt-1 truncate font-mono text-[11px] text-gray-500">
                              {order.receiptNo}
                            </p>
                          </td>
                          <td className="px-3 py-4 text-right text-sm font-medium text-white">
                            {formatCurrency(order.amount)}
                          </td>
                          <td className="px-3 py-4">
                            <div className="flex flex-wrap gap-1.5">
                              <StatusPill>{order.purchaseStatus}</StatusPill>
                              <StatusPill>{order.deliveryStatus}</StatusPill>
                            </div>
                          </td>
                          <td className="px-3 py-4 text-xs text-gray-400">
                            {formatDate(order.createdAt)}
                          </td>
                          <td className="px-3 py-4 text-right">
                            <button
                              aria-label={`View order ${order.receiptNo}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-gray-300 hover:bg-white/10"
                              onClick={() => void viewOrder(order._id)}
                              type="button"
                            >
                              <Eye size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid gap-3 p-3 lg:hidden">
                  {orders.map((order) => (
                    <article
                      className="min-w-0 rounded-xl border border-white/10 bg-black/20 p-4"
                      key={order._id}
                    >
                      <div className="flex min-w-0 items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="truncate text-sm font-semibold text-white">
                            {order.accountListingId?.name || "Account product"}
                          </h4>
                          <p className="mt-1 truncate font-mono text-[11px] text-gray-500">
                            {order.receiptNo}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-semibold text-white">
                          {formatCurrency(order.amount)}
                        </p>
                      </div>
                      <p className="mt-3 truncate text-xs text-gray-400">
                        {order.userId?.username || "Unknown user"}
                        {order.userId?.email ? ` · ${order.userId.email}` : ""}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                        <div className="flex flex-wrap gap-1.5">
                          <StatusPill>{order.purchaseStatus}</StatusPill>
                          <StatusPill>{order.deliveryStatus}</StatusPill>
                        </div>
                        <button
                          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-white/10 px-3 text-xs text-gray-200 hover:bg-white/10"
                          onClick={() => void viewOrder(order._id)}
                          type="button"
                        >
                          <Eye size={14} />
                          Details
                        </button>
                      </div>
                      <p className="mt-2 text-[11px] text-gray-500">
                        {formatDate(order.createdAt)}
                      </p>
                    </article>
                  ))}
                </div>

                <div className="border-t border-white/10 px-4 py-3 sm:px-5">
                  <Pagination
                    className="gap-2"
                    onPageChange={setOrderPage}
                    page={orderPage}
                    totalPages={orderPages}
                  />
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {selectedOrder !== null ? (
        <AccountOrderDetails
          loading={detailLoading}
          onClose={closeOrder}
          order={selectedOrder}
        />
      ) : null}
    </div>
  );
}
