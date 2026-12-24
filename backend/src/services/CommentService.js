import ApiError from "../utils/ApiError.js";

const getId = (ref) => {
  if (!ref) return "";
  if (typeof ref === "object" && ref._id) {
    return ref._id.toString();
  }
  return ref.toString();
};

class CommentService {
  constructor(commentRepository, postRepository, notificationService = null) {
    this.commentRepository = commentRepository;
    this.postRepository = postRepository;
    this.notificationService = notificationService;
  }

  async addComment(postId, userId, text) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new ApiError(404, "Post not found");
    }

    const comment = await this.commentRepository.create({
      postId,
      userId,
      text: text.trim()
    });

    const postOwnerId = getId(post.userId);
    if (this.notificationService && postOwnerId && postOwnerId !== userId.toString()) {
      await this.notificationService.createNotification({
        recipientId: postOwnerId,
        senderId: userId,
        type: "comment",
        postId,
        commentId: comment._id
      }).catch(() => {});
    }

    const commentCount = await this.commentRepository.countByPost(postId);
    return { comment, commentCount };
  }

  async getComments(postId, { page = 1, limit = 20 } = {}) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new ApiError(404, "Post not found");
    }

    const { comments, total } = await this.commentRepository.findByPost(postId, {
      page,
      limit
    });

    return {
      comments,
      pagination: {
        page,
        limit,
        total,
        hasMore: page * limit < total
      }
    };
  }

  async updateComment(commentId, userId, text) {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new ApiError(404, "Comment not found");
    }

    if (getId(comment.userId) !== userId.toString()) {
      throw new ApiError(403, "You are not authorized to update this comment");
    }

    return this.commentRepository.updateById(commentId, {
      text: text.trim()
    });
  }

  async deleteComment(commentId, userId) {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw new ApiError(404, "Comment not found");
    }

    const post = await this.postRepository.findById(comment.postId);
    const isCommentOwner = getId(comment.userId) === userId.toString();
    const isPostOwner = post && getId(post.userId) === userId.toString();

    if (!isCommentOwner && !isPostOwner) {
      throw new ApiError(403, "You are not authorized to delete this comment");
    }

    await this.commentRepository.deleteById(commentId);

    const postOwnerId = post ? getId(post.userId) : "";
    if (this.notificationService && postOwnerId) {
      await this.notificationService.removeNotification({
        recipientId: postOwnerId,
        type: "comment",
        commentId
      }).catch(() => {});
    }

    const commentCount = await this.commentRepository.countByPost(comment.postId);
    return { commentCount };
  }
}

export default CommentService;
