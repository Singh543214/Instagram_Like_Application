import ApiError from "../utils/ApiError.js";

class SavedPostService {
  constructor(savedPostRepository, postRepository) {
    this.savedPostRepository = savedPostRepository;
    this.postRepository = postRepository;
  }

  async savePost(postId, userId) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new ApiError(404, "Post not found");
    }

    const existing = await this.savedPostRepository.findOne({ userId, postId });
    if (existing) {
      throw new ApiError(409, "Post is already saved");
    }

    await this.savedPostRepository.create({ userId, postId });

    return { isSaved: true };
  }

  async unsavePost(postId, userId) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new ApiError(404, "Post not found");
    }

    const deleted = await this.savedPostRepository.delete({ userId, postId });
    if (!deleted) {
      throw new ApiError(404, "Saved post not found");
    }

    return { isSaved: false };
  }
}

export default SavedPostService;
