// Blog Dashboard JavaScript

// Global Variables
let blogs = [];
let editingBlogId = null;
let deletingBlogId = null;
let nextId = 1;
let currentUser = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function () {
    checkAuthentication();
    initializeApp();
});

// Check if user is authenticated
function checkAuthentication() {
    const userSession = sessionStorage.getItem('userSession');
    const isLoggedIn = localStorage.getItem('isLoggedIn');

    if (!userSession || isLoggedIn !== 'true') {
        // User not logged in, redirect to login
        window.location.href = 'login.html';
        return;
    }

    try {
        currentUser = JSON.parse(userSession);
        document.getElementById('username').textContent = currentUser.username || 'Admin';
    } catch (error) {
        console.error('Session data corrupted:', error);
        logout();
    }
}

// Initialize the application
function initializeApp() {
    loadSampleBlogs();
    renderBlogs();
    updateStats();
    setupEventListeners();
    showWelcomeMessage();
}

// Load sample blogs for demonstration
function loadSampleBlogs() {
    const sampleBlogs = [
        {
            id: 1,
            title: "Getting Started with Modern Web Development",
            content: `Web development has evolved tremendously in recent years. Today's developers have access to powerful frameworks, tools, and technologies that make creating dynamic, responsive websites easier than ever before.

Key technologies to master:
• HTML5 for semantic structure
• CSS3 with Flexbox and Grid
• JavaScript ES6+ features
• React/Vue.js for frontend
• Node.js for backend
• Databases like MongoDB or PostgreSQL

The key to success in web development is continuous learning and staying updated with the latest trends and best practices.`,
            category: "Technology",
            tags: ["web", "development", "coding", "javascript", "frontend"],
            status: "published",
            date: new Date(2025, 7, 15, 14, 30),
            views: 142,
            likes: 28,
            author: "Admin"
        },
        {
            id: 2,
            title: "My Travel Adventures Across India",
            content: `India is a land of incredible diversity - from the snow-capped Himalayas in the north to the tropical beaches of the south. Each state offers unique experiences, cultures, and cuisines.

Highlights of my journey:
• Rajasthan: Magnificent palaces and desert landscapes
• Kerala: Backwaters and spice plantations  
• Himachal Pradesh: Adventure sports and mountain views
• Goa: Beautiful beaches and Portuguese architecture
• Tamil Nadu: Ancient temples and rich heritage

Travel has taught me that India's true beauty lies not just in its monuments, but in the warmth and hospitality of its people. Every region has its own story to tell, and I feel fortunate to have experienced this incredible diversity.`,
            category: "Travel",
            tags: ["travel", "india", "culture", "adventure", "photography"],
            status: "published",
            date: new Date(2025, 7, 12, 10, 15),
            views: 89,
            likes: 15,
            author: "Admin"
        },
        {
            id: 3,
            title: "The Future of Artificial Intelligence in Education",
            content: `Artificial Intelligence is revolutionizing education by personalizing learning experiences and making education more accessible worldwide.

AI applications in education:
• Personalized learning paths
• Intelligent tutoring systems
• Automated essay grading
• Language learning assistants
• Predictive analytics for student success

While AI brings many benefits, we must also address challenges like data privacy, bias in algorithms, and the need for human oversight in educational processes.

The future of education will likely be a blend of AI-powered tools and human expertise, creating more effective and engaging learning environments.`,
            category: "Education",
            tags: ["ai", "education", "technology", "future", "learning"],
            status: "draft",
            date: new Date(2025, 7, 16, 16, 45),
            views: 0,
            likes: 0,
            author: "Admin"
        }
    ];

    blogs = sampleBlogs;
    nextId = 4;
    saveBlogsToLocalStorage();
}

// Setup event listeners
function setupEventListeners() {
    // Form submissions
    document.getElementById('blogForm').addEventListener('submit', handleBlogSubmit);
    document.getElementById('editBlogForm').addEventListener('submit', handleEditSubmit);

    // Filter and sort
    document.getElementById('filterCategory').addEventListener('change', renderBlogs);
    document.getElementById('sortBy').addEventListener('change', renderBlogs);

    // Search functionality
    document.getElementById('searchInput').addEventListener('input', handleSearch);

    // Word count for content textarea
    document.getElementById('blogContent').addEventListener('input', updateWordCount);

    // Auto-save functionality
    setupAutoSave();

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);

    // Modal close on outside click
    window.addEventListener('click', handleModalClose);
}

// Handle blog creation/submission
function handleBlogSubmit(e) {
    e.preventDefault();

    const title = document.getElementById('blogTitle').value.trim();
    const content = document.getElementById('blogContent').value.trim();
    const category = document.getElementById('blogCategory').value;
    const tags = document.getElementById('blogTags').value
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);
    const status = document.getElementById('blogStatus').value;

    // Validation
    if (!title || !content || !category) {
        showToast('Please fill in all required fields', 'error');
        return;
    }

    if (content.length < 50) {
        showToast('Blog content should be at least 50 characters long', 'error');
        return;
    }

    const newBlog = {
        id: nextId++,
        title,
        content,
        category,
        tags,
        status,
        date: new Date(),
        views: 0,
        likes: 0,
        author: currentUser.username
    };

    blogs.unshift(newBlog);
    saveBlogsToLocalStorage();
    renderBlogs();
    updateStats();

    // Reset form
    document.getElementById('blogForm').reset();
    updateWordCount();
    hideCreateForm();

    showToast(
        `Blog "${title}" ${status === 'published' ? 'published' : 'saved as draft'} successfully!`,
        'success'
    );
}

// Handle blog editing
function handleEditSubmit(e) {
    e.preventDefault();
    updateBlog();
}

// Show create form
function showCreateForm() {
    document.getElementById('createSection').style.display = 'block';
    document.getElementById('blogTitle').focus();
    document.querySelector('.create-section').scrollIntoView({ behavior: 'smooth' });
}

// Hide create form
function hideCreateForm() {
    document.getElementById('createSection').style.display = 'none';
    document.getElementById('blogForm').reset();
    updateWordCount();
}

// Save draft functionality
function saveDraft() {
    const title = document.getElementById('blogTitle').value.trim();
    const content = document.getElementById('blogContent').value.trim();

    if (!title && !content) {
        showToast('Nothing to save', 'info');
        return;
    }

    // Set status to draft and submit
    document.getElementById('blogStatus').value = 'draft';
    handleBlogSubmit(new Event('submit'));
}

// Render blogs in the grid
function renderBlogs() {
    const blogsGrid = document.getElementById('blogsGrid');
    const noBlogsMessage = document.getElementById('noBlogsMessage');
    const filterCategory = document.getElementById('filterCategory').value;
    const sortBy = document.getElementById('sortBy').value;

    // Filter blogs
    let filteredBlogs = blogs;
    if (filterCategory !== 'all') {
        filteredBlogs = blogs.filter(blog => blog.category === filterCategory);
    }

    // Sort blogs
    filteredBlogs.sort((a, b) => {
        switch (sortBy) {
            case 'newest':
                return new Date(b.date) - new Date(a.date);
            case 'oldest':
                return new Date(a.date) - new Date(b.date);
            case 'title':
                return a.title.localeCompare(b.title);
            case 'views':
                return b.views - a.views;
            case 'likes':
                return b.likes - a.likes;
            default:
                return 0;
        }
    });

    // Clear grid
    blogsGrid.innerHTML = '';

    if (filteredBlogs.length === 0) {
        noBlogsMessage.style.display = 'block';
        blogsGrid.style.display = 'none';
        return;
    }

    noBlogsMessage.style.display = 'none';
    blogsGrid.style.display = 'grid';

    // Render each blog
    filteredBlogs.forEach(blog => {
        const blogCard = createBlogCard(blog);
        blogsGrid.appendChild(blogCard);
    });
}

// Create individual blog card
function createBlogCard(blog) {
    const card = document.createElement('div');
    card.className = 'blog-card';
    card.setAttribute('data-blog-id', blog.id);

    const excerpt = blog.content.substring(0, 180) + (blog.content.length > 180 ? '...' : '');
    const statusIcon = blog.status === 'published' ? '🌐' : '📝';
    const categoryIcons = {
        'Technology': '💻',
        'Travel': '✈️',
        'Food': '🍕',
        'Lifestyle': '🌟',
        'Business': '💼',
        'Health': '🏥',
        'Education': '🎓',
        'Entertainment': '🎬'
    };

    card.innerHTML = `
        <div class="blog-meta">
            <div class="blog-category">${categoryIcons[blog.category] || '📝'} ${blog.category}</div>
            <div class="blog-date">${formatDate(blog.date)}</div>
        </div>
        <h3 class="blog-title">${statusIcon} ${blog.title}</h3>
        <p class="blog-excerpt">${excerpt}</p>
        <div class="blog-stats">
            <span>👁️ ${blog.views} views</span>
            <span>❤️ ${blog.likes} likes</span>
            <span>🏷️ ${blog.tags.length} tags</span>
            <span>👤 ${blog.author}</span>
        </div>
        <div class="blog-actions">
            <button class="btn btn-small btn-view" onclick="viewBlog(${blog.id})">👀 View</button>
            <button class="btn btn-small btn-edit" onclick="editBlog(${blog.id})">✏️ Edit</button>
            <button class="btn btn-small btn-delete" onclick="confirmDeleteBlog(${blog.id})">🗑️ Delete</button>
        </div>
    `;

    // Add animation
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';

    setTimeout(() => {
        card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
    }, 100);

    return card;
}

// View blog in modal
function viewBlog(id) {
    const blog = blogs.find(b => b.id === id);
    if (!blog) return;

    // Increment views
    blog.views++;
    saveBlogsToLocalStorage();
    updateStats();
    renderBlogs();

    document.getElementById('modalTitle').textContent = blog.title;
    document.getElementById('modalContent').innerHTML = `
        <div style="color: rgba(255, 255, 255, 0.8); margin-bottom: 2rem; padding: 1rem; background: rgba(255, 255, 255, 0.05); border-radius: 10px;">
            <div style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; margin-bottom: 1rem;">
                <span class="blog-category">${getCategoryIcon(blog.category)} ${blog.category}</span>
                <span>📅 ${formatDate(blog.date)}</span>
                <span>👁️ ${blog.views} views</span>
                <span>❤️ ${blog.likes} likes</span>
                <span>👤 ${blog.author}</span>
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                ${blog.tags.map(tag => `<span style="background: rgba(255, 255, 255, 0.1); padding: 0.2rem 0.6rem; border-radius: 12px; font-size: 0.8em;">#${tag}</span>`).join('')}
            </div>
        </div>
        <div style="color: white; line-height: 1.8; white-space: pre-wrap; font-size: 1.1em;">${blog.content}</div>
    `;

    const likeBtn = document.getElementById('modalLikeBtn');
    likeBtn.textContent = `❤️ Like this blog (${blog.likes})`;
    likeBtn.setAttribute('onclick', `likeBlog(${blog.id})`);

    document.getElementById('viewModal').style.display = 'block';
}

// Like blog
function likeBlog(id) {
    const blog = blogs.find(b => b.id === id);
    if (blog) {
        blog.likes++;
        saveBlogsToLocalStorage();
        updateStats();
        renderBlogs();
        viewBlog(id); // Refresh modal
        showToast('Blog liked! ❤️', 'success');
    }
}

// Edit blog
function editBlog(id) {
    const blog = blogs.find(b => b.id === id);
    if (!blog) return;

    editingBlogId = id;

    document.getElementById('editTitle').value = blog.title;
    document.getElementById('editCategory').value = blog.category;
    document.getElementById('editContent').value = blog.content;
    document.getElementById('editTags').value = blog.tags.join(', ');
    document.getElementById('editStatus').value = blog.status;

    document.getElementById('editModal').style.display = 'block';
}

// Update blog
function updateBlog() {
    const blog = blogs.find(b => b.id === editingBlogId);
    if (!blog) return;

    const title = document.getElementById('editTitle').value.trim();
    const content = document.getElementById('editContent').value.trim();
    const category = document.getElementById('editCategory').value;
    const tags = document.getElementById('editTags').value
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);
    const status = document.getElementById('editStatus').value;

    if (!title || !content || !category) {
        showToast('Please fill in all required fields', 'error');
        return;
    }

    blog.title = title;
    blog.category = category;
    blog.content = content;
    blog.tags = tags;
    blog.status = status;

    saveBlogsToLocalStorage();
    renderBlogs();
    updateStats();
    closeEditModal();

    showToast('Blog updated successfully!', 'success');
}

// Confirm delete blog
function confirmDeleteBlog(id) {
    const blog = blogs.find(b => b.id === id);
    if (!blog) return;

    deletingBlogId = id;
    document.getElementById('deleteBlogTitle').textContent = blog.title;
    document.getElementById('deleteModal').style.display = 'block';
}

// Confirm delete
function confirmDelete() {
    if (!deletingBlogId) return;

    const blogIndex = blogs.findIndex(b => b.id === deletingBlogId);
    if (blogIndex === -1) return;

    const deletedBlog = blogs[blogIndex];
    blogs.splice(blogIndex, 1);

    saveBlogsToLocalStorage();
    renderBlogs();
    updateStats();
    closeDeleteModal();

    showToast(`Blog "${deletedBlog.title}" deleted successfully!`, 'success');
}

// Update statistics
function updateStats() {
    const totalBlogs = blogs.length;
    const publishedBlogs = blogs.filter(b => b.status === 'published').length;
    const totalViews = blogs.reduce((sum, blog) => sum + blog.views, 0);
    const totalLikes = blogs.reduce((sum, blog) => sum + blog.likes, 0);

    document.getElementById('totalBlogs').textContent = totalBlogs;
    document.getElementById('publishedBlogs').textContent = publishedBlogs;
    document.getElementById('totalViews').textContent = totalViews;
    document.getElementById('totalLikes').textContent = totalLikes;
}

// Modal functions
function closeModal() {
    document.getElementById('viewModal').style.display = 'none';
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    editingBlogId = null;
}

function closeDeleteModal() {
    document.getElementById('deleteModal').style.display = 'none';
    deletingBlogId = null;
}

// Handle modal close on outside click
function handleModalClose(event) {
    const modals = ['viewModal', 'editModal', 'deleteModal'];

    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (event.target === modal) {
            modal.style.display = 'none';
            if (modalId === 'editModal') editingBlogId = null;
            if (modalId === 'deleteModal') deletingBlogId = null;
        }
    });
}

// Search functionality
function handleSearch(event) {
    const searchTerm = event.target.value.toLowerCase().trim();

    if (searchTerm === '') {
        renderBlogs();
        return;
    }

    const filteredBlogs = blogs.filter(blog =>
        blog.title.toLowerCase().includes(searchTerm) ||
        blog.content.toLowerCase().includes(searchTerm) ||
        blog.category.toLowerCase().includes(searchTerm) ||
        blog.tags.some(tag => tag.toLowerCase().includes(searchTerm)) ||
        blog.author.toLowerCase().includes(searchTerm)
    );

    renderFilteredBlogs(filteredBlogs);
}

// Render filtered blogs
function renderFilteredBlogs(filteredBlogs) {
    const blogsGrid = document.getElementById('blogsGrid');
    const noBlogsMessage = document.getElementById('noBlogsMessage');

    blogsGrid.innerHTML = '';

    if (filteredBlogs.length === 0) {
        noBlogsMessage.style.display = 'block';
        noBlogsMessage.innerHTML = `
            <div class="no-blogs-icon">🔍</div>
            <h3>No Results Found</h3>
            <p>Try adjusting your search terms</p>
        `;
        blogsGrid.style.display = 'none';
        return;
    }

    noBlogsMessage.style.display = 'none';
    blogsGrid.style.display = 'grid';

    filteredBlogs.forEach(blog => {
        const blogCard = createBlogCard(blog);
        blogsGrid.appendChild(blogCard);
    });
}

// Word count functionality
function updateWordCount() {
    const content = document.getElementById('blogContent').value;
    const wordCount = content.trim() === '' ? 0 : content.trim().split(/\s+/).length;
    document.getElementById('wordCount').textContent = `${wordCount} words`;
}

// Auto-save functionality
function setupAutoSave() {
    let autoSaveTimer;
    const inputs = ['blogTitle', 'blogContent', 'blogTags'];

    inputs.forEach(inputId => {
        const element = document.getElementById(inputId);
        if (element) {
            element.addEventListener('input', function () {
                clearTimeout(autoSaveTimer);
                autoSaveTimer = setTimeout(() => {
                    console.log('Auto-saving draft...');
                    // In a real app, this would save to server
                }, 3000);
            });
        }
    });
}

// Keyboard shortcuts
function handleKeyboardShortcuts(event) {
    // Ctrl + N to create new blog
    if (event.ctrlKey && event.key === 'n') {
        event.preventDefault();
        showCreateForm();
    }

    // Ctrl + S to save (when in create form)
    if (event.ctrlKey && event.key === 's') {
        const createSection = document.getElementById('createSection');
        if (createSection.style.display !== 'none') {
            event.preventDefault();
            document.getElementById('blogForm').dispatchEvent(new Event('submit'));
        }
    }

    // Escape to close modals
    if (event.key === 'Escape') {
        closeModal();
        closeEditModal();
        closeDeleteModal();
    }
}

// Show different sections
function showDrafts() {
    document.getElementById('filterCategory').value = 'all';
    document.getElementById('sortBy').value = 'newest';

    // Filter to show only drafts
    const draftBlogs = blogs.filter(blog => blog.status === 'draft');
    renderFilteredBlogs(draftBlogs);

    showToast(`Showing ${draftBlogs.length} draft(s)`, 'info');
}

function showAnalytics() {
    const totalWords = blogs.reduce((sum, blog) => {
        return sum + (blog.content.trim() === '' ? 0 : blog.content.trim().split(/\s+/).length);
    }, 0);

    const avgViews = blogs.length > 0 ? Math.round(blogs.reduce((sum, blog) => sum + blog.views, 0) / blogs.length) : 0;
    const avgLikes = blogs.length > 0 ? Math.round(blogs.reduce((sum, blog) => sum + blog.likes, 0) / blogs.length) : 0;

    const categories = [...new Set(blogs.map(blog => blog.category))];
    const categoryStats = categories.map(cat => ({
        category: cat,
        count: blogs.filter(blog => blog.category === cat).length
    }));

    const analyticsHTML = `
        <div style="color: white; padding: 2rem;">
            <h3 style="margin-bottom: 2rem;">📊 Blog Analytics</h3>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
                <div style="background: rgba(255, 255, 255, 0.1); padding: 1.5rem; border-radius: 10px; text-align: center;">
                    <div style="font-size: 2em; margin-bottom: 0.5rem;">📝</div>
                    <div style="font-size: 1.5em; font-weight: bold;">${totalWords}</div>
                    <div style="opacity: 0.8;">Total Words</div>
                </div>
                <div style="background: rgba(255, 255, 255, 0.1); padding: 1.5rem; border-radius: 10px; text-align: center;">
                    <div style="font-size: 2em; margin-bottom: 0.5rem;">👁️</div>
                    <div style="font-size: 1.5em; font-weight: bold;">${avgViews}</div>
                    <div style="opacity: 0.8;">Avg Views</div>
                </div>
                <div style="background: rgba(255, 255, 255, 0.1); padding: 1.5rem; border-radius: 10px; text-align: center;">
                    <div style="font-size: 2em; margin-bottom: 0.5rem;">❤️</div>
                    <div style="font-size: 1.5em; font-weight: bold;">${avgLikes}</div>
                    <div style="opacity: 0.8;">Avg Likes</div>
                </div>
            </div>
            
            <h4 style="margin: 2rem 0 1rem 0;">📋 Category Distribution</h4>
            <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                ${categoryStats.map(stat => `
                    <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(255, 255, 255, 0.1); padding: 0.8rem; border-radius: 8px;">
                        <span>${getCategoryIcon(stat.category)} ${stat.category}</span>
                        <span style="font-weight: bold;">${stat.count} blogs</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    alert('Analytics feature would show detailed charts and graphs in a real application.\n\nCurrent Stats:\n' +
        `Total Blogs: ${blogs.length}\n` +
        `Total Words: ${totalWords}\n` +
        `Average Views: ${avgViews}\n` +
        `Average Likes: ${avgLikes}`);
}

function showSettings() {
    alert('Settings panel would allow you to:\n\n• Change theme preferences\n• Configure notification settings\n• Manage export options\n• Set up backup preferences\n• Configure user profile\n\nThis would be a separate page in a real application.');
}

// Export functionality
function exportData() {
    const exportData = {
        blogs: blogs,
        exportDate: new Date().toISOString(),
        totalBlogs: blogs.length,
        publishedBlogs: blogs.filter(b => b.status === 'published').length,
        user: currentUser.username
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `blog-export-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);

    showToast('Blog data exported successfully!', 'success');
}

// Logout functionality
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear session data
        sessionStorage.removeItem('userSession');
        localStorage.removeItem('isLoggedIn');

        showToast('Logged out successfully!', 'success');

        // Redirect to login page after short delay
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }
}

// Local storage functions
function saveBlogsToLocalStorage() {
    try {
        localStorage.setItem('blogs', JSON.stringify(blogs));
    } catch (error) {
        console.error('Error saving blogs:', error);
        showToast('Error saving data', 'error');
    }
}

function loadBlogsFromLocalStorage() {
    try {
        const savedBlogs = localStorage.getItem('blogs');
        if (savedBlogs) {
            blogs = JSON.parse(savedBlogs);
            // Update nextId to prevent conflicts
            nextId = Math.max(...blogs.map(blog => blog.id), 0) + 1;
        }
    } catch (error) {
        console.error('Error loading blogs:', error);
    }
}

// Utility functions
function formatDate(date) {
    const dateObj = new Date(date);
    return dateObj.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getCategoryIcon(category) {
    const icons = {
        'Technology': '💻',
        'Travel': '✈️',
        'Food': '🍕',
        'Lifestyle': '🌟',
        'Business': '💼',
        'Health': '🏥',
        'Education': '🎓',
        'Entertainment': '🎬'
    };
    return icons[category] || '📝';
}

// Toast notification system
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    // Auto remove after 4 seconds
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 4000);
}

// Add slideOut animation
const slideOutCSS = `
@keyframes slideOut {
    to {
        transform: translateX(100%);
        opacity: 0;
    }
}
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = slideOutCSS;
document.head.appendChild(styleSheet);

// Welcome message
function showWelcomeMessage() {
    setTimeout(() => {
        showToast(`Welcome back, ${currentUser.username}! 🎉`, 'success');
    }, 1000);
}

// Text formatting functions (for rich editor)
function formatText(command) {
    // This is a placeholder for rich text editing
    // In a real app, you'd implement rich text editor functionality
    console.log(`Format command: ${command}`);
    showToast('Rich text formatting would be available in full version', 'info');
}

// Initialize with saved data if available
loadBlogsFromLocalStorage();