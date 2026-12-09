import { Router } from "express";
import {
  buyActiveLogs,
  getAccountOrderById,
  getActivePlatformLogs,
  getAllAccountOrders,
  getAllPlatformLogs,
  getUserAccountOrderById,
  getUserAccountOrders,
  updatePlatformLogSellingPrice,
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
  getActivePlatformLogs,
);
router.post(
  "/purchase",
  authMiddleware,
  validateUserRole,
  [
    body("logId").isMongoId().withMessage("A valid listing ID is required"),
    body("quantity")
      .isInt({ min: 1 })
      .withMessage("Quantity must be at least 1")
      .toInt(),
  ],
  validateData,
  buyActiveLogs,
);
router.get(
  "/orders",
  authMiddleware,
  validateUserRole,
  getUserAccountOrders,
);
router.get(
  "/orders/:id",
  authMiddleware,
  validateUserRole,
  param("id").isMongoId().withMessage("A valid order ID is required"),
  validateData,
  getUserAccountOrderById,
);

router.get(
  "/admin/listings",
  authMiddleware,
  validateAdminRole,
  getAllPlatformLogs,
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
  updatePlatformLogSellingPrice,
);
router.get(
  "/admin/orders",
  authMiddleware,
  validateAdminRole,
  getAllAccountOrders,
);
router.get(
  "/admin/orders/:id",
  authMiddleware,
  validateAdminRole,
  param("id").isMongoId().withMessage("A valid order ID is required"),
  validateData,
  getAccountOrderById,
);

export default router;
