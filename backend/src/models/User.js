import mongoose from "mongoose";

const USERNAME_REGEX = /^[a-z0-9._]{3,30}$/;

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters"],
      maxlength: [50, "Full name must not exceed 50 characters"]
    },
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        USERNAME_REGEX,
        "Username must be 3-30 characters and contain only lowercase letters, numbers, dots, or underscores"
      ]
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false
    },
    profileImage: {
      type: String,
      default: ""
    },
    profileImagePublicId: {
      type: String,
      default: ""
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [150, "Bio must not exceed 150 characters"],
      default: ""
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      }
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      }
    }
  }
);

userSchema.index({ fullName: 1 });

const User = mongoose.model("User", userSchema);

export default User;
