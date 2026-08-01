function saveSession(token, username) {
  localStorage.setItem('token', token);
  localStorage.setItem('username', username);
  updateAuthView();
}

function getToken() {
  return localStorage.getItem('token');
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  updateAuthView();
}

function updateAuthView() {
  const token = getToken();
  const username = localStorage.getItem('username');

  if (token) {
    document.getElementById('logged-out-view').style.display = 'none';
    document.getElementById('logged-in-view').style.display = 'block';
    document.getElementById('current-username').textContent = username;
    document.getElementById('create-post-section').style.display = 'block';
  } else {
    document.getElementById('logged-out-view').style.display = 'block';
    document.getElementById('logged-in-view').style.display = 'none';
    document.getElementById('create-post-section').style.display = 'none';
  }
}

async function login() {
  const username = document.getElementById('login-username').value;
  const password = document.getElementById('login-password').value;

  const response = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await response.json();

  if (!response.ok) {
    alert(data.error);
    return;
  }

  saveSession(data.token, data.username);
}

async function register() {
  const username = document.getElementById('register-username').value;
  const password = document.getElementById('register-password').value;

  const response = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await response.json();

  if (!response.ok) {
    alert(data.error);
    return;
  }

  alert('Registered! Now log in.');
}

async function createPost() {
  const title = document.getElementById('new-post-title').value;
  const body = document.getElementById('new-post-body').value;

  if (!title || !body) {
    alert('Please fill in both the title and body.');
    return;
  }

  const response = await fetch('/api/posts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ title, body }),
  });
  const data = await response.json();

  if (!response.ok) {
    alert(data.error);
    return;
  }

  document.getElementById('new-post-title').value = '';
  document.getElementById('new-post-body').value = '';
  loadPosts();
}

async function deletePost(id) {
  if (!confirm('Are you sure you want to delete this post?')) return;

  const response = await fetch('/api/posts/' + id, {
    method: 'DELETE',
    headers: { 'Authorization': 'Bearer ' + getToken() },
  });
  const data = await response.json();

  if (!response.ok) {
    alert(data.error);
    return;
  }

  loadPosts();
}

async function addComment(postId) {
  const input = document.getElementById('comment-input-' + postId);
  const body = input.value;
  if (!body) return;

  const response = await fetch('/api/posts/' + postId + '/comments', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + getToken(),
    },
    body: JSON.stringify({ body }),
  });
  const data = await response.json();

  if (!response.ok) {
    alert(data.error);
    return;
  }

  loadPosts();
}

async function loadPosts() {
  const response = await fetch('/api/posts');
  const posts = await response.json();

  const postsDiv = document.getElementById('posts');
  postsDiv.innerHTML = '';

  const currentUsername = localStorage.getItem('username');

  for (const post of posts) {
    const postElement = document.createElement('div');
    postElement.className = 'post';

    const commentsRes = await fetch('/api/posts/' + post.id + '/comments');
    const comments = await commentsRes.json();

    let commentsHtml = '';
    for (const c of comments) {
      commentsHtml += '<p class="comment"><strong>' + c.author + ':</strong> ' + c.body + '</p>';
    }

    const isOwner = post.author === currentUsername;

    let html = '';
    html += '<h2>' + post.title + '</h2>';
    html += '<p class="author">by ' + post.author + '</p>';
    html += '<p>' + post.body + '</p>';

    if (isOwner) {
      html += '<button onclick="deletePost(' + post.id + ')">Delete</button>';
    }

    html += '<div class="comments">';
    html += '<h4>Comments</h4>';
    html += commentsHtml || '<p>No comments yet.</p>';

    if (getToken()) {
      html += '<input type="text" id="comment-input-' + post.id + '" placeholder="Add a comment">';
      html += '<button onclick="addComment(' + post.id + ')">Comment</button>';
    }

    html += '</div>';

    postElement.innerHTML = html;
    postsDiv.appendChild(postElement);
  }
}

updateAuthView();
loadPosts();function saveSession(token, username) {
  localStorage.setItem('token', token);
  localStorage.setItem('username', username);
  updateAuthView();
}

function getToken() {
  return localStorage.getItem('token');
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  updateAuthView();
}

function updateAuthView() {
  const token = getToken();
  const username = localStorage.getItem('username');

  if (token) {
    document.getElementById('logged-out-view').style.display = 'none';
    document.getElementById('logged-in-view').style.display = 'block';
    document.getElementById('current-username').textContent = username;
    document.getElementById('create-post-section').style.display = 'block';
  } else {
    document.getElementById('logged-out-view').style.display = 'block';
    document.getElementById('logged-in-view').style.display = 'none';
    document.getElementById('create-post-section').style.display = 'none';
  }
}

async function login() {
  const username = document.getElementById('login-username').value;
  const password = document.getElementById('login-password').value;

  const response = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await response.json();

  if (!response.ok) {
    alert(data.error);
    return;
  }

  saveSession(data.token, data.username);
}

async function register() {
  const username = document.getElementById('register-username').value;
  const password = document.getElementById('register-password').value;

  const response = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await response.json();

  if (!response.ok) {
    alert(data.error);
    return;
  }

  alert('Registered! Now log in.');
}

async function createPost() {
  const title = document.getElementById('new-post-title').value;
  const body = document.getElementById('new-post-body').value;

  if (!title || !body) {
    alert('Please fill in both the title and body.');
    return;
  }

  const response = await fetch('/api/posts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ title, body }),
  });
  const data = await response.json();

  if (!response.ok) {
    alert(data.error);
    return;
  }

  document.getElementById('new-post-title').value = '';
  document.getElementById('new-post-body').value = '';
  loadPosts();
}

async function deletePost(id) {
  if (!confirm('Are you sure you want to delete this post?')) return;

  const response = await fetch('/api/posts/' + id, {
    method: 'DELETE',
    headers: { 'Authorization': 'Bearer ' + getToken() },
  });
  const data = await response.json();

  if (!response.ok) {
    alert(data.error);
    return;
  }

  loadPosts();
}

async function addComment(postId) {
  const input = document.getElementById('comment-input-' + postId);
  const body = input.value;
  if (!body) return;

  const response = await fetch('/api/posts/' + postId + '/comments', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + getToken(),
    },
    body: JSON.stringify({ body }),
  });
  const data = await response.json();

  if (!response.ok) {
    alert(data.error);
    return;
  }

  loadPosts();
}

async function loadPosts() {
  const response = await fetch('/api/posts');
  const posts = await response.json();

  const postsDiv = document.getElementById('posts');
  postsDiv.innerHTML = '';

  const currentUsername = localStorage.getItem('username');

  for (const post of posts) {
    const postElement = document.createElement('div');
    postElement.className = 'post';

    const commentsRes = await fetch('/api/posts/' + post.id + '/comments');
    const comments = await commentsRes.json();

    let commentsHtml = '';
    for (const c of comments) {
      commentsHtml += '<p class="comment"><strong>' + c.author + ':</strong> ' + c.body + '</p>';
    }

    const isOwner = post.author === currentUsername;

    let html = '';
    html += '<h2>' + post.title + '</h2>';
    html += '<p class="author">by ' + post.author + '</p>';
    html += '<p>' + post.body + '</p>';

    if (isOwner) {
      html += '<button onclick="deletePost(' + post.id + ')">Delete</button>';
    }

    html += '<div class="comments">';
    html += '<h4>Comments</h4>';
    html += commentsHtml || '<p>No comments yet.</p>';

    if (getToken()) {
      html += '<input type="text" id="comment-input-' + post.id + '" placeholder="Add a comment">';
      html += '<button onclick="addComment(' + post.id + ')">Comment</button>';
    }

    html += '</div>';

    postElement.innerHTML = html;
    postsDiv.appendChild(postElement);
  }
}

updateAuthView();
loadPosts();