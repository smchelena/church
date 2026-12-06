document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("news-feed");
  if (!container) return;

  try {
    const response = await fetch("content/posts.json");
    const posts = await response.json();

    if (!posts || posts.length === 0) {
      container.innerHTML = "<p>No posts available at this time.</p>";
      return;
    }

    container.innerHTML = posts.map(post => `
      <article class="post-card">
        <img src="${post.image}" alt="${post.title}" loading="lazy">
        <div class="post-content">
          <span class="category">${post.category}</span>
          <span class="date">${post.date}</span>
          <h3>${post.title}</h3>
          <p>${post.excerpt}</p>
          <a href="posts/${post.slug}.html" class="read-more">Read Full Article →</a>
        </div>
      </article>
    `).join("");
  } catch (error) {
    console.error("Error loading posts:", error);
    container.innerHTML = "<p>Unable to load posts at this time.</p>";
  }
});
