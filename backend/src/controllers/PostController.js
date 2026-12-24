import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

class PostController {
  constructor(postService) {
    this.postService = postService;
  }

  createPost = asyncHandler(async (req, res) => {
    const { caption, location, altText } = req.body;
    const post = await this.postService.createPost(req.user._id, req.file, {
      caption,
      location,
      altText
    });
    return new ApiResponse(201, "Post created successfully", { post }).send(res);
  });

  getHomeFeed = asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const result = await this.postService.getHomeFeed(req.user._id, { page, limit });
    return new ApiResponse(200, "Home feed fetched successfully", result).send(res);
  });

  explorePosts = asyncHandler(async (req, res) => {
    const filter = req.query.filter || "for-you";
    const q = req.query.q || "";
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 12;
    const result = await this.postService.explorePosts({
      filter,
      q,
      page,
      limit,
      currentUserId: req.user._id
    });
    return new ApiResponse(200, "Explore results fetched successfully", result).send(res);
  });

  getUserPosts = asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 12;
    const result = await this.postService.getUserPosts(req.params.userId, {
      page,
      limit,
      currentUserId: req.user._id
    });
    return new ApiResponse(200, "User posts fetched successfully", result).send(res);
  });

  getPostById = asyncHandler(async (req, res) => {
    const post = await this.postService.getPostById(req.params.id, req.user._id);
    return new ApiResponse(200, "Post fetched successfully", { post }).send(res);
  });

  updatePost = asyncHandler(async (req, res) => {
    const { caption, location, altText } = req.body;
    const post = await this.postService.updatePost(req.params.id, req.user._id, {
      caption,
      location,
      altText
    });
    return new ApiResponse(200, "Post updated successfully", { post }).send(res);
  });

  deletePost = asyncHandler(async (req, res) => {
    await this.postService.deletePost(req.params.id, req.user._id);
    return new ApiResponse(200, "Post deleted successfully").send(res);
  });
}

export default PostController;
