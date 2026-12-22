import { body } from "express-validator";

export const USERNAME_REGEX = /^[a-z0-9._]{3,30}$/;

export const registerValidator = [
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Full name must be between 2 and 50 characters"),
  body("username")
    .trim()
    .toLowerCase()
    .notEmpty()
    .withMessage("Username is required")
    .matches(USERNAME_REGEX)
    .withMessage(
      "Username must be 3-30 characters and contain only lowercase letters, numbers, dots, or underscores"
    ),
  body("email")
    .trim()
    .toLowerCase()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address"),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long")
];

export const loginValidator = [
  body("identifier")
    .trim()
    .toLowerCase()
    .notEmpty()
    .withMessage("Email or username is required"),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
];

export const changePasswordValidator = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),
  body("newPassword")
    .notEmpty()
    .withMessage("New password is required")
    .isLength({ min: 8 })
    .withMessage("New password must be at least 8 characters long")
    .custom((value, { req }) => value !== req.body.currentPassword)
    .withMessage("New password must be different from current password")
];
