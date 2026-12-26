import SavedPost from "../models/SavedPost.js";

const AUTHOR_FIELDS = "username fullName profileImage";

class SavedPostRepository {
  async create({ userId, postId }) {
    return SavedPost.create({ userId, postId });
  }

  async delete({ userId, postId }) {
    return SavedPost.findOneAndDelete({ userId, postId });
  }

  async findOne({ userId, postId }) {
    return SavedPost.findOne({ userId, postId }).lean();
  }

  async findSavedPostsByUser(userId, { page = 1, limit = 12 } = {}) {
    const filter = { userId };
    const skip = (page - 1) * limit;

    const [saved, total] = await Promise.all([
      SavedPost.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate({
          path: "postId",
          select: "-__v",
          populate: { path: "userId", select: AUTHOR_FIELDS }
        })
        .lean(),
      SavedPost.countDocuments(filter)
    ]);

    const posts = saved.map((item) => item.postId).filter(Boolean);
    return { posts, total };
  }

  async getSavedPostIds(postIds, userId) {
    const savedSet = new Set();
    if (!userId || !postIds || postIds.length === 0) {
      return savedSet;
    }

    const records = await SavedPost.find({
      userId,
      postId: { $in: postIds }
    })
      .select("postId")
      .lean();

    for (const record of records) {
      savedSet.add(record.postId.toString());
    }

    return savedSet;
  }

  async deleteByPost(postId) {
    return SavedPost.deleteMany({ postId });
  }

  async deleteByPostIds(postIds) {
    if (!postIds || postIds.length === 0) return null;
    return SavedPost.deleteMany({ postId: { $in: postIds } });
  }

  async deleteByUser(userId) {
    return SavedPost.deleteMany({ userId });
  }
}

export default SavedPostRepository;
