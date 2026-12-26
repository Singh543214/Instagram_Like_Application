import Comment from "../models/Comment.js";

const AUTHOR_FIELDS = "username fullName profileImage";

class CommentRepository {
  async create({ postId, userId, text }) {
    const comment = await Comment.create({ postId, userId, text });
    return this.findByIdPopulated(comment._id);
  }

  async findById(commentId) {
    return Comment.findById(commentId).select("-__v");
  }

  async findByIdPopulated(commentId) {
    return Comment.findById(commentId)
      .select("-__v")
      .populate("userId", AUTHOR_FIELDS)
      .lean();
  }

  async findByPost(postId, { page = 1, limit = 20 } = {}) {
    const filter = { postId };
    const skip = (page - 1) * limit;

    const [comments, total] = await Promise.all([
      Comment.find(filter)
        .select("-__v")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("userId", AUTHOR_FIELDS)
        .lean(),
      Comment.countDocuments(filter)
    ]);

    return { comments, total };
  }

  async updateById(commentId, { text }) {
    return Comment.findByIdAndUpdate(
      commentId,
      { $set: { text } },
      { new: true, runValidators: true }
    )
      .select("-__v")
      .populate("userId", AUTHOR_FIELDS)
      .lean();
  }

  async deleteById(commentId) {
    return Comment.findByIdAndDelete(commentId);
  }

  async countByPost(postId) {
    return Comment.countDocuments({ postId });
  }

  async getCountsByPostIds(postIds) {
    const countMap = new Map();
    if (!postIds || postIds.length === 0) {
      return countMap;
    }

    for (const id of postIds) {
      countMap.set(id.toString(), 0);
    }

    const counts = await Comment.aggregate([
      { $match: { postId: { $in: postIds } } },
      { $group: { _id: "$postId", count: { $sum: 1 } } }
    ]);

    for (const item of counts) {
      countMap.set(item._id.toString(), item.count);
    }

    return countMap;
  }

  async deleteByPost(postId) {
    return Comment.deleteMany({ postId });
  }

  async deleteByPostIds(postIds) {
    if (!postIds || postIds.length === 0) return null;
    return Comment.deleteMany({ postId: { $in: postIds } });
  }

  async deleteByUser(userId) {
    return Comment.deleteMany({ userId });
  }
}

export default CommentRepository;
