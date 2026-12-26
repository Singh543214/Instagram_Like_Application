import ApiError from "../utils/ApiError.js";
import extractTags from "../utils/extractTags.js";
import enrichPosts from "../utils/enrichPosts.js";
import { uploadImageBuffer, deleteImage } from "../config/cloudinary.js";

const DEFAULT_MEDIA_SERVICE = {
  uploadImage: (buffer, folder) => uploadImageBuffer(buffer, folder),
  deleteImage: (publicId) => deleteImage(publicId)
};

const getOwnerId = (post) => {
  if (!post?.userId) return "";
  if (typeof post.userId === "object" && post.userId._id) {
    return post.userId._id.toString();
  }
  return post.userId.toString();
};

const buildPagination = (page, limit, total) => ({
  page,
  limit,
  total,
  hasMore: page * limit < total
});

class PostService {
  constructor(
    postRepository,
    userRepository,
    mediaService = DEFAULT_MEDIA_SERVICE,
    socialDeps = {}
  ) {
    this.postRepository = postRepository;
    this.userRepository = userRepository;
    this.mediaService = mediaService;
    this.followRepository = socialDeps.followRepository || null;
    this.likeRepository = socialDeps.likeRepository || null;
    this.savedPostRepository = socialDeps.savedPostRepository || null;
    this.commentRepository = socialDeps.commentRepository || null;
    this.notificationRepository = socialDeps.notificationRepository || null;
  }

  async createPost(userId, file, { caption = "", location = "", altText = "" } = {}) {
    if (!file || !file.buffer) {
      throw new ApiError(400, "Post image file is required");
    }

    const uploaded = await this.mediaService.uploadImage(file.buffer, "snapspace/posts");
    const trimmedCaption = caption.trim();
    const tags = extractTags(trimmedCaption);

    return this.postRepository.create({
      userId,
      image: uploaded.url,
      imagePublicId: uploaded.publicId,
      caption: trimmedCaption,
      location: location.trim(),
      altText: altText.trim(),
      tags
    });
  }

  async getPostById(postId, currentUserId = null) {
    const post = await this.postRepository.findByIdPopulated(postId);
    if (!post) {
      throw new ApiError(404, "Post not found");
    }

    const [enriched] = await enrichPosts([post], currentUserId, {
      likeRepository: this.likeRepository,
      savedPostRepository: this.savedPostRepository,
      commentRepository: this.commentRepository
    });

    return enriched;
  }

  async updatePost(postId, userId, { caption, location, altText } = {}) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new ApiError(404, "Post not found");
    }

    if (getOwnerId(post) !== userId.toString()) {
      throw new ApiError(403, "You are not authorized to update this post");
    }

    const updates = {};

    if (caption !== undefined) {
      const trimmedCaption = caption.trim();
      updates.caption = trimmedCaption;
      updates.tags = extractTags(trimmedCaption);
    }

    if (location !== undefined) {
      updates.location = location.trim();
    }

    if (altText !== undefined) {
      updates.altText = altText.trim();
    }

    if (Object.keys(updates).length === 0) {
      throw new ApiError(400, "No post fields provided to update");
    }

    return this.postRepository.updateById(postId, updates);
  }

  async deletePost(postId, userId) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new ApiError(404, "Post not found");
    }

    if (getOwnerId(post) !== userId.toString()) {
      throw new ApiError(403, "You are not authorized to delete this post");
    }

    const cascadeTasks = [];
    if (this.likeRepository?.deleteByPost) {
      cascadeTasks.push(this.likeRepository.deleteByPost(postId));
    }
    if (this.savedPostRepository?.deleteByPost) {
      cascadeTasks.push(this.savedPostRepository.deleteByPost(postId));
    }
    if (this.commentRepository?.deleteByPost) {
      cascadeTasks.push(this.commentRepository.deleteByPost(postId));
    }
    if (this.notificationRepository?.deleteByPost) {
      cascadeTasks.push(this.notificationRepository.deleteByPost(postId));
    }

    if (cascadeTasks.length > 0) {
      await Promise.all(cascadeTasks);
    }

    await this.postRepository.deleteById(postId);

    if (post.imagePublicId) {
      await this.mediaService.deleteImage(post.imagePublicId).catch(() => {});
    }
  }

  async getUserPosts(targetUserId, { page = 1, limit = 12, currentUserId = null } = {}) {
    const targetUser = await this.userRepository.findById(targetUserId);
    if (!targetUser) {
      throw new ApiError(404, "User not found");
    }

    const { posts: rawPosts, total } = await this.postRepository.findByUser(targetUserId, {
      page,
      limit
    });

    const posts = await enrichPosts(rawPosts, currentUserId, {
      likeRepository: this.likeRepository,
      savedPostRepository: this.savedPostRepository,
      commentRepository: this.commentRepository
    });

    return {
      posts,
      pagination: buildPagination(page, limit, total)
    };
  }

  async getHomeFeed(userId, { page = 1, limit = 10 } = {}) {
    const followingIds = this.followRepository
      ? await this.followRepository.getFollowingIds(userId)
      : [];

    const authorIds = [...followingIds, userId];
    const { posts: rawPosts, total } = await this.postRepository.findFeed(authorIds, {
      page,
      limit
    });

    const posts = await enrichPosts(rawPosts, userId, {
      likeRepository: this.likeRepository,
      savedPostRepository: this.savedPostRepository,
      commentRepository: this.commentRepository
    });

    return {
      posts,
      pagination: buildPagination(page, limit, total)
    };
  }

  async explorePosts({ filter = "for-you", q = "", page = 1, limit = 12, currentUserId = null } = {}) {
    const normalizedFilter = filter.toLowerCase();

    if (normalizedFilter === "people") {
      const { users: rawUsers, total } = await this.userRepository.search(q || "", {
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
        filter: normalizedFilter,
        users,
        posts: [],
        pagination: buildPagination(page, limit, total)
      };
    }

    const { posts: rawPosts, total } = await this.postRepository.explore({
      filter: normalizedFilter,
      q,
      page,
      limit
    });

    const posts = await enrichPosts(rawPosts, currentUserId, {
      likeRepository: this.likeRepository,
      savedPostRepository: this.savedPostRepository,
      commentRepository: this.commentRepository
    });

    return {
      filter: normalizedFilter,
      posts,
      users: [],
      pagination: buildPagination(page, limit, total)
    };
  }
}

export default PostService;
