import { validateObjectIdParam, validatePaginationQuery } from "./commonValidator.js";

export const followUserParamValidator = [
  ...validateObjectIdParam("id")
];

export const followListValidator = [
  ...validateObjectIdParam("id"),
  ...validatePaginationQuery
];
