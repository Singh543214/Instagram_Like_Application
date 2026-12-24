import { body } from "express-validator";
import { validateObjectIdParam, validatePaginationQuery } from "./commonValidator.js";

const commentTextRules = body("text")
  .trim()
  .notEmpty()
  .withMessage("Comment text cannot be empty")
  .isLength({ max: 1000 })
  .withMessage("Comment text must not exceed 1,000 characters");

export const createCommentValidator = [
  ...validateObjectIdParam("id"),
  commentTextRules
];

export const getCommentsValidator = [
  ...validateObjectIdParam("id"),
  ...validatePaginationQuery
];

export const updateCommentValidator = [
  ...validateObjectIdParam("id"),
  commentTextRules
];
