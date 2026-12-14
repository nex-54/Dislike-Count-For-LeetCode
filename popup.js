const checkbox = document.getElementById('comment-counts');

chrome.storage.sync.get({ commentCounts: false }).then(({ commentCounts }) => {
    checkbox.checked = commentCounts;
}).catch((err) => {
    console.debug('[Dislike-Count-For-LeetCode] storage read failed:', err);
});

checkbox.addEventListener('change', () => {
    chrome.storage.sync.set({ commentCounts: checkbox.checked });
});
