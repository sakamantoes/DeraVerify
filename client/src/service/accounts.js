import api from "./api";

export const getAccountListings = async (params = {}) =>
  (await api.get("/api/accounts/listings", { params })).data;

export const buyAccountListing = async (logId, quantity) =>
  (await api.post("/api/accounts/purchase", { logId, quantity })).data;

export const getAccountOrders = async (params = {}) =>
  (await api.get("/api/accounts/orders", { params })).data;

export const getAccountOrderById = async (id) =>
  (await api.get(`/api/accounts/orders/${encodeURIComponent(id)}`)).data;

export const getAdminAccountListings = async (params = {}) =>
  (await api.get("/api/accounts/admin/listings", { params })).data;

export const updateAccountListingSellingPrice = async (id, sellingPrice) =>
  (
    await api.patch(
      `/api/accounts/admin/listings/${encodeURIComponent(id)}/price`,
      { sellingPrice },
    )
  ).data;

export const getAdminAccountOrders = async (params = {}) =>
  (await api.get("/api/accounts/admin/orders", { params })).data;

export const getAdminAccountOrderById = async (id) =>
  (await api.get(`/api/accounts/admin/orders/${encodeURIComponent(id)}`)).data;
