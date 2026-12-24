const enrichPosts = async (
  posts,
  currentUserId,
  { likeRepository, savedPostRepository, commentRepository } = {}
) => {
  if (!posts || posts.length === 0) {
    return [];
  }

  const postIds = posts.map((post) => post._id);

  const [likeStats, savedSet, commentCounts] = await Promise.all([
    likeRepository
      ? likeRepository.getStatsByPostIds(postIds, currentUserId)
      : Promise.resolve(new Map()),
    savedPostRepository && currentUserId
      ? savedPostRepository.getSavedPostIds(postIds, currentUserId)
      : Promise.resolve(new Set()),
    commentRepository
      ? commentRepository.getCountsByPostIds(postIds)
      : Promise.resolve(new Map())
  ]);

  return posts.map((post) => {
    const idStr = post._id.toString();
    const stats = likeStats.get(idStr) || {
      likeCount: 0,
      isLiked: false,
      likedByPreview: null
    };

    return {
      ...post,
      likeCount: stats.likeCount,
      commentCount: commentCounts.get(idStr) || 0,
      isLiked: stats.isLiked,
      isSaved: savedSet.has(idStr),
      likedByPreview: stats.likedByPreview
    };
  });
};

export default enrichPosts;
