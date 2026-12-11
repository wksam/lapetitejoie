document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. IMAGE, YOUTUBE & MAP LIGHTBOX CAROUSEL
    // ==========================================
    const lightbox = document.getElementById('dishLightbox');
    const mediaContainer = document.getElementById('lightboxMediaContainer');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxDesc = document.getElementById('lightboxDesc');
    const closeBtn = document.getElementById('lightboxClose');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');
    const dotsContainer = document.getElementById('lightboxDots');

    let currentItems = [];
    let currentIndex = 0;

    function getYouTubeId(url) {
        const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        return match ? match[1] : null;
    }

    function renderSlide(index) {
        if (!mediaContainer || currentItems.length === 0) return;
        currentIndex = (index + currentItems.length) % currentItems.length;
        const src = currentItems[currentIndex];
        const youtubeId = getYouTubeId(src);
        const isVideoFile = /\.(mp4|webm|ogg)(\?.*)?$/i.test(src);

        mediaContainer.innerHTML = '';

        if (youtubeId) {
            const iframe = document.createElement('iframe');
            iframe.src = "https://youtube.com/embed/" + youtubeId + "?autoplay=1&mute=1&rel=0";
            iframe.className = 'lightbox-iframe';
            iframe.title = lightboxTitle?.textContent || 'YouTube video';
            iframe.referrerPolicy = 'strict-origin-when-cross-origin';
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
            iframe.allowFullscreen = true;
            mediaContainer.appendChild(iframe);
        } else if (isVideoFile) {
            const video = document.createElement('video');
            video.src = src;
            video.className = 'lightbox-video';
            video.controls = true;
            video.autoplay = true;
            video.muted = true;
            video.loop = true;
            video.playsInline = true;
            mediaContainer.appendChild(video);
        } else {
            const img = document.createElement('img');
            img.src = src;
            img.alt = lightboxTitle?.textContent || '';
            img.className = 'lightbox-img';
            mediaContainer.appendChild(img);
        }

        if (dotsContainer) {
            dotsContainer.querySelectorAll('.lightbox-dot').forEach((dot, idx) => {
                dot.classList.toggle('active', idx === currentIndex);
            });
        }
    }

    if (lightbox && mediaContainer) {
        document.querySelectorAll('.dish-photo-wrap').forEach(wrap => {
            wrap.addEventListener('click', () => {
                const dish = wrap.closest('.dish');
                const img = wrap.querySelector('.dish-photo');
                const galleryAttr = wrap.getAttribute('data-gallery');

                if (galleryAttr) {
                    currentItems = galleryAttr.split(',').map(item => item.trim()).filter(Boolean);
                } else if (img) {
                    currentItems = [img.src.replace('w=400', 'w=1000')];
                } else {
                    return;
                }

                currentIndex = 0;
                if (lightboxTitle) lightboxTitle.textContent = dish?.querySelector('.dish-name')?.textContent || '';
                if (lightboxDesc) lightboxDesc.textContent = dish?.querySelector('.dish-desc')?.textContent || '';

                const hasMultiple = currentItems.length > 1;
                if (prevBtn) prevBtn.classList.toggle('hidden', !hasMultiple);
                if (nextBtn) nextBtn.classList.toggle('hidden', !hasMultiple);
                if (dotsContainer) {
                    dotsContainer.innerHTML = '';
                    if (hasMultiple) {
                        currentItems.forEach((_, idx) => {
                            const dot = document.createElement('button');
                            dot.className = 'lightbox-dot';
                            dot.ariaLabel = `Slide ${idx + 1}`;
                            dot.addEventListener('click', () => renderSlide(idx));
                            dotsContainer.appendChild(dot);
                        });
                    }
                }

                renderSlide(0);
                lightbox.classList.add('active');
                lightbox.setAttribute('aria-hidden', 'false');
            });
        });

        function closeLightbox() {
            lightbox.classList.remove('active');
            lightbox.setAttribute('aria-hidden', 'true');
            mediaContainer.innerHTML = '';
        }

        if (prevBtn) prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
        if (nextBtn) nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));
        if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft' && currentItems.length > 1) renderSlide(currentIndex - 1);
            if (e.key === 'ArrowRight' && currentItems.length > 1) renderSlide(currentIndex + 1);
        });
    }

    // ==========================================
    // 2. 3-STEP CANDIED NUTS CALCULATOR
    // Formula: ((basePrice + styleAddon) * sizeMultiplier) - sizeDiscount
    // ==========================================
    const basePrices = {
        'Pecans': 8,
        'Almonds': 7,
        'Cashews': 7,
        'Peanuts': 6,
        'Mixed Nuts': 7
    };

    const styleAddons = {
        'Candied': 0,
        'Bavarian': 1
    };

    const sizeConfig = {
        Small: { multiplier: 1, discount: 0, weight: '4 oz' },
        Medium: { multiplier: 2, discount: 2, weight: '8 oz' },
        Large: { multiplier: 4, discount: 6, weight: '16 oz' }
    };

    let selectedNut = 'Pecans';
    let selectedStyle = 'Candied';
    let selectedSize = 'Small';

    const priceSmall = document.getElementById('priceSmall');
    const priceMedium = document.getElementById('priceMedium');
    const priceLarge = document.getElementById('priceLarge');
    const selectionSummary = document.getElementById('selectionSummary');
    const selectionTotal = document.getElementById('selectionTotal');
    const copyOrderBtn = document.getElementById('copyOrderBtn');

    function calculatePrice(nut, style, size) {
        const base = basePrices[nut];
        const addon = styleAddons[style];
        const { multiplier, discount } = sizeConfig[size];
        return ((base + addon) * multiplier) - discount;
    }

    function updateCalculator() {
        if (!selectionSummary || !selectionTotal) return;

        if (priceSmall) priceSmall.textContent = `$${calculatePrice(selectedNut, selectedStyle, 'Small')}`;
        if (priceMedium) priceMedium.textContent = `$${calculatePrice(selectedNut, selectedStyle, 'Medium')}`;
        if (priceLarge) priceLarge.textContent = `$${calculatePrice(selectedNut, selectedStyle, 'Large')}`;

        const total = calculatePrice(selectedNut, selectedStyle, selectedSize);
        const weight = sizeConfig[selectedSize].weight;

        selectionSummary.textContent = `${selectedSize} (${weight}) • ${selectedStyle} ${selectedNut}`;
        selectionTotal.textContent = `$${total.toFixed(2)}`;
    }

    document.querySelectorAll('#nutsBuilder .option-group').forEach(group => {
        const step = group.getAttribute('data-step');
        group.querySelectorAll('.option-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                group.querySelectorAll('.option-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const val = btn.getAttribute('data-value');
                if (step === 'nut') selectedNut = val;
                if (step === 'style') selectedStyle = val;
                if (step === 'size') selectedSize = val;

                updateCalculator();
            });
        });
    });

    if (copyOrderBtn) {
        copyOrderBtn.addEventListener('click', () => {
            const orderText = `Order: ${selectionSummary.textContent} (${selectionTotal.textContent})`;
            navigator.clipboard.writeText(orderText).then(() => {
                const originalText = copyOrderBtn.textContent;
                copyOrderBtn.textContent = 'Copied!';
                setTimeout(() => {
                    copyOrderBtn.textContent = originalText;
                }, 2000);
            });
        });
    }

    updateCalculator();
});