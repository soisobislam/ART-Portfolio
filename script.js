const ring = document.getElementById('artRing');
const items = [...document.querySelectorAll('.art-item')];
const themeToggle = document.getElementById('themeToggle');
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxMeta = document.getElementById('lightboxMeta');
const closeLightbox = document.getElementById('closeLightbox');

let rotation = 0;
let currentIndex = 0;
let isDragging = false;
let dragStartX = 0;
let dragStartRotation = 0;

function updateArtworkInfo(index) {
    const item = items[index];
    if (!item) return;

    items.forEach((element, elementIndex) => {
        element.classList.toggle('active', elementIndex === index);
    });
}

function renderRing() {
    const total = items.length;
    const step = 360 / total;

    items.forEach((item, index) => {
        const angle = rotation + index * step;
        const rad = (angle * Math.PI) / 180;
        const radius = 195;
        const x = Math.sin(rad) * radius;
        const z = Math.cos(rad) * radius;
        const y = Math.cos(rad) * 18;
        const scale = 0.82 + (Math.cos(rad) + 1) * 0.18;

        item.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${-angle}deg) scale(${scale})`;
        item.style.opacity = `${Math.max(0.4, (Math.cos(rad) + 1.2) / 2)}`;
        item.style.zIndex = `${Math.round(100 + z)}`;
    });
}

function setActiveFromRotation() {
    const total = items.length;
    const normalized = ((rotation % 360) + 360) % 360;
    const rawIndex = Math.round(normalized / (360 / total)) % total;
    currentIndex = rawIndex;
    updateArtworkInfo(currentIndex);
}

function animate() {
    if (!isDragging) {
        rotation += 0.45;
        renderRing();
        setActiveFromRotation();
    }

    requestAnimationFrame(animate);
}

function initTheme() {
    const savedTheme = localStorage.getItem('soisob-theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = 'Light';
    } else {
        themeToggle.textContent = 'Dark';
    }
}

function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('soisob-theme', isDark ? 'dark' : 'light');
    themeToggle.textContent = isDark ? 'Light' : 'Dark';
}

function openLightbox(item) {
    const image = item.querySelector('img');
    if (!image) return;

    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightboxTitle.textContent = item.dataset.title || 'Artwork';
    lightboxMeta.textContent = item.dataset.meta || 'Digital artwork';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
}

function closeModal() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
}

ring.addEventListener('pointerdown', (event) => {
    const clickedItem = event.target.closest('.art-item');
    if (clickedItem) {
        return;
    }

    isDragging = true;
    dragStartX = event.clientX;
    dragStartRotation = rotation;
    ring.setPointerCapture(event.pointerId);
});

ring.addEventListener('pointermove', (event) => {
    if (!isDragging) return;

    const deltaX = event.clientX - dragStartX;
    rotation = dragStartRotation - deltaX * 0.75;
    renderRing();
    setActiveFromRotation();
});

ring.addEventListener('pointerup', () => {
    isDragging = false;
});

ring.addEventListener('pointerleave', () => {
    isDragging = false;
});

items.forEach((item, index) => {
    item.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();

        const step = 360 / items.length;
        rotation = -index * step;
        currentIndex = index;
        renderRing();
        updateArtworkInfo(currentIndex);
        openLightbox(item);
    });
});

closeLightbox.addEventListener('click', closeModal);
lightbox.addEventListener('click', (event) => {
    if (event.target.dataset.close === 'true' || event.target === lightbox) {
        closeModal();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && lightbox.classList.contains('open')) {
        closeModal();
    }
});

themeToggle.addEventListener('click', toggleTheme);

initTheme();
renderRing();
updateArtworkInfo(currentIndex);
requestAnimationFrame(animate);
