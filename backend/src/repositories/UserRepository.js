import User from "../models/User.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

class UserRepository {
  async create(userData) {
    const user = await User.create(userData);
    return this.findById(user._id);
  }

  async findById(userId) {
    return User.findById(userId).select("-password -__v");
  }

  async findByIdWithPassword(userId) {
    return User.findById(userId).select("+password");
  }

  async findByEmail(email) {
    return User.findOne({ email: email.toLowerCase().trim() }).select("-password -__v");
  }

  async findByUsername(username) {
    return User.findOne({ username: username.toLowerCase().trim() }).select("-password -__v");
  }

  async findByIdentifier(identifier, includePassword = false) {
    const normalized = identifier.toLowerCase().trim();
    const query = User.findOne({
      $or: [{ email: normalized }, { username: normalized }]
    });

    if (includePassword) {
      query.select("+password");
    } else {
      query.select("-password -__v");
    }

    return query;
  }

  async search(searchQuery, { page = 1, limit = 20, excludeUserId = null } = {}) {
    const regex = new RegExp(escapeRegex(searchQuery.trim()), "i");
    const filter = {
      $or: [{ username: regex }, { fullName: regex }]
    };

    if (excludeUserId) {
      filter._id = { $ne: excludeUserId };
    }

    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(filter)
        .select("fullName username profileImage bio")
        .sort({ username: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter)
    ]);

    return { users, total };
  }

  async findSuggestions({ excludeUserIds = [], limit = 5 } = {}) {
    const filter =
      excludeUserIds.length > 0 ? { _id: { $nin: excludeUserIds } } : {};

    return User.find(filter)
      .select("fullName username profileImage bio")
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  }

  async updateById(userId, updates) {
    return User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password -__v");
  }

  async deleteById(userId) {
    return User.findByIdAndDelete(userId);
  }
}

export default UserRepository;
