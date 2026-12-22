const HASHTAG_REGEX = /#([a-zA-Z0-9_]+)/g;

const extractTags = (caption = "") => {
  if (!caption || typeof caption !== "string") {
    return [];
  }

  const matches = caption.matchAll(HASHTAG_REGEX);
  const uniqueTags = new Set();

  for (const match of matches) {
    const tag = match[1].toLowerCase();
    if (tag) {
      uniqueTags.add(tag);
    }
  }

  return Array.from(uniqueTags);
};

export default extractTags;
