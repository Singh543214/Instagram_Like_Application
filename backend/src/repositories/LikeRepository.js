import Like from "../models/Like.js";

const USER_FIELDS = "username fullName profileImage bio";
const AUTHOR_FIELDS = "username fullName profileImage";

class LikeRepository {
  async create({ postId, userId }) {
    return Like.create({ postId, userId });
  }

  async delete({ postId, userId }) {
    return Like.findOneAndDelete({ postId, userId });
  }

  async findOne({ postId, userId }) {
    return Like.findOne({ postId, userId }).lean();
  }

  async countByPost(postId) {
    return Like.countDocuments({ postId });
  }

  async findLatestLiker(postId) {
    const like = await Like.findOne({ postId })
      .sort({ createdAt: -1 })
      .populate("userId", "username")
      .lean();
    return like?.userId?.username || null;
  }

  async findLikersByPost(postId, { page = 1, limit = 20 } = {}) {
    const filter = { postId };
    const skip = (page - 1) * limit;

    const [likes, total] = await Promise.all([
      Like.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("userId", USER_FIELDS)
        .lean(),
      Like.countDocuments(filter)
    ]);

    return { likes, total };
  }

  async findLikedPostsByUser(userId, { page = 1, limit = 12 } = {}) {
    const filter = { userId };
    const skip = (page - 1) * limit;

    const [likes, total] = await Promise.all([
      Like.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate({
          path: "postId",
          select: "-__v",
          populate: { path: "userId", select: AUTHOR_FIELDS }
        })
        .lean(),
      Like.countDocuments(filter)
    ]);

    const posts = likes.map((item) => item.postId).filter(Boolean);
    return { posts, total };
  }

  async getStatsByPostIds(postIds, currentUserId = null) {
    const statsMap = new Map();
    if (!postIds || postIds.length === 0) {
      return statsMap;
    }

    for (const id of postIds) {
      statsMap.set(id.toString(), {
        likeCount: 0,
        isLiked: false,
        likedByPreview: null
      });
    }

    const likes = await Like.find({ postId: { $in: postIds } })
      .sort({ createdAt: -1 })
      .populate("userId", "username")
      .lean();

    const currentIdStr = currentUserId ? currentUserId.toString() : null;

    for (const like of likes) {
      const key = like.postId.toString();
      const entry = statsMap.get(key);
      if (!entry) continue;

      entry.likeCount += 1;

      const likerId = like.userId?._id?.toString() || like.userId?.toString();
      if (currentIdStr && likerId === currentIdStr) {
        entry.isLiked = true;
      }

      if (!entry.likedByPreview && like.userId?.username) {
        entry.likedByPreview = like.userId.username;
      }
    }

    return statsMap;
  }

  async deleteByPost(postId) {
    return Like.deleteMany({ postId });
  }

  async deleteByPostIds(postIds) {
    if (!postIds || postIds.length === 0) return null;
    return Like.deleteMany({ postId: { $in: postIds } });
  }

  async deleteByUser(userId) {
    return Like.deleteMany({ userId });
  }
}

export default LikeRepository;
