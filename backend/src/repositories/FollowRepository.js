import Follow from "../models/Follow.js";

const USER_FIELDS = "username fullName profileImage bio";

class FollowRepository {
  async create({ followerId, followingId }) {
    return Follow.create({ followerId, followingId });
  }

  async delete({ followerId, followingId }) {
    return Follow.findOneAndDelete({ followerId, followingId });
  }

  async findOne({ followerId, followingId }) {
    return Follow.findOne({ followerId, followingId }).lean();
  }

  async getFollowingIds(followerId) {
    const records = await Follow.find({ followerId })
      .select("followingId")
      .lean();
    return records.map((item) => item.followingId);
  }

  async findFollowers(userId, { page = 1, limit = 20 } = {}) {
    const filter = { followingId: userId };
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      Follow.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("followerId", USER_FIELDS)
        .lean(),
      Follow.countDocuments(filter)
    ]);

    const users = records.map((item) => item.followerId).filter(Boolean);
    return { users, total };
  }

  async findFollowing(userId, { page = 1, limit = 20 } = {}) {
    const filter = { followerId: userId };
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      Follow.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("followingId", USER_FIELDS)
        .lean(),
      Follow.countDocuments(filter)
    ]);

    const users = records.map((item) => item.followingId).filter(Boolean);
    return { users, total };
  }

  async countFollowers(userId) {
    return Follow.countDocuments({ followingId: userId });
  }

  async countFollowing(userId) {
    return Follow.countDocuments({ followerId: userId });
  }

  async getFollowStatusSet(followerId, targetUserIds) {
    const followingSet = new Set();
    if (!followerId || !targetUserIds || targetUserIds.length === 0) {
      return followingSet;
    }

    const records = await Follow.find({
      followerId,
      followingId: { $in: targetUserIds }
    })
      .select("followingId")
      .lean();

    for (const record of records) {
      followingSet.add(record.followingId.toString());
    }

    return followingSet;
  }

  async deleteByUser(userId) {
    return Follow.deleteMany({
      $or: [{ followerId: userId }, { followingId: userId }]
    });
  }
}

export default FollowRepository;
