import { useCallback, useEffect, useState } from "react";
import { Search, ShoppingBag, RefreshCw, PackageOpen } from "lucide-react";
import { toast } from "react-toastify";
import { buyAccountListing, getAccountListings, getAccountOrders } from "../../service/accounts.js";

const naira = (value) => `₦${Number(value || 0).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;
const getListingCategory = (listing) => listing.category?.trim() || listing.productType || "Other";
const getOrderCredentials = (order) => {
  const credentialItems = Array.isArray(order.credentialItems) ? order.credentialItems : [];
  const hasCredentialValues = (item) =>
    item &&
    Object.entries(item).some(
      ([field, value]) => field !== "label" && String(value ?? "").trim(),
    );
  const credentials = hasCredentialValues(order.credentials)
    ? [
        { ...(credentialItems[0]?.label ? { label: credentialItems[0].label } : {}), ...order.credentials },
        ...credentialItems.slice(1),
      ]
    : credentialItems;

  return credentials.filter(hasCredentialValues);
};

const getAllAccountListings = async () => {
  const listings = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const result = await getAccountListings({ page, limit: 100 });
    listings.push(...(result.data || []));
    totalPages = Number(result.pagination?.totalPages) || 1;
    page += 1;
  }

  return listings;
};

const getMarketplaceData = async () => {
  const [listings, orderResult] = await Promise.all([
    getAllAccountListings(),
    getAccountOrders(),
  ]);

  return { listings, orders: orderResult.data || [] };
};

export default function Community() {
  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const refresh = useCallback(async () => {
    try {
      const { listings: allListings, orders: allOrders } = await getMarketplaceData();
      setListings(allListings);
      setOrders(allOrders);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load account products");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    let isCurrent = true;

    getMarketplaceData()
      .then(({ listings: allListings, orders: allOrders }) => {
        if (isCurrent) {
          setListings(allListings);
          setOrders(allOrders);
        }
      })
      .catch((error) => {
        if (isCurrent) {
          toast.error(error.response?.data?.message || "Could not load account products");
        }
      })
      .finally(() => {
        if (isCurrent) setLoading(false);
      });

    return () => { isCurrent = false; };
  }, []);

  const categories = [...new Set(listings.map(getListingCategory))].sort((a, b) => a.localeCompare(b));
  const normalizedSearch = search.trim().toLowerCase();
  const visibleListings = listings.filter((listing) => {
    const matchesCategory = selectedCategory === "All" || getListingCategory(listing) === selectedCategory;
    const matchesSearch = !normalizedSearch || String(listing.name || "").toLowerCase().includes(normalizedSearch);
    return matchesCategory && matchesSearch;
  });

  const purchase = async (listing) => {
    const quantity = 1;
    if (!window.confirm(`Buy 1 ${listing.name} for ${naira(listing.sellingPrice)}?`)) return;
    setBusyId(listing._id);
    try {
      const result = await buyAccountListing(listing._id, quantity);
      toast.success(result.message || "Purchase submitted");
      setLoading(true);
      await refresh();
    } catch (error) {
      toast.error(error.response?.data?.message || "Purchase failed");
    } finally { setBusyId(""); }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 text-white">
      <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-sm text-gray-400">Account marketplace</p><h2 className="mt-1 text-2xl font-bold">Browse account products</h2><p className="mt-2 text-sm text-gray-400">Choose an available product and pay from your wallet.</p></div>
          <button onClick={() => { setLoading(true); void refresh(); }} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm hover:bg-white/10"><RefreshCw size={15}/>Refresh</button>
        </div>
        <label className="mt-6 flex max-w-md items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3"><Search size={17} className="text-gray-400"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products" className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-gray-500" /></label>
      </section>

      <div aria-label="Filter products by category" className="flex flex-wrap gap-2" role="group">
        {["All", ...categories].map((category) => {
          const count = category === "All"
            ? listings.length
            : listings.filter((listing) => getListingCategory(listing) === category).length;

          return (
            <button
              aria-pressed={selectedCategory === category}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                selectedCategory === category
                  ? "border-blue-500 bg-blue-600 font-semibold text-white"
                  : "border-white/10 bg-white/[0.04] text-gray-300 hover:bg-white/10"
              }`}
              key={category}
              onClick={() => setSelectedCategory(category)}
              type="button"
            >
              {category} <span className="ml-1 text-xs opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      {loading ? <p className="py-8 text-center text-sm text-gray-400">Loading products…</p> : visibleListings.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] py-12 text-center text-gray-400"><PackageOpen className="mx-auto mb-3"/><p>{listings.length === 0 ? "No account products are currently available." : "No products match your search and category."}</p></div>
      ) : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{visibleListings.map((listing) => (
        <article key={listing._id} className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <div className="flex-1"><div className="flex items-start justify-between gap-3"><h3 className="font-semibold">{listing.name}</h3><span className="shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300">{listing.quantity} available</span></div><p className="mt-2 text-sm text-gray-400">{listing.category || listing.productType}</p>{listing.description && <p className="mt-3 line-clamp-3 text-sm text-gray-400">{listing.description}</p>}</div>
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4"><strong>{naira(listing.sellingPrice)}</strong><button disabled={busyId === listing._id} onClick={() => purchase(listing)} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold hover:bg-blue-500 disabled:opacity-50"><ShoppingBag size={15}/>{busyId === listing._id ? "Processing…" : "Buy 1"}</button></div>
        </article>
      ))}</div>}

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
        <h3 className="text-lg font-semibold">Your account orders</h3>
        {orders.length === 0 ? (
          <p className="mt-4 text-sm text-gray-400">Your purchases will appear here.</p>
        ) : (
          <div className="mt-4 divide-y divide-white/10">
            {orders.map((order) => {
              const credentials = getOrderCredentials(order);

              return (
                <article key={order._id} className="py-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                    <div>
                      <p className="font-medium">{order.accountListingId?.name || "Account product"}</p>
                      <p className="mt-1 text-xs text-gray-400">{order.receiptNo} · {new Date(order.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p>{naira(order.amount)}</p>
                      <p className="mt-1 capitalize text-xs text-gray-400">{order.purchaseStatus} · {order.deliveryStatus}</p>
                    </div>
                  </div>
                  {order.deliveryStatus === "delivered" && (
                    credentials.length > 0 ? (
                      <details className="mt-3 rounded-xl border border-white/10 bg-black/20">
                        <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-blue-300 hover:text-blue-200">
                          View account credentials
                        </summary>
                        <div className="grid gap-3 border-t border-white/10 p-4 sm:grid-cols-2">
                          {credentials.map((item, index) => (
                            <div key={item.label || index} className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                              <h4 className="mb-3 text-sm font-semibold">{item.label || `Account ${index + 1}`}</h4>
                              <dl className="space-y-2">
                                {Object.entries(item)
                                  .filter(([field, value]) => field !== "label" && String(value ?? "").trim())
                                  .map(([field, value]) => (
                                    <div key={field}>
                                      <dt className="text-xs capitalize text-gray-400">{field.replace(/([A-Z])/g, " $1")}</dt>
                                      <dd className="break-all font-mono text-sm text-white">{value}</dd>
                                    </div>
                                  ))}
                              </dl>
                            </div>
                          ))}
                        </div>
                      </details>
                    ) : (
                      <p className="mt-3 text-sm text-gray-400">Account credentials are not available yet. Refresh your orders shortly.</p>
                    )
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
