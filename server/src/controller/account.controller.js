import mongoose from "mongoose";
import AccountListing from "../model/AccountListing.js";
import AccountOrder from "../model/AccountOrder.js";
import User from "../model/User.js";
import WalletTransaction from "../model/WalletTransactions.js";
import PurchaseReceipt from "../model/PurchaseReceipt.js";
import recieptNumberGenerator from "../utils/recieptNo.generator.js";
import { purchaseJustVerifyBoostAccount } from "../services/purschaseLog.js";
import { assertJustVerifyBoostConfigured } from "../utils/just_api.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getActiveAccountListings = async (req, res, next) => {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
    const query = {
      provider: "justverifyboost",
      productType: "account",
      status: "active",
      quantity: { $gt: 0 },
      sellingPrice: { $gt: 0 },
    };
    const name = String(req.query.name || "").trim();
    const category = String(req.query.category || "").trim();
    if (name) query.name = { $regex: escapeRegex(name), $options: "i" };
    if (category) query.category = { $regex: escapeRegex(category), $options: "i" };
    const [data, total] = await Promise.all([
      AccountListing.find(query).select("-providerPrice -provider").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      AccountListing.countDocuments(query),
    ]);
    res.json({ success: true, data, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } });
  } catch (error) { next(error); }
};

export const getAccountListingsForAdmin = async (req, res, next) => {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
    const query = { provider: "justverifyboost", productType: "account" };
    const [data, total] = await Promise.all([
      AccountListing.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      AccountListing.countDocuments(query),
    ]);
    res.json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) { next(error); }
};

export const updateAccountListingSellingPrice = async (req, res, next) => {
  try {
    const listing = await AccountListing.findOneAndUpdate(
      {
        _id: req.params.id,
        provider: "justverifyboost",
        productType: "account",
      },
      { $set: { sellingPrice: req.body.sellingPrice } },
      { new: true, runValidators: true },
    ).select("-provider");

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Account listing not found",
      });
    }

    return res.json({ success: true, data: listing });
  } catch (error) { next(error); }
};

export const getMyAccountOrders = async (req, res, next) => {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
    const query = { userId: req.user._id };
    const [data, total] = await Promise.all([
      AccountOrder.find(query).select("-providerResponse").populate("accountListingId", "name category productType").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      AccountOrder.countDocuments(query),
    ]);
    res.json({ success: true, data, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } });
  } catch (error) { next(error); }
};

export const buyAccountListing = async (req, res, next) => {
  let session;
  let order; let transaction; let receipt; let amount; let chargeInKobo; let listing; let user;
  const receiptNo = recieptNumberGenerator();
  try {
    const { logId, quantity } = req.body;
    if (!Number.isInteger(quantity) || quantity < 1) { res.status(400); throw new Error("Invalid purchase quantity"); }
    assertJustVerifyBoostConfigured();
    session = await mongoose.startSession();
    user = await User.findById(req.user._id);
    if (!user) { res.status(401); throw new Error("Unauthorized access"); }
    listing = await AccountListing.findOne({
      _id: logId,
      provider: "justverifyboost",
      productType: "account",
      status: "active",
      quantity: { $gte: quantity },
      sellingPrice: { $gt: 0 },
    });
    if (!listing) { res.status(400); throw new Error("This service is currently not available"); }
    amount = Math.round(listing.sellingPrice * quantity * 100) / 100;
    chargeInKobo = Math.round(amount * 100);
    if (!Number.isSafeInteger(chargeInKobo) || chargeInKobo < 1) { res.status(400); throw new Error("Invalid purchase amount"); }

    await session.withTransaction(async () => {
      const charged = await User.findOneAndUpdate({ _id: user._id, walletBalance: { $gte: chargeInKobo } }, { $inc: { walletBalance: -chargeInKobo } }, { new: true, session });
      if (!charged) { res.status(400); throw new Error("Insufficient funds"); }
      const reserved = await AccountListing.findOneAndUpdate({ _id: listing._id, status: "active", quantity: { $gte: quantity } }, { $inc: { quantity: -quantity } }, { new: true, session });
      if (!reserved) { res.status(400); throw new Error("This service is currently not available"); }
      [order] = await AccountOrder.create([{ userId: user._id, accountListingId: listing._id, provider: listing.provider, providerAccountId: listing.providerAccountId, receiptNo, quantity, providerPrice: listing.providerPrice * quantity, sellingPrice: listing.sellingPrice, amount }], { session });
      [transaction] = await WalletTransaction.create([{ userId: user._id, type: "PURCHASE", amount: chargeInKobo, provider: listing.provider, status: "PENDING", referenceId: receiptNo, orderId: order._id.toString(), balanceBefore: charged.walletBalance + chargeInKobo, balanceAfter: charged.walletBalance }], { session });
      [receipt] = await PurchaseReceipt.create([{ userId: user._id, purchaseType: "ACCOUNT", itemId: order._id, itemModel: "AccountOrder", amount, receiptNo, status: "PENDING", balanceBefore: (charged.walletBalance + chargeInKobo) / 100, balanceAfter: charged.walletBalance / 100, description: "Account product purchase" }], { session });
    });

    let result;
    try { result = await purchaseJustVerifyBoostAccount(listing.providerAccountId, quantity); }
    catch (error) {
      // Provider timeouts are ambiguous; keep funds and stock reserved to avoid duplicate purchases.
      await AccountOrder.findByIdAndUpdate(order._id, { $set: { purchaseStatus: "processing" } });
      await Promise.all([WalletTransaction.findByIdAndUpdate(transaction._id, { status: "SUCCESS" }), PurchaseReceipt.findByIdAndUpdate(receipt._id, { status: "SUCCESS" })]);
      return res.status(202).json({ success: true, message: "Purchase is processing and will be reconciled later", data: { orderId: order._id, receiptNo, amount, purchaseStatus: "processing" } });
    }

    const providerOrder = result?.order;
    const purchaseId = providerOrder?._id || providerOrder?.externalOrderId || result?.purchase?._id;
    if (result?.success === true && purchaseId) {
      const details = result.accountDetails || providerOrder?.accountDetails || null;
      const completed = providerOrder?.status === "completed";
      const updated = await AccountOrder.findByIdAndUpdate(order._id, { $set: { providerPurchaseId: String(purchaseId), providerResponse: result, accountDetails: details, purchaseStatus: completed ? "completed" : "processing", deliveryStatus: details ? "delivered" : "processing", ...(details ? { deliveredAt: new Date() } : {}), ...(completed ? { completedAt: new Date() } : {}) } }, { new: true });
      await Promise.all([WalletTransaction.findByIdAndUpdate(transaction._id, { status: "SUCCESS" }), PurchaseReceipt.findByIdAndUpdate(receipt._id, { status: "SUCCESS" })]);
      return res.json({ success: true, message: "Purchase completed successfully", data: { orderId: updated._id, receiptNo, amount, purchaseStatus: updated.purchaseStatus, deliveryStatus: updated.deliveryStatus, accountDetails: details } });
    }
    if (result?.success !== false) {
      await AccountOrder.findByIdAndUpdate(order._id, { $set: { purchaseStatus: "processing", providerResponse: result ?? null } });
      await Promise.all([WalletTransaction.findByIdAndUpdate(transaction._id, { status: "SUCCESS" }), PurchaseReceipt.findByIdAndUpdate(receipt._id, { status: "SUCCESS" })]);
      return res.status(202).json({ success: true, message: "Purchase is processing and will be reconciled later", data: { orderId: order._id, receiptNo, amount, purchaseStatus: "processing" } });
    }

    await session.withTransaction(async () => {
      const pending = await WalletTransaction.findOneAndUpdate({ _id: transaction._id, status: "PENDING" }, { $set: { status: "FAILED" } }, { new: true, session });
      if (!pending) return;
      await User.findByIdAndUpdate(user._id, { $inc: { walletBalance: chargeInKobo } }, { session });
      await AccountListing.findByIdAndUpdate(listing._id, { $inc: { quantity } }, { session });
      await AccountOrder.findByIdAndUpdate(order._id, { $set: { purchaseStatus: "failed", deliveryStatus: "failed", providerResponse: result } }, { session });
      await PurchaseReceipt.findByIdAndUpdate(receipt._id, { $set: { status: "FAILED" } }, { session });
    });
    return res.status(400).json({ success: false, message: result.message || "Purchase failed", data: { orderId: order._id, receiptNo, amount, purchaseStatus: "failed" } });
  } catch (error) { next(error); }
  finally {
    if (session) await session.endSession();
  }
};
