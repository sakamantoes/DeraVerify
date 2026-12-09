import api from "./api";

export const getAccountListings = async (params = {}) => (await api.get("/api/accounts/listings", { params })).data;
export const buyAccountListing = async (logId, quantity) => (await api.post("/api/accounts/purchase", { logId, quantity })).data;
export const getAccountOrders = async (params = {}) => (await api.get("/api/accounts/orders", { params })).data;
