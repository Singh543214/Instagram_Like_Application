import { body, param, query } from "express-validator";
import { USERNAME_REGEX } from "./authValidator.js";
import { validatePaginationQuery } from "./commonValidator.js";

export const updateProfileValidator = [
  body("fullName")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Full name must be between 2 and 50 characters"),
  body("username")
    .optional()
    .trim()
    .toLowerCase()
    .matches(USERNAME_REGEX)
    .withMessage(
      "Username must be 3-30 characters and contain only lowercase letters, numbers, dots, or underscores"
    ),
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 150 })
    .withMessage("Bio must not exceed 150 characters")
];

export const usernameParamValidator = [
  param("username")
    .trim()
    .toLowerCase()
    .matches(USERNAME_REGEX)
    .withMessage("Invalid username format")
];

export const searchUsersValidator = [
  query("q")
    .trim()
    .notEmpty()
    .withMessage("Search query is required")
    .isLength({ max: 50 })
    .withMessage("Search query must not exceed 50 characters"),
  ...validatePaginationQuery
];
