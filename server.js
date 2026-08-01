const express = require('express');
const Database = require('better-sqlite3');
const app = express();

app.use(express.json());
app.use(express.static('public'));

// Opens (or creates) a file called blog.db in your project folder
const db = new Database('blog.db');

// Create the posts table if it doesn't already exist
db.exec(`
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    body TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
  );
 `);

try {
  db.exec('ALTER TABLE posts ADD COLUMN author_id INTEGER REFERENCES users(id)');
} catch (err) {
  // Ignore the error if the column already exists (happens on every restart after the first)
} 
db.exec(`
  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER NOT NULL REFERENCES posts(id),
    author_id INTEGER NOT NULL REFERENCES users(id),
    body TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);
 const jwt = require('jsonwebtoken');
 const JWT_SECRET = 'replace-this-with-somthing-long-and-random';
 const bcrypt = require('bcrypt');

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>"

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = decoded; // attach user info to the request
    next();
  });
}
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user) {
    return res.status(401).json({ error: 'Incorrect username or password' });
  }

  const passwordMatches = await bcrypt.compare(password, user.password);
  if (!passwordMatches) {
    return res.status(401).json({ error: 'Incorrect username or password' });
  }

  const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: '7d',
  });

  res.json({ token, username: user.username });
});
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = db
      .prepare('INSERT INTO users (username, password) VALUES (?, ?)')
      .run(username, hashedPassword);

    res.status(201).json({ id: result.lastInsertRowid, username });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'That username is already taken' });
    }
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});
app.get('/', (req, res) => {
  res.send('Welcome to my blog homepage!');
});

app.get('/api/posts', (req, res) => {
  const posts = db
    .prepare(`
      SELECT posts.id, posts.title, posts.body, users.username AS author
      FROM posts
      JOIN users ON posts.author_id = users.id
    `)
    .all();
  res.json(posts);
});
app.get('/api/posts/:id/comments', (req, res) => {
  const comments = db
    .prepare(`
      SELECT comments.id, comments.body, comments.created_at, users.username AS author
      FROM comments
      JOIN users ON comments.author_id = users.id
      WHERE comments.post_id = ?
      ORDER BY comments.created_at ASC
    `)
    .all(req.params.id);
  res.json(comments);
});
app.post('/api/posts', authenticateToken, (req, res) => {
  const { title, body } = req.body;
  if (!title || !body) {
    return res.status(400).json({ error: 'Title and body are required' });
  }
  const result = db
    .prepare('INSERT INTO posts (title, body, author_id) VALUES (?, ?, ?)')
    .run(title, body, req.user.userId);
  const newPost = db.prepare('SELECT * FROM posts WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(newPost);
});
app.post('/api/posts/:id/comments', authenticateToken, (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  const { body } = req.body;
  if (!body) {
    return res.status(400).json({ error: 'Comment body is required' });
  }

  const result = db
    .prepare('INSERT INTO comments (post_id, author_id, body) VALUES (?, ?, ?)')
    .run(post.id, req.user.userId, body);

  const newComment = db.prepare('SELECT * FROM comments WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(newComment);
});
app.delete('/api/posts/:id', authenticateToken, (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);

  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  if (post.author_id !== req.user.userId) {
    return res.status(403).json({ error: 'You can only delete your own posts' });
  }

  db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);
  res.json({ message: 'Post deleted' });
});

app.put('/api/posts/:id', authenticateToken, (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);

  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  if (post.author_id !== req.user.userId) {
    return res.status(403).json({ error: 'You can only edit your own posts' });
  }

  const { title, body } = req.body;
  if (!title || !body) {
    return res.status(400).json({ error: 'Title and body are required' });
  }

  db.prepare('UPDATE posts SET title = ?, body = ? WHERE id = ?').run(title, body, req.params.id);
  const updatedPost = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  res.json(updatedPost);
});
app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});