import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

class StoryController {
  constructor(storyService) {
    this.storyService = storyService;
  }

  createStory = asyncHandler(async (req, res) => {
    const story = await this.storyService.createStory(req.user._id, req.file);
    return new ApiResponse(201, "Story created successfully", { story }).send(res);
  });

  getStoriesFeed = asyncHandler(async (req, res) => {
    const result = await this.storyService.getStoriesFeed(req.user._id);
    return new ApiResponse(200, "Stories feed fetched successfully", result).send(res);
  });

  deleteStory = asyncHandler(async (req, res) => {
    await this.storyService.deleteStory(req.params.id, req.user._id);
    return new ApiResponse(200, "Story deleted successfully").send(res);
  });
}

export default StoryController;
