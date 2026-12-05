-- Create posts table for storing metadata about user uploads
CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  blob_url TEXT NOT NULL,
  content_type VARCHAR(50) NOT NULL,
  file_size INTEGER NOT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for efficient sorting
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
