import mongoose from "mongoose";

const STORY_TTL_MS = 24 * 60 * 60 * 1000;

const storySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Story author is required"]
    },
    image: {
      type: String,
      required: [true, "Story image URL is required"],
      trim: true
    },
    imagePublicId: {
      type: String,
      required: [true, "Story image public ID is required"],
      trim: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + STORY_TTL_MS)
    }
  },
  {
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

// MongoDB TTL index automatically removes expired story documents after expiresAt
storySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
storySchema.index({ userId: 1, createdAt: -1 });

const Story = mongoose.model("Story", storySchema);

export default Story;
