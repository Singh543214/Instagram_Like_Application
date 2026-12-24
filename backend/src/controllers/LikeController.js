import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

class LikeController {
  constructor(likeService, followRepository = null) {
    this.likeService = likeService;
    this.followRepository = followRepository;
  }

  likePost = asyncHandler(async (req, res) => {
    const result = await this.likeService.likePost(req.params.id, req.user._id);
    return new ApiResponse(201, "Post liked successfully", result).send(res);
  });

  unlikePost = asyncHandler(async (req, res) => {
    const result = await this.likeService.unlikePost(req.params.id, req.user._id);
    return new ApiResponse(200, "Post unliked successfully", result).send(res);
  });

  getPostLikes = asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const result = await this.likeService.getPostLikes(req.params.id, {
      page,
      limit,
      currentUserId: req.user._id,
      followRepository: this.followRepository
    });
    return new ApiResponse(200, "Post likes fetched successfully", result).send(res);
  });
}

export default LikeController;
