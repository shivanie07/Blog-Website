document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('search');
    const posts = document.querySelectorAll('.post');
    
    searchInput.addEventListener('input', () =>{
        const query = searchInput.value.trim().toLowerCase();

        posts.forEach(post => {
            const title = post.querySelector('.post-title')?.textContent?.toLowerCase() ?? '';
            const content = post.querySelector('.post-content')?.textContent?.toLowerCase() ?? '';

            if(!query || title.includes(query) || content.includes(query)){
                post.style.display = 'block';
            }else{
                post.style.display = 'none';
            }
        });
    });


    const faders = document.querySelectorAll('.fade-in');

    //Create an IntersectionObserver
    const appearOptions = {
        threshold: 0.1 //element is 10% visible
    };

    const appearOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if(!entry.isIntersecting) return;
            entry.target.classList.add('show'); //Add class to trigger animation
            observer.unobserve(entry.target);
        });
    }, appearOptions);

    //Observe each fade-in element
    faders.forEach(fader => {
        appearOnScroll.observe(fader);
    });

    //Like button
    const likeButton = document.querySelectorAll('.like-btn');
    likeButton.forEach((button, idx) => {
        const countSpan = button.querySelector('.like-count');
        const postId = idx;

        let count = parseInt(localStorage.getItem(`likes_${postId}`)) || 0;
        countSpan.textContent = count;

        button.addEventListener('click', () => {
            count++;
            countSpan.textContent = count;
            localStorage.setItem(`likes_${postId}`, count);
        });
    });


    const forms = document.querySelectorAll('.comment-form');

    forms.forEach(form => {
        const postID = form.getAttribute('id');

        displayComments(postID, form);

        form.addEventListener('submit', function (event) {
            event.preventDefault();

            // Get the name and message from the form
            const name = form.querySelector('input').value.trim();
            const message = form.querySelector('textarea').value.trim();

            //Save comments to local storage
            let comments = JSON.parse(localStorage.getItem('comments')) || {};
            if (!comments[postID]) comments[postID] = [];
            comments[postID].push({
                id: Date.now(),
                name,
                message
            });
            localStorage.setItem('comments', JSON.stringify(comments));

            //Refresh the displayed comments
            displayComments(postID, form);

            //Clear the form fields after submission
            form.querySelector('input').value = "";
            form.querySelector('textarea').value = "";
        });
    });

    // Function to display comments
    function displayComments(postID, form) {
        const savedComments = JSON.parse(localStorage.getItem('comments')) || {};
        const commentList = form.parentElement.querySelector('.comment-list');
        commentList.innerHTML = '';

        (savedComments[postID] || []).forEach(comment => {
            const commentDiv = document.createElement('div');
            commentDiv.innerHTML = `
            <strong>${comment.name}</strong>: ${comment.message}
            <button class="delete-btn" data-post-id="${postID}" data-comment-id="${comment.id}">Delete</button>
        `;
            commentList.appendChild(commentDiv);
        });

        //Attach delete event handlers
        commentList.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                deleteComment(btn.dataset.postId, Number(btn.dataset.commentId), form);
            });
        });
    }

    // Function to delete a comment
    function deleteComment(postID, commentID, form) {
        let comments = JSON.parse(localStorage.getItem('comments')) || {};
        if (comments[postID]) {
            comments[postID] = comments[postID].filter(comment => comment.id !== commentID);
            localStorage.setItem('comments', JSON.stringify(comments));
            displayComments(postID, form); // Refresh the displayed comments
        }
    }
});

