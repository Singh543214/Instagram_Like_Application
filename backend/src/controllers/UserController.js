import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { clearAuthCookie } from "../utils/generateToken.js";

class UserController {
  constructor(userService) {
    this.userService = userService;
  }

  getProfileByUsername = asyncHandler(async (req, res) => {
    const user = await this.userService.getProfileByUsername(req.params.username);
    return new ApiResponse(200, "User profile fetched successfully", { user }).send(res);
  });

  getProfileById = asyncHandler(async (req, res) => {
    const user = await this.userService.getProfileById(req.params.id);
    return new ApiResponse(200, "User profile fetched successfully", { user }).send(res);
  });

  updateProfile = asyncHandler(async (req, res) => {
    const { fullName, username, bio } = req.body;
    const user = await this.userService.updateProfile(req.user._id, {
      fullName,
      username,
      bio
    });
    return new ApiResponse(200, "Profile updated successfully", { user }).send(res);
  });

  updateProfileImage = asyncHandler(async (req, res) => {
    const user = await this.userService.updateProfileImage(req.user._id, req.file);
    return new ApiResponse(200, "Profile image updated successfully", { user }).send(res);
  });

  searchUsers = asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const result = await this.userService.searchUsers(req.query.q, {
      page,
      limit,
      currentUserId: req.user._id
    });
    return new ApiResponse(200, "Users fetched successfully", result).send(res);
  });

  deleteAccount = asyncHandler(async (req, res) => {
    await this.userService.deleteAccount(req.user._id);
    clearAuthCookie(res);
    return new ApiResponse(200, "Account deleted successfully").send(res);
  });
}

export default UserController;
