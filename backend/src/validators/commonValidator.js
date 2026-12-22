import { param, query } from "express-validator";

export const validateObjectIdParam = (paramName = "id") => [
  param(paramName)
    .isMongoId()
    .withMessage(`Invalid ${paramName} format`)
];

export const validatePaginationQuery = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer")
    .toInt(),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50")
    .toInt()
];
