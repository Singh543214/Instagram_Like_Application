import bcrypt from "bcrypt";
import ApiError from "../utils/ApiError.js";
import generateToken from "../utils/generateToken.js";

const SALT_ROUNDS = 10;

class AuthService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async register({ fullName, username, email, password }) {
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedUsername = username.toLowerCase().trim();

    const [existingEmail, existingUsername] = await Promise.all([
      this.userRepository.findByEmail(normalizedEmail),
      this.userRepository.findByUsername(normalizedUsername)
    ]);

    if (existingEmail) {
      throw new ApiError(409, "Email is already registered");
    }

    if (existingUsername) {
      throw new ApiError(409, "Username is already taken");
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await this.userRepository.create({
      fullName: fullName.trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword
    });

    const token = generateToken(user._id);
    return { user, token };
  }

  async login({ identifier, password }) {
    const user = await this.userRepository.findByIdentifier(identifier, true);
    if (!user) {
      throw new ApiError(401, "Invalid email/username or password");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid email/username or password");
    }

    const token = generateToken(user._id);
    const safeUser = user.toJSON();
    return { user: safeUser, token };
  }

  async getCurrentUser(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }
    return user;
  }

  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await this.userRepository.findByIdWithPassword(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const isCurrentValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentValid) {
      throw new ApiError(401, "Current password is incorrect");
    }

    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await this.userRepository.updateById(userId, { password: hashedPassword });
  }
}

export default AuthService;
