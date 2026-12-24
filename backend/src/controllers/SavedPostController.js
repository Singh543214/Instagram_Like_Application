import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

class SavedPostController {
  constructor(savedPostService) {
    this.savedPostService = savedPostService;
  }

  savePost = asyncHandler(async (req, res) => {
    const result = await this.savedPostService.savePost(req.params.id, req.user._id);
    return new ApiResponse(201, "Post saved successfully", result).send(res);
  });

  unsavePost = asyncHandler(async (req, res) => {
    const result = await this.savedPostService.unsavePost(req.params.id, req.user._id);
    return new ApiResponse(200, "Post removed from saved", result).send(res);
  });
}

export default SavedPostController;
