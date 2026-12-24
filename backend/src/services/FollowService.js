import ApiError from "../utils/ApiError.js";

class FollowService {
  constructor(followRepository, userRepository, notificationService = null) {
    this.followRepository = followRepository;
    this.userRepository = userRepository;
    this.notificationService = notificationService;
  }

  async followUser(targetUserId, currentUserId) {
    if (targetUserId.toString() === currentUserId.toString()) {
      throw new ApiError(400, "You cannot follow yourself");
    }

    const targetUser = await this.userRepository.findById(targetUserId);
    if (!targetUser) {
      throw new ApiError(404, "User not found");
    }

    const existing = await this.followRepository.findOne({
      followerId: currentUserId,
      followingId: targetUserId
    });
    if (existing) {
      throw new ApiError(409, "You are already following this user");
    }

    await this.followRepository.create({
      followerId: currentUserId,
      followingId: targetUserId
    });

    if (this.notificationService) {
      await this.notificationService.createNotification({
        recipientId: targetUserId,
        senderId: currentUserId,
        type: "follow"
      }).catch(() => {});
    }

    const [followersCount, followingCount] = await Promise.all([
      this.followRepository.countFollowers(targetUserId),
      this.followRepository.countFollowing(currentUserId)
    ]);

    return {
      isFollowing: true,
      followersCount,
      followingCount
    };
  }

  async unfollowUser(targetUserId, currentUserId) {
    if (targetUserId.toString() === currentUserId.toString()) {
      throw new ApiError(400, "You cannot unfollow yourself");
    }

    const targetUser = await this.userRepository.findById(targetUserId);
    if (!targetUser) {
      throw new ApiError(404, "User not found");
    }

    const deleted = await this.followRepository.delete({
      followerId: currentUserId,
      followingId: targetUserId
    });
    if (!deleted) {
      throw new ApiError(404, "Follow relationship not found");
    }

    if (this.notificationService) {
      await this.notificationService.removeNotification({
        recipientId: targetUserId,
        senderId: currentUserId,
        type: "follow"
      }).catch(() => {});
    }

    const [followersCount, followingCount] = await Promise.all([
      this.followRepository.countFollowers(targetUserId),
      this.followRepository.countFollowing(currentUserId)
    ]);

    return {
      isFollowing: false,
      followersCount,
      followingCount
    };
  }

  async getFollowers(targetUserId, { page = 1, limit = 20, currentUserId = null } = {}) {
    const targetUser = await this.userRepository.findById(targetUserId);
    if (!targetUser) {
      throw new ApiError(404, "User not found");
    }

    const { users: rawUsers, total } = await this.followRepository.findFollowers(
      targetUserId,
      { page, limit }
    );

    const users = await this.attachFollowStatus(rawUsers, currentUserId);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        hasMore: page * limit < total
      }
    };
  }

  async getFollowing(targetUserId, { page = 1, limit = 20, currentUserId = null } = {}) {
    const targetUser = await this.userRepository.findById(targetUserId);
    if (!targetUser) {
      throw new ApiError(404, "User not found");
    }

    const { users: rawUsers, total } = await this.followRepository.findFollowing(
      targetUserId,
      { page, limit }
    );

    const users = await this.attachFollowStatus(rawUsers, currentUserId);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        hasMore: page * limit < total
      }
    };
  }

  async getFollowStatus(targetUserId, currentUserId) {
    const targetUser = await this.userRepository.findById(targetUserId);
    if (!targetUser) {
      throw new ApiError(404, "User not found");
    }

    if (targetUserId.toString() === currentUserId.toString()) {
      return { isFollowing: false };
    }

    const existing = await this.followRepository.findOne({
      followerId: currentUserId,
      followingId: targetUserId
    });

    return { isFollowing: Boolean(existing) };
  }

  async attachFollowStatus(users, currentUserId) {
    if (!currentUserId || !users || users.length === 0) {
      return users;
    }

    const targetIds = users.map((u) => u._id);
    const followingSet = await this.followRepository.getFollowStatusSet(
      currentUserId,
      targetIds
    );

    return users.map((u) => ({
      ...u,
      isFollowing: followingSet.has(u._id.toString())
    }));
  }
}

export default FollowService;
