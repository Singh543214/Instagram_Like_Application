import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { setAuthCookie, clearAuthCookie } from "../utils/generateToken.js";

class AuthController {
  constructor(authService) {
    this.authService = authService;
  }

  register = asyncHandler(async (req, res) => {
    const { fullName, username, email, password } = req.body;
    const { user, token } = await this.authService.register({
      fullName,
      username,
      email,
      password
    });

    setAuthCookie(res, token);
    return new ApiResponse(201, "Account registered successfully", { user }).send(res);
  });

  login = asyncHandler(async (req, res) => {
    const { identifier, password } = req.body;
    const { user, token } = await this.authService.login({ identifier, password });

    setAuthCookie(res, token);
    return new ApiResponse(200, "Logged in successfully", { user }).send(res);
  });

  logout = asyncHandler(async (_req, res) => {
    clearAuthCookie(res);
    return new ApiResponse(200, "Logged out successfully").send(res);
  });

  getMe = asyncHandler(async (req, res) => {
    const user = await this.authService.getCurrentUser(req.user._id);
    return new ApiResponse(200, "Current user fetched successfully", { user }).send(res);
  });

  changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    await this.authService.changePassword(req.user._id, {
      currentPassword,
      newPassword
    });

    return new ApiResponse(200, "Password changed successfully").send(res);
  });
}

export default AuthController;
