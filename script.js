// Existing scroll and menu logic preserved...
const navbar = document.querySelectorAll("nav");
const navLinks = document.querySelectorAll("nav a");
const imgs = document.querySelectorAll("nav img");
window.addEventListener("scroll", () => {
  navbar.forEach((nav) => {
    navLinks.forEach((tab) => {
      imgs.forEach((img) => {
        if (window.scrollY > 10) {
          nav.style.backgroundColor = "white";
          nav.style.borderWidth = 0;
          nav.style.boxShadow = "0 8px 20px rgba(0, 0, 0, 0.3)";
          tab.style.color = " rgb(55, 55, 55)";
          img.src = "https://mahmoudzin.github.io/bakerysite/images/bakery-color.png";
        } else {
          nav.style.backgroundColor = "transparent";
          nav.style.borderWidth = "1px";
          nav.style.boxShadow = "none";
          tab.style.color = "rgb(255, 255, 255)";
          img.src = "https://mahmoudzin.github.io/bakerysite/images/bakery-light-1.png";
        }
      });
    });
  });
});

const menuBtn = document.querySelector(".menubtn");
const menu = document.querySelector(".menu");
const menuLinks = document.querySelectorAll(".menu a");
if(menuBtn) {
    menuBtn.addEventListener("click", () => {
        menu.classList.toggle("open");
    });
}
menuLinks.forEach((tab) => {
  tab.addEventListener("click", () => {
    menu.classList.toggle("open");
  });
});

// --- NEW VULNERABLE LOGIC ---

// 1. Reflected XSS & SQLi Search
const searchBtn = document.getElementById('searchBtn');
const searchInput = document.getElementById('searchInput');
const searchResult = document.getElementById('searchResult');

if(searchBtn) {
    searchBtn.addEventListener('click', async () => {
        const q = searchInput.value;
        // VULNERABLE: Reflected XSS sink
        searchResult.innerHTML = `Searching for: ${q}`; 

        try {
            const res = await fetch(`/api/search?q=${q}`);
            const data = await res.json();
            if(data.length > 0) {
                searchResult.innerHTML += `<br>Found: ${data.map(p => p.name).join(', ')}`;
            } else {
                searchResult.innerHTML += `<br>No products found.`;
            }
        } catch(err) {
            console.error(err);
        }
    });
}

// 2. Stored XSS - Reviews
const reviewsList = document.getElementById('reviewsList');
const submitReview = document.getElementById('submitReview');

async function loadReviews() {
    if(!reviewsList) return;
    const res = await fetch('/api/reviews');
    const data = await res.json();
    reviewsList.innerHTML = data.map(r => `
        <div style="border-bottom: 1px solid #eee; padding: 10px 0;">
            <strong>${r.name}</strong>: <span>${r.comment}</span> 
            <!-- VULNERABLE: Direct insertion into HTML -->
        </div>
    `).join('');
}

if(submitReview) {
    submitReview.addEventListener('click', async () => {
        const name = document.getElementById('revName').value;
        const comment = document.getElementById('revComment').value;
        await fetch('/api/reviews', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ name, comment })
        });
        document.getElementById('revName').value = '';
        document.getElementById('revComment').value = '';
        loadReviews();
    });
}

loadReviews();
