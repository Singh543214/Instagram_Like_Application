import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

class CommentController {
  constructor(commentService) {
    this.commentService = commentService;
  }

  addComment = asyncHandler(async (req, res) => {
    const result = await this.commentService.addComment(
      req.params.id,
      req.user._id,
      req.body.text
    );
    return new ApiResponse(201, "Comment added successfully", result).send(res);
  });

  getComments = asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const result = await this.commentService.getComments(req.params.id, { page, limit });
    return new ApiResponse(200, "Comments fetched successfully", result).send(res);
  });

  updateComment = asyncHandler(async (req, res) => {
    const comment = await this.commentService.updateComment(
      req.params.id,
      req.user._id,
      req.body.text
    );
    return new ApiResponse(200, "Comment updated successfully", { comment }).send(res);
  });

  deleteComment = asyncHandler(async (req, res) => {
    const result = await this.commentService.deleteComment(req.params.id, req.user._id);
    return new ApiResponse(200, "Comment deleted successfully", result).send(res);
  });
}

export default CommentController;
