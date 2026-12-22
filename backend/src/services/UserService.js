import ApiError from "../utils/ApiError.js";
import { uploadImageBuffer, deleteImage } from "../config/cloudinary.js";

const DEFAULT_MEDIA_SERVICE = {
  uploadImage: (buffer, folder) => uploadImageBuffer(buffer, folder),
  deleteImage: (publicId) => deleteImage(publicId)
};

class UserService {
  constructor(userRepository, mediaService = DEFAULT_MEDIA_SERVICE) {
    this.userRepository = userRepository;
    this.mediaService = mediaService;
  }

  async getProfileById(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }
    return user;
  }

  async getProfileByUsername(username) {
    const user = await this.userRepository.findByUsername(username);
    if (!user) {
      throw new ApiError(404, "User not found");
    }
    return user;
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
    const { users, total } = await this.userRepository.search(searchQuery, {
      page,
      limit,
      excludeUserId: currentUserId
    });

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

  async deleteAccount(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    if (user.profileImagePublicId) {
      await this.mediaService.deleteImage(user.profileImagePublicId).catch(() => {});
    }

    // Parts 2-4 extend this method to cascade delete Posts, Likes, SavedPosts,
    // Comments, Follows, Stories, and Notifications owned by or referencing this user.
    await this.userRepository.deleteById(userId);
  }
}

export default UserService;
