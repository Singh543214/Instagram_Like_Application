import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Post author is required"]
    },
    image: {
      type: String,
      required: [true, "Post image URL is required"],
      trim: true
    },
    imagePublicId: {
      type: String,
      required: [true, "Post image public ID is required"],
      trim: true
    },
    caption: {
      type: String,
      trim: true,
      maxlength: [2200, "Caption must not exceed 2,200 characters"],
      default: ""
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, "Location must not exceed 100 characters"],
      default: ""
    },
    altText: {
      type: String,
      trim: true,
      maxlength: [300, "Alt text must not exceed 300 characters"],
      default: ""
    },
    tags: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      }
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      }
    }
  }
);

postSchema.index({ userId: 1, createdAt: -1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ tags: 1 });
postSchema.index({ location: 1 });

const Post = mongoose.model("Post", postSchema);

export default Post;
