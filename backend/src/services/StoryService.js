import ApiError from "../utils/ApiError.js";
import { uploadImageBuffer, deleteImage } from "../config/cloudinary.js";

const DEFAULT_MEDIA_SERVICE = {
  uploadImage: (buffer, folder) => uploadImageBuffer(buffer, folder),
  deleteImage: (publicId) => deleteImage(publicId)
};

const getOwnerId = (story) => {
  if (!story?.userId) return "";
  if (typeof story.userId === "object" && story.userId._id) {
    return story.userId._id.toString();
  }
  return story.userId.toString();
};

const groupStoriesByUser = (stories) => {
  const map = new Map();

  for (const story of stories) {
    const author = typeof story.userId === "object" ? story.userId : { _id: story.userId };
    const key = author._id.toString();

    if (!map.has(key)) {
      map.set(key, {
        user: author,
        stories: []
      });
    }

    map.get(key).stories.push(story);
  }

  return Array.from(map.values());
};

class StoryService {
  constructor(storyRepository, followRepository = null, mediaService = DEFAULT_MEDIA_SERVICE) {
    this.storyRepository = storyRepository;
    this.followRepository = followRepository;
    this.mediaService = mediaService;
  }

  async createStory(userId, file) {
    if (!file || !file.buffer) {
      throw new ApiError(400, "Story image file is required");
    }

    const uploaded = await this.mediaService.uploadImage(file.buffer, "snapspace/stories");

    return this.storyRepository.create({
      userId,
      image: uploaded.url,
      imagePublicId: uploaded.publicId
    });
  }

  async getStoriesFeed(userId) {
    const followingIds = this.followRepository
      ? await this.followRepository.getFollowingIds(userId)
      : [];

    const authorIds = [userId, ...followingIds];
    const stories = await this.storyRepository.findActiveByAuthors(authorIds);
    const groups = groupStoriesByUser(stories);

    return {
      stories,
      groups
    };
  }

  async deleteStory(storyId, userId) {
    const story = await this.storyRepository.findById(storyId);
    if (!story) {
      throw new ApiError(404, "Story not found");
    }

    if (getOwnerId(story) !== userId.toString()) {
      throw new ApiError(403, "You are not authorized to delete this story");
    }

    await this.storyRepository.deleteById(storyId);

    if (story.imagePublicId) {
      await this.mediaService.deleteImage(story.imagePublicId).catch(() => {});
    }
  }
}

export default StoryService;
