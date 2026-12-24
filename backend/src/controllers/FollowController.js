import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

class FollowController {
  constructor(followService) {
    this.followService = followService;
  }

  followUser = asyncHandler(async (req, res) => {
    const result = await this.followService.followUser(req.params.id, req.user._id);
    return new ApiResponse(201, "User followed successfully", result).send(res);
  });

  unfollowUser = asyncHandler(async (req, res) => {
    const result = await this.followService.unfollowUser(req.params.id, req.user._id);
    return new ApiResponse(200, "User unfollowed successfully", result).send(res);
  });

  getFollowers = asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const result = await this.followService.getFollowers(req.params.id, {
      page,
      limit,
      currentUserId: req.user._id
    });
    return new ApiResponse(200, "Followers fetched successfully", result).send(res);
  });

  getFollowing = asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const result = await this.followService.getFollowing(req.params.id, {
      page,
      limit,
      currentUserId: req.user._id
    });
    return new ApiResponse(200, "Following list fetched successfully", result).send(res);
  });

  getFollowStatus = asyncHandler(async (req, res) => {
    const result = await this.followService.getFollowStatus(req.params.id, req.user._id);
    return new ApiResponse(200, "Follow status fetched successfully", result).send(res);
  });
}

export default FollowController;
