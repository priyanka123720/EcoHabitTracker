import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Community.css";

function Community() {
  const sharedPostsStorageKey = "community_posts_shared";
  const navigate = useNavigate();
  const [filter, setFilter] = useState("recent");
  const [newPost, setNewPost] = useState("");

  const currentUser = useMemo(() => {
    try {
      const storedUser = localStorage.getItem("user");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
      console.error("Unable to parse current user from localStorage", error);
      return null;
    }
  }, []);

  const legacyDefaultPostKeys = useMemo(
    () =>
      new Set([
        "Priyanka::Used bicycle instead of car",
        "Rahul::Planted two trees today",
        "Ananya::Avoided single-use plastic this week"
      ]),
    []
  );

  const removeLegacyDefaultPosts = useCallback(
    (postList = []) =>
      postList.filter(
        (post) =>
          !legacyDefaultPostKeys.has(`${post.user || ""}::${post.content || ""}`)
      ),
    [legacyDefaultPostKeys]
  );

  const mergeAndDeduplicatePosts = useCallback(
    (postList = []) => {
      const cleaned = removeLegacyDefaultPosts(postList);
      const seen = new Set();
      const unique = [];

      cleaned.forEach((post) => {
        const key = `${post.id || ""}::${post.user || ""}::${post.content || ""}::${post.time || ""}`;
        if (!seen.has(key)) {
          seen.add(key);
          unique.push(post);
        }
      });

      return unique.sort((a, b) => (b.time || 0) - (a.time || 0));
    },
    [removeLegacyDefaultPosts]
  );

  const [posts, setPosts] = useState(() => {
    try {
      const storedSharedPosts = localStorage.getItem(sharedPostsStorageKey);
      const sharedPosts = storedSharedPosts ? JSON.parse(storedSharedPosts) : [];

      const legacyKeys = Object.keys(localStorage).filter(
        (key) =>
          key.startsWith("community_posts_") && key !== sharedPostsStorageKey
      );

      const legacyPosts = legacyKeys.flatMap((key) => {
        try {
          const value = localStorage.getItem(key);
          const parsed = value ? JSON.parse(value) : [];
          return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
          return [];
        }
      });

      return mergeAndDeduplicatePosts([...sharedPosts, ...legacyPosts]);
    } catch (error) {
      console.error("Unable to load community posts from localStorage", error);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(sharedPostsStorageKey, JSON.stringify(mergeAndDeduplicatePosts(posts)));
    } catch (error) {
      console.error("Unable to persist community posts", error);
    }
  }, [posts, mergeAndDeduplicatePosts]);

  /* ===== POST CREATION ===== */

  const addPost = () => {
    if (!newPost.trim()) return;

    const post = {
      id: Date.now(),
      userId: currentUser?._id || null,
      userEmail: currentUser?.email || null,
      user: currentUser?.name || "You",
      content: newPost,
      likes: 0,
      liked: false,
      comments: [],
      time: Date.now()
    };

    setPosts([post, ...posts]);
    setNewPost("");
  };

  /* ===== LIKE TOGGLE ===== */

  const toggleLike = (id) => {
    setPosts(
      posts.map(post =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: post.liked ? post.likes - 1 : post.likes + 1
            }
          : post
      )
    );
  };

  /* ===== ADD COMMENT ===== */

  const addComment = (id, text) => {
    if (!text.trim()) return;

    setPosts(
      posts.map(post =>
        post.id === id
          ? { ...post, comments: [...post.comments, text] }
          : post
      )
    );
  };

  /* ===== DELETE POST ===== */

  const canDeletePost = (post) => {
    if (!currentUser) return false;
    if (post.userId && currentUser._id) return post.userId === currentUser._id;
    if (post.userEmail && currentUser.email) return post.userEmail === currentUser.email;
    return post.user === currentUser.name;
  };

  const deletePost = (id) => {
    setPosts(posts.filter((post) => !(post.id === id && canDeletePost(post))));
  };

  /* ===== FILTER POSTS ===== */

  const filteredPosts = [...posts].sort((a, b) => {
    if (filter === "liked") return b.likes - a.likes;
    return b.time - a.time;
  });

  return (
    <div className="community-container">

      <div className="community-header">
        <button onClick={() => navigate("/dashboard")} className="back-btn">
          Back
        </button>
        <h1>Community Feed</h1>
      </div>

      {/* ===== FILTER TABS ===== */}
   <div className="filter-tabs">
  <button
    className={`tab-btn ${filter === "recent" ? "active-tab" : ""}`}
    onClick={() => setFilter("recent")}
  >
    Most Recent
  </button>

  <button
    className={`tab-btn ${filter === "liked" ? "active-tab" : ""}`}
    onClick={() => setFilter("liked")}
  >
    Most Liked
  </button>
</div>

      {/* ===== CREATE POST ===== */}
      <div className="create-post">
        <input
          type="text"
          placeholder="Share your eco action..."
          value={newPost}
          onChange={(e) => setNewPost(e.target.value)}
        />
        <button onClick={addPost}>Post</button>
      </div>

      {/* ===== POSTS ===== */}
      <div className="feed-section">
        {filteredPosts.map(post => (
          <div key={post.id} className="post-card">

            <div className="post-top">
              <div className="avatar">
                {post.user.charAt(0)}
              </div>
              <div>
                <strong>{post.user}</strong>
                <div className="post-meta">
                  {post.likes} Likes • {post.comments.length} Comments
                </div>
              </div>
            </div>

            <div className="post-content">
              {post.content}
            </div>
<div className="post-actions">

  <button
    className={`action-btn ${post.liked ? "active-like" : ""}`}
    onClick={() => toggleLike(post.id)}
  >
    Like ({post.likes})
  </button>

  <button className="action-btn">
    Comment ({post.comments.length})
  </button>

  {canDeletePost(post) && (
    <button
      className="action-btn"
      onClick={() => deletePost(post.id)}
    >
      Delete
    </button>
  )}

</div>
            

            {/* Comment Section */}
            <div className="comment-section">
              <input
                type="text"
                placeholder="Write a comment..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    addComment(post.id, e.target.value);
                    e.target.value = "";
                  }
                }}
              />

              {post.comments.map((c, index) => (
                <div key={index} className="comment">
                  {c}
                </div>
              ))}
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}

export default Community;
