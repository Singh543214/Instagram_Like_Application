import { body, query } from "express-validator";
import { validateObjectIdParam, validatePaginationQuery } from "./commonValidator.js";

export const EXPLORE_FILTERS = ["for-you", "people", "places", "tags"];

export const createPostValidator = [
  body("caption")
    .optional()
    .trim()
    .isLength({ max: 2200 })
    .withMessage("Caption must not exceed 2,200 characters"),
  body("location")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Location must not exceed 100 characters"),
  body("altText")
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage("Alt text must not exceed 300 characters")
];

export const updatePostValidator = [
  ...validateObjectIdParam("id"),
  body("caption")
    .optional()
    .trim()
    .isLength({ max: 2200 })
    .withMessage("Caption must not exceed 2,200 characters"),
  body("location")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Location must not exceed 100 characters"),
  body("altText")
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage("Alt text must not exceed 300 characters")
];

export const explorePostsValidator = [
  query("filter")
    .optional()
    .trim()
    .toLowerCase()
    .isIn(EXPLORE_FILTERS)
    .withMessage(`Filter must be one of: ${EXPLORE_FILTERS.join(", ")}`),
  query("q")
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage("Search query must not exceed 50 characters"),
  ...validatePaginationQuery
];

export const userPostsValidator = [
  ...validateObjectIdParam("userId"),
  ...validatePaginationQuery
];
