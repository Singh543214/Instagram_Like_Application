import Post from "../models/Post.js";

const AUTHOR_FIELDS = "username fullName profileImage";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

class PostRepository {
  async create(postData) {
    const post = await Post.create(postData);
    return this.findByIdPopulated(post._id);
  }

  async findById(postId) {
    return Post.findById(postId).select("-__v");
  }

  async findByIdPopulated(postId) {
    return Post.findById(postId)
      .select("-__v")
      .populate("userId", AUTHOR_FIELDS)
      .lean();
  }

  async updateById(postId, updates) {
    return Post.findByIdAndUpdate(
      postId,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .select("-__v")
      .populate("userId", AUTHOR_FIELDS)
      .lean();
  }

  async deleteById(postId) {
    return Post.findByIdAndDelete(postId);
  }

  async findByUser(userId, { page = 1, limit = 12 } = {}) {
    const filter = { userId };
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .select("-__v")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("userId", AUTHOR_FIELDS)
        .lean(),
      Post.countDocuments(filter)
    ]);

    return { posts, total };
  }

  async countByUser(userId) {
    return Post.countDocuments({ userId });
  }

  async findAllByUser(userId) {
    return Post.find({ userId }).select("_id imagePublicId").lean();
  }

  async deleteByUser(userId) {
    return Post.deleteMany({ userId });
  }

  async findFeed(authorIds, { page = 1, limit = 10 } = {}) {
    const filter = { userId: { $in: authorIds } };
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .select("-__v")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("userId", AUTHOR_FIELDS)
        .lean(),
      Post.countDocuments(filter)
    ]);

    return { posts, total };
  }

  async explore({ filter = "for-you", q = "", page = 1, limit = 12 } = {}) {
    const trimmed = q.trim();
    const queryFilter = {};

    if (filter === "places") {
      queryFilter.location = trimmed
        ? { $regex: escapeRegex(trimmed), $options: "i" }
        : { $ne: "" };
    } else if (filter === "tags") {
      const normalizedTag = trimmed.replace(/^#/, "").toLowerCase();
      queryFilter.tags = normalizedTag
        ? { $regex: escapeRegex(normalizedTag), $options: "i" }
        : { $exists: true, $not: { $size: 0 } };
    } else if (trimmed) {
      const regex = new RegExp(escapeRegex(trimmed), "i");
      const normalizedTag = trimmed.replace(/^#/, "").toLowerCase();
      queryFilter.$or = [
        { caption: regex },
        { location: regex },
        { tags: normalizedTag }
      ];
    }

    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find(queryFilter)
        .select("-__v")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("userId", AUTHOR_FIELDS)
        .lean(),
      Post.countDocuments(queryFilter)
    ]);

    return { posts, total };
  }
}

export default PostRepository;
