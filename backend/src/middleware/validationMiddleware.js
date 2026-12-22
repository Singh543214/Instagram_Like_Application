import { validationResult } from "express-validator";
import ApiError from "../utils/ApiError.js";

const validationMiddleware = (req, _res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((item) => ({
      field: item.path,
      message: item.msg
    }));
    return next(new ApiError(422, errors[0].message, errors));
  }
  return next();
};

export default validationMiddleware;
