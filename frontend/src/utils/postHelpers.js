export function getPostAuthor(post) {
  if (!post) return null;
  if (post.userId && typeof post.userId === "object") {
    return post.userId;
  }
  if (post.author && typeof post.author === "object") {
    return post.author;
  }
  return null;
}

export function isPostOwner(post, currentUser) {
  if (!post || !currentUser?._id) return false;
  const author = getPostAuthor(post);
  const authorId = author?._id || (typeof post.userId === "string" ? post.userId : null);
  if (!authorId) return false;
  return String(authorId) === String(currentUser._id);
}

/**
 * Splits a caption string into plain text and clickable hashtag tokens.
 */
export function parseCaptionTokens(caption = "") {
  if (!caption) return [];
  const regex = /(#[a-zA-Z0-9_]+)/g;
  const parts = caption.split(regex);
  return parts
    .filter((part) => part.length > 0)
    .map((part, index) => {
      if (part.startsWith("#") && part.length > 1) {
        return {
          type: "hashtag",
          value: part,
          tag: part.slice(1).toLowerCase(),
          key: `tag-${index}-${part}`
        };
      }
      return {
        type: "text",
        value: part,
        key: `txt-${index}`
      };
    });
}
