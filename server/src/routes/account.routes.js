import { Router } from "express";
import {
  buyAccountListing,
  getActiveAccountListings,
  getAccountListingsForAdmin,
  getMyAccountOrders,
  updateAccountListingSellingPrice,
} from "../controller/account.controller.js";
import authMiddleware, {
  validateAdminRole,
  validateUserRole,
} from "../middleware/authMiddleware.js";
import { body, param } from "express-validator";
import { validateData } from "../validator/validator.js";

const router = Router();

router.get(
  "/listings",
  authMiddleware,
  validateUserRole,
  getActiveAccountListings,
);
router.post(
  "/purchase",
  authMiddleware,
  validateUserRole,
  [
    body("logId").isMongoId().withMessage("A valid listing ID is required"),
    body("quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
  ],
  validateData,
  buyAccountListing,
);
router.get(
  "/orders",
  authMiddleware,
  validateUserRole,
  getMyAccountOrders,
);

router.get(
  "/admin/listings",
  authMiddleware,
  validateAdminRole,
  getAccountListingsForAdmin,
);
router.patch(
  "/admin/listings/:id/price",
  authMiddleware,
  validateAdminRole,
  [
    param("id").isMongoId().withMessage("A valid listing ID is required"),
    body("sellingPrice")
      .isFloat({ min: 0 })
      .withMessage("Selling price must be a non-negative amount")
      .bail()
      .custom((value) => Number(value) === 0 || Math.round(Number(value) * 100) >= 1)
      .withMessage("Selling price must be zero or at least 0.01")
      .toFloat(),
  ],
  validateData,
  updateAccountListingSellingPrice,
);

export default router;
