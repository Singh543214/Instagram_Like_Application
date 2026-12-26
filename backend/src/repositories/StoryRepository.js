import Story from "../models/Story.js";

const AUTHOR_FIELDS = "username fullName profileImage";

class StoryRepository {
  async create(storyData) {
    const story = await Story.create(storyData);
    return this.findByIdPopulated(story._id);
  }

  async findById(storyId) {
    return Story.findById(storyId).select("-__v");
  }

  async findByIdPopulated(storyId) {
    return Story.findById(storyId)
      .select("-__v")
      .populate("userId", AUTHOR_FIELDS)
      .lean();
  }

  async findActiveByAuthors(authorIds) {
    if (!authorIds || authorIds.length === 0) {
      return [];
    }

    return Story.find({
      userId: { $in: authorIds },
      expiresAt: { $gt: new Date() }
    })
      .select("-__v")
      .sort({ createdAt: -1 })
      .populate("userId", AUTHOR_FIELDS)
      .lean();
  }

  async findAllByUser(userId) {
    return Story.find({ userId }).select("_id imagePublicId").lean();
  }

  async deleteById(storyId) {
    return Story.findByIdAndDelete(storyId);
  }

  async deleteByUser(userId) {
    return Story.deleteMany({ userId });
  }
}

export default StoryRepository;
