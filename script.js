const lightbox = document.getElementById('dishLightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxDesc = document.getElementById('lightboxDesc');
const closeBtn = document.getElementById('lightboxClose');

document.querySelectorAll('.dish-photo-wrap').forEach(wrap => {
  wrap.addEventListener('click', () => {
    const dish = wrap.closest('.dish');
    const img = wrap.querySelector('.dish-photo');
    
    // Upgrade Unsplash width parameter for sharper zoomed view
    lightboxImg.src = img.src.replace('w=400', 'w=1000');
    lightboxImg.alt = img.alt;
    lightboxTitle.textContent = dish.querySelector('.dish-name').textContent;
    lightboxDesc.textContent = dish.querySelector('.dish-desc').textContent;
    
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
  });
});

function closeLightbox() {
  lightbox.classList.remove('active');
  lightbox.setAttribute('aria-hidden', 'true');
}

closeBtn.addEventListener('click', closeLightbox);

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox.classList.contains('active')) {
    closeLightbox();
  }
});