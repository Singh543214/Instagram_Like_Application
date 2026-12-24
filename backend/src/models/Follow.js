import mongoose from "mongoose";

const followSchema = new mongoose.Schema(
  {
    followerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Follower ID is required"]
    },
    followingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Following ID is required"]
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      }
    }
  }
);

followSchema.index({ followerId: 1, followingId: 1 }, { unique: true });
followSchema.index({ followingId: 1 });

const Follow = mongoose.model("Follow", followSchema);

export default Follow;
