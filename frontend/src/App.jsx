import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editId, setEditId] = useState(null);
  const [commentTexts, setCommentTexts] = useState({});

  const API_URL = 'http://localhost:5000/api/posts';

  // Fetch all posts on load
  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setPosts(data);
    } catch (err) {
      console.error('Error fetching posts:', err);
    }
  };

  // Create or Update Post
  const handleSavePost = async (e) => {
    e.preventDefault();
    if (!title || !content) return;

    const method = editId ? 'PUT' : 'POST';
    const url = editId ? `${API_URL}/${editId}` : API_URL;

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content }),
      });
      await res.json();
      setTitle('');
      setContent('');
      setEditId(null);
      fetchPosts();
    } catch (err) {
      console.error('Error saving post:', err);
    }
  };

  // Prepare Post for Editing
  const handleEditClick = (post) => {
    setEditId(post._id);
    setTitle(post.title);
    setContent(post.content);
  };

  // Delete Post
  const handleDeletePost = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      fetchPosts();
    } catch (err) {
      console.error('Error deleting post:', err);
    }
  };

  // Add Comment
  const handleAddComment = async (postId, e) => {
    e.preventDefault();
    const text = commentTexts[postId];
    if (!text) return;

    try {
      await fetch(`${API_URL}/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      setCommentTexts({ ...commentTexts, [postId]: '' });
      fetchPosts();
    } catch (err) {
      console.error('Error adding comment:', err);
    }
  };

  // Delete Comment
  const handleDeleteComment = async (postId, commentId) => {
    try {
      await fetch(`${API_URL}/${postId}/comments/${commentId}`, { method: 'DELETE' });
      fetchPosts();
    } catch (err) {
      console.error('Error deleting comment:', err);
    }
  };

  return (
    <div className="container">
      <h1>MERN Stack Blog CRUD</h1>

      {/* Post Form */}
      <form onSubmit={handleSavePost} className="post-form">
        <h2>{editId ? 'Edit Post' : 'Add New Post'}</h2>
        <input
          type="text"
          placeholder="Post Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          placeholder="Post Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
        <button type="submit">{editId ? 'Update Post' : 'Add Post'}</button>
        {editId && <button type="button" onClick={() => { setEditId(null); setTitle(''); setContent(''); }}>Cancel</button>}
      </form>

      {/* Posts Feed */}
      <div className="posts-feed">
        {posts.map((post) => (
          <div key={post._id} className="post-card">
            <h3>{post.title}</h3>
            <p>{post.content}</p>
            <div className="post-actions">
              <button onClick={() => handleEditClick(post)}>Edit</button>
              <button onClick={() => handleDeletePost(post._id)} className="delete-btn">Delete Post</button>
            </div>

            {/* Comments Section */}
            <div className="comments-section">
              <h4>Comments</h4>
              {post.comments && post.comments.map((comment) => (
                <div key={comment._id} className="comment-item">
                  <span>{comment.text}</span>
                  <button onClick={() => handleDeleteComment(post._id, comment._id)}>×</button>
                </div>
              ))}

              <form onSubmit={(e) => handleAddComment(post._id, e)} className="comment-form">
                <input
                  type="text"
                  placeholder="Write a comment..."
                  value={commentTexts[post._id] || ''}
                  onChange={(e) => setCommentTexts({ ...commentTexts, [post._id]: e.target.value })}
                />
                <button type="submit">Add Comment</button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;