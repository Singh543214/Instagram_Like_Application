import ApiError from "../utils/ApiError.js";
import enrichPosts from "../utils/enrichPosts.js";
import { uploadImageBuffer, deleteImage } from "../config/cloudinary.js";

const DEFAULT_MEDIA_SERVICE = {
  uploadImage: (buffer, folder) => uploadImageBuffer(buffer, folder),
  deleteImage: (publicId) => deleteImage(publicId)
};

class UserService {
  constructor(userRepository, mediaService = DEFAULT_MEDIA_SERVICE, socialDeps = {}) {
    this.userRepository = userRepository;
    this.mediaService = mediaService;
    this.postRepository = socialDeps.postRepository || null;
    this.followRepository = socialDeps.followRepository || null;
    this.likeRepository = socialDeps.likeRepository || null;
    this.savedPostRepository = socialDeps.savedPostRepository || null;
    this.commentRepository = socialDeps.commentRepository || null;
    this.storyRepository = socialDeps.storyRepository || null;
    this.notificationRepository = socialDeps.notificationRepository || null;
  }

  async enrichProfile(user, currentUserId = null) {
    const plainUser = typeof user.toJSON === "function" ? user.toJSON() : { ...user };
    const hasSocialRepos = this.postRepository || this.followRepository;

    if (!hasSocialRepos) {
      return plainUser;
    }

    const targetIdStr = plainUser._id.toString();
    const isSelf = currentUserId && currentUserId.toString() === targetIdStr;

    const [postsCount, followersCount, followingCount, followRecord] = await Promise.all([
      this.postRepository ? this.postRepository.countByUser(plainUser._id) : Promise.resolve(0),
      this.followRepository
        ? this.followRepository.countFollowers(plainUser._id)
        : Promise.resolve(0),
      this.followRepository
        ? this.followRepository.countFollowing(plainUser._id)
        : Promise.resolve(0),
      this.followRepository && currentUserId && !isSelf
        ? this.followRepository.findOne({
            followerId: currentUserId,
            followingId: plainUser._id
          })
        : Promise.resolve(null)
    ]);

    return {
      ...plainUser,
      postsCount,
      followersCount,
      followingCount,
      isFollowing: Boolean(followRecord)
    };
  }

  async getProfileById(userId, currentUserId = null) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }
    return this.enrichProfile(user, currentUserId);
  }

  async getProfileByUsername(username, currentUserId = null) {
    const user = await this.userRepository.findByUsername(username);
    if (!user) {
      throw new ApiError(404, "User not found");
    }
    return this.enrichProfile(user, currentUserId);
  }

  async updateProfile(userId, { fullName, username, bio }) {
    const currentUser = await this.userRepository.findById(userId);
    if (!currentUser) {
      throw new ApiError(404, "User not found");
    }

    const updates = {};

    if (fullName !== undefined) {
      updates.fullName = fullName.trim();
    }

    if (bio !== undefined) {
      updates.bio = bio.trim();
    }

    if (username !== undefined) {
      const normalizedUsername = username.toLowerCase().trim();
      if (normalizedUsername !== currentUser.username) {
        const existing = await this.userRepository.findByUsername(normalizedUsername);
        if (existing) {
          throw new ApiError(409, "Username is already taken");
        }
      }
      updates.username = normalizedUsername;
    }

    if (Object.keys(updates).length === 0) {
      throw new ApiError(400, "No profile fields provided to update");
    }

    return this.userRepository.updateById(userId, updates);
  }

  async updateProfileImage(userId, file) {
    if (!file || !file.buffer) {
      throw new ApiError(400, "Profile image file is required");
    }

    const currentUser = await this.userRepository.findById(userId);
    if (!currentUser) {
      throw new ApiError(404, "User not found");
    }

    const uploaded = await this.mediaService.uploadImage(file.buffer, "snapspace/profiles");

    const updatedUser = await this.userRepository.updateById(userId, {
      profileImage: uploaded.url,
      profileImagePublicId: uploaded.publicId
    });

    if (currentUser.profileImagePublicId) {
      await this.mediaService.deleteImage(currentUser.profileImagePublicId).catch(() => {});
    }

    return updatedUser;
  }

  async searchUsers(searchQuery, { page = 1, limit = 20, currentUserId = null } = {}) {
    const { users: rawUsers, total } = await this.userRepository.search(searchQuery, {
      page,
      limit,
      excludeUserId: currentUserId
    });

    let users = rawUsers;
    if (this.followRepository && currentUserId && rawUsers.length > 0) {
      const followingSet = await this.followRepository.getFollowStatusSet(
        currentUserId,
        rawUsers.map((u) => u._id)
      );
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

  async getSuggestions(currentUserId, { limit = 5 } = {}) {
    const followingIds = this.followRepository
      ? await this.followRepository.getFollowingIds(currentUserId)
      : [];

    const excludeUserIds = [currentUserId, ...followingIds];
    const users = await this.userRepository.findSuggestions({
      excludeUserIds,
      limit
    });

    return {
      users: users.map((u) => ({
        ...u,
        isFollowing: false
      }))
    };
  }

  async getSavedPosts(currentUserId, { page = 1, limit = 12 } = {}) {
    if (!this.savedPostRepository) {
      throw new ApiError(500, "Saved posts repository is not configured");
    }

    const { posts: rawPosts, total } = await this.savedPostRepository.findSavedPostsByUser(
      currentUserId,
      { page, limit }
    );

    const posts = await enrichPosts(rawPosts, currentUserId, {
      likeRepository: this.likeRepository,
      savedPostRepository: this.savedPostRepository,
      commentRepository: this.commentRepository
    });

    return {
      posts,
      pagination: {
        page,
        limit,
        total,
        hasMore: page * limit < total
      }
    };
  }

  async getLikedPosts(currentUserId, { page = 1, limit = 12 } = {}) {
    if (!this.likeRepository) {
      throw new ApiError(500, "Likes repository is not configured");
    }

    const { posts: rawPosts, total } = await this.likeRepository.findLikedPostsByUser(
      currentUserId,
      { page, limit }
    );

    const posts = await enrichPosts(rawPosts, currentUserId, {
      likeRepository: this.likeRepository,
      savedPostRepository: this.savedPostRepository,
      commentRepository: this.commentRepository
    });

    return {
      posts,
      pagination: {
        page,
        limit,
        total,
        hasMore: page * limit < total
      }
    };
  }

  async deleteAccount(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const [userPosts, userStories] = await Promise.all([
      this.postRepository?.findAllByUser ? this.postRepository.findAllByUser(userId) : [],
      this.storyRepository?.findAllByUser ? this.storyRepository.findAllByUser(userId) : []
    ]);

    const postIds = userPosts.map((post) => post._id);
    const assetPublicIds = [
      user.profileImagePublicId,
      ...userPosts.map((post) => post.imagePublicId),
      ...userStories.map((story) => story.imagePublicId)
    ].filter(Boolean);

    const cascadeTasks = [];

    if (postIds.length > 0) {
      if (this.likeRepository?.deleteByPostIds) {
        cascadeTasks.push(this.likeRepository.deleteByPostIds(postIds));
      }
      if (this.savedPostRepository?.deleteByPostIds) {
        cascadeTasks.push(this.savedPostRepository.deleteByPostIds(postIds));
      }
      if (this.commentRepository?.deleteByPostIds) {
        cascadeTasks.push(this.commentRepository.deleteByPostIds(postIds));
      }
      if (this.notificationRepository?.deleteByPostIds) {
        cascadeTasks.push(this.notificationRepository.deleteByPostIds(postIds));
      }
    }

    if (this.likeRepository?.deleteByUser) {
      cascadeTasks.push(this.likeRepository.deleteByUser(userId));
    }
    if (this.savedPostRepository?.deleteByUser) {
      cascadeTasks.push(this.savedPostRepository.deleteByUser(userId));
    }
    if (this.commentRepository?.deleteByUser) {
      cascadeTasks.push(this.commentRepository.deleteByUser(userId));
    }
    if (this.followRepository?.deleteByUser) {
      cascadeTasks.push(this.followRepository.deleteByUser(userId));
    }
    if (this.notificationRepository?.deleteByUser) {
      cascadeTasks.push(this.notificationRepository.deleteByUser(userId));
    }
    if (this.storyRepository?.deleteByUser) {
      cascadeTasks.push(this.storyRepository.deleteByUser(userId));
    }
    if (this.postRepository?.deleteByUser) {
      cascadeTasks.push(this.postRepository.deleteByUser(userId));
    }

    if (cascadeTasks.length > 0) {
      await Promise.all(cascadeTasks);
    }

    await this.userRepository.deleteById(userId);

    if (assetPublicIds.length > 0) {
      await Promise.all(
        assetPublicIds.map((publicId) => this.mediaService.deleteImage(publicId).catch(() => {}))
      );
    }
  }
}

export default UserService;
