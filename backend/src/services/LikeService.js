import ApiError from "../utils/ApiError.js";

const getOwnerId = (doc) => {
  if (!doc?.userId) return "";
  if (typeof doc.userId === "object" && doc.userId._id) {
    return doc.userId._id.toString();
  }
  return doc.userId.toString();
};

class LikeService {
  constructor(likeRepository, postRepository, notificationService = null) {
    this.likeRepository = likeRepository;
    this.postRepository = postRepository;
    this.notificationService = notificationService;
  }

  async likePost(postId, userId) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new ApiError(404, "Post not found");
    }

    const existing = await this.likeRepository.findOne({ postId, userId });
    if (existing) {
      throw new ApiError(409, "You have already liked this post");
    }

    await this.likeRepository.create({ postId, userId });

    const ownerId = getOwnerId(post);
    if (this.notificationService && ownerId && ownerId !== userId.toString()) {
      await this.notificationService.createNotification({
        recipientId: ownerId,
        senderId: userId,
        type: "like",
        postId
      }).catch(() => {});
    }

    const [likeCount, likedByPreview] = await Promise.all([
      this.likeRepository.countByPost(postId),
      this.likeRepository.findLatestLiker(postId)
    ]);

    return {
      likeCount,
      isLiked: true,
      likedByPreview
    };
  }

  async unlikePost(postId, userId) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new ApiError(404, "Post not found");
    }

    const deleted = await this.likeRepository.delete({ postId, userId });
    if (!deleted) {
      throw new ApiError(404, "Like not found");
    }

    const ownerId = getOwnerId(post);
    if (this.notificationService && ownerId && ownerId !== userId.toString()) {
      await this.notificationService.removeNotification({
        recipientId: ownerId,
        senderId: userId,
        type: "like",
        postId
      }).catch(() => {});
    }

    const [likeCount, likedByPreview] = await Promise.all([
      this.likeRepository.countByPost(postId),
      this.likeRepository.findLatestLiker(postId)
    ]);

    return {
      likeCount,
      isLiked: false,
      likedByPreview
    };
  }

  async getPostLikes(postId, { page = 1, limit = 20, currentUserId = null, followRepository = null } = {}) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new ApiError(404, "Post not found");
    }

    const { likes, total } = await this.likeRepository.findLikersByPost(postId, {
      page,
      limit
    });

    const rawUsers = likes.map((item) => item.userId).filter(Boolean);
    let users = rawUsers;

    if (followRepository && currentUserId && rawUsers.length > 0) {
      const targetIds = rawUsers.map((u) => u._id);
      const followingSet = await followRepository.getFollowStatusSet(currentUserId, targetIds);
      users = rawUsers.map((u) => ({
        ...u,
        isFollowing: followingSet.has(u._id.toString())
      }));
    }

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
}

export default LikeService;
