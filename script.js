// ============================================
// PAPER CLIP ANIMATIONS
// ============================================
function initPaperClips() {
    const clips = document.querySelectorAll('.paper-clip');
    
    clips.forEach((clip, index) => {
        // Add random animation delays
        const delay = Math.random() * 2;
        clip.style.animationDelay = `${delay}s`;
        
        // Store original transform
        clip.dataset.originalTransform = clip.style.transform || '';
        
        // Add mouse interaction
        clip.addEventListener('mouseenter', () => {
            clip.dataset.interacting = 'true';
            clip.style.animation = 'clipSway 0.5s ease-in-out infinite';
            clip.style.transform = `${clip.dataset.originalTransform} scale(1.1)`;
        });
        
        clip.addEventListener('mouseleave', () => {
            clip.dataset.interacting = 'false';
            clip.style.animation = 'clipSway 3s ease-in-out infinite';
            clip.style.transform = clip.dataset.originalTransform;
        });
        
        // Add click interaction
        clip.addEventListener('click', (e) => {
            e.stopPropagation();
            clip.dataset.interacting = 'true';
            clip.style.transform = `${clip.dataset.originalTransform} rotate(15deg) translateY(-8px) scale(1.15)`;
            clip.style.transition = 'all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
            
            // Add ripple effect
            const ripple = document.createElement('div');
            ripple.style.cssText = `
                position: absolute;
                width: 100px;
                height: 100px;
                border-radius: 50%;
                background: rgba(0,0,0,0.1);
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%) scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
            `;
            clip.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
                clip.style.transform = clip.dataset.originalTransform;
                clip.dataset.interacting = 'false';
            }, 300);
        });
    });
}

// Enhanced clip animation on scroll (throttled)
let clipScrollTimeout;
window.addEventListener('scroll', () => {
    if (clipScrollTimeout) return;
    
    clipScrollTimeout = setTimeout(() => {
        const clips = document.querySelectorAll('.paper-clip');
        const scrollY = window.pageYOffset;
        
        clips.forEach((clip, index) => {
            // Skip if clip is being hovered or clicked
            if (clip.dataset.interacting === 'true') return;
            
            const rect = clip.getBoundingClientRect();
            const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
            
            if (isVisible) {
                const rotation = Math.sin(scrollY * 0.01 + index) * 1.5;
                const originalTransform = clip.dataset.originalTransform || '';
                clip.style.transform = `${originalTransform} rotate(${rotation}deg)`;
            }
        });
        
        clipScrollTimeout = null;
    }, 16);
}, { passive: true });

// ============================================
// PAPER SHEET INTERACTIONS
// ============================================
function initPaperSheets() {
    const sheets = document.querySelectorAll('.paper-sheet, .paper-sheet-small, .paper-sheet-large, .paper-sheet-form');
    
    sheets.forEach((sheet, index) => {
        // Add random rotation on load
        const randomRot = (Math.random() - 0.5) * 1;
        sheet.dataset.originalRot = randomRot;
        sheet.style.transform = `rotate(${randomRot}deg)`;
        
        // Add hover effect with mouse tracking
        sheet.addEventListener('mousemove', (e) => {
            const rect = sheet.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            sheet.style.setProperty('--mouse-x', `${x}%`);
            sheet.style.setProperty('--mouse-y', `${y}%`);
        });
        
        sheet.addEventListener('mouseenter', () => {
            sheet.style.transform = 'rotate(0deg) translateY(-5px)';
            sheet.style.transition = 'all 0.3s ease';
        });
        
        sheet.addEventListener('mouseleave', () => {
            sheet.style.transform = `rotate(${sheet.dataset.originalRot}deg)`;
        });
        
        // Add click effect (paper rustle)
        sheet.addEventListener('click', () => {
            sheet.style.transform = `rotate(${sheet.dataset.originalRot * 1.5}deg) scale(0.98)`;
            setTimeout(() => {
                sheet.style.transform = `rotate(${sheet.dataset.originalRot}deg) scale(1)`;
            }, 200);
        });
    });
}

// ============================================
// NAVIGATION
// ============================================
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link-paper');

// Navbar scroll effect
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    }
});

// Mobile menu functionality removed

// Smooth scroll for navigation links and close menu (combined handlers)
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        // Always prevent default to avoid page reload
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        
        const targetId = link.getAttribute('href');
        
        // Handle smooth scroll
        if (targetId && targetId !== '#') {
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 100;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        }
        
        // Close menu after navigation (with delay to allow smooth scroll)
        setTimeout(() => {
            if (navMenu && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
                document.body.classList.remove('menu-open');
                document.body.style.overflow = '';
            }
        }, 300);
        
        return false;
    }, true); // Use capture phase to handle before other handlers
});

// ============================================
// GALLERY FILTER & LIGHTBOX
// ============================================
const filterButtons = document.querySelectorAll('.filter-btn-paper');
const galleryItems = document.querySelectorAll('.gallery-item-paper');
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxClose = document.getElementById('lightboxClose');

let currentImageIndex = 0;
const allImages = Array.from(galleryItems);

// Filter functionality
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        const filter = button.getAttribute('data-filter');
        
        galleryItems.forEach((item, index) => {
            const category = item.getAttribute('data-category');
            if (filter === 'all' || category === filter) {
                item.style.display = 'block';
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'scale(1)';
                }, 10);
            } else {
                item.style.opacity = '0';
                item.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    item.style.display = 'none';
                }, 300);
            }
        });
    });
});

// Open lightbox
galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => {
        currentImageIndex = index;
        openLightbox(index);
    });
});

function openLightbox(index) {
    lightbox.classList.add('active');
    updateLightboxImage(index);
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
}

function updateLightboxImage(index) {
    const item = allImages[index];
    const img = item.querySelector('.gallery-image-real');
    if (img && img.src) {
        // Use higher resolution image for lightbox
        let newSrc = img.src;
        if (newSrc.includes('unsplash.com')) {
            newSrc = newSrc.replace(/w=\d+&h=\d+/, 'w=1200&h=800');
        }
        lightboxImage.src = newSrc;
        lightboxImage.alt = img.alt || 'Gallery image';
        
        // Add loading state
        lightboxImage.style.opacity = '0';
        lightboxImage.onload = () => {
            lightboxImage.style.transition = 'opacity 0.3s ease';
            lightboxImage.style.opacity = '1';
        };
    } else {
        const label = item.querySelector('.photo-label')?.textContent || 'Image';
        lightboxImage.src = `https://via.placeholder.com/1200x800/667eea/ffffff?text=${encodeURIComponent(label)}`;
        lightboxImage.alt = label;
    }
}

if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
}

// Close lightbox on outside click
if (lightbox) {
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (lightbox && lightbox.classList.contains('active')) {
        if (e.key === 'Escape') {
            closeLightbox();
        }
    }
});

// ============================================
// TESTIMONIALS SLIDER
// ============================================
const testimonialTrack = document.getElementById('testimonialTrack');
const testimonialPrev = document.getElementById('testimonialPrev');
const testimonialNext = document.getElementById('testimonialNext');
const testimonialDots = document.querySelectorAll('.dot-paper');
const testimonialCards = document.querySelectorAll('.testimonial-note-paper');

let currentTestimonial = 0;
let autoPlayInterval;
const totalTestimonials = testimonialCards.length;

function updateTestimonialSlider() {
    const offset = -currentTestimonial * 100;
    testimonialTrack.style.transform = `translateX(${offset}%)`;
    
    // Update dots
    testimonialDots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentTestimonial);
    });
    
    // Add rotation effect to active card
    testimonialCards.forEach((card, index) => {
        if (index === currentTestimonial) {
            card.style.transform = 'rotate(0deg) scale(1.02)';
        } else {
            const rot = index % 2 === 0 ? -1 : 1;
            card.style.transform = `rotate(${rot}deg) scale(1)`;
        }
    });
}

function nextTestimonial() {
    currentTestimonial = (currentTestimonial + 1) % totalTestimonials;
    updateTestimonialSlider();
}

function prevTestimonial() {
    currentTestimonial = (currentTestimonial - 1 + totalTestimonials) % totalTestimonials;
    updateTestimonialSlider();
}

if (testimonialNext) {
    testimonialNext.addEventListener('click', () => {
        nextTestimonial();
        resetAutoPlay();
    });
}

if (testimonialPrev) {
    testimonialPrev.addEventListener('click', () => {
        prevTestimonial();
        resetAutoPlay();
    });
}

// Dot navigation
testimonialDots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
        currentTestimonial = index;
        updateTestimonialSlider();
        resetAutoPlay();
    });
});

// Auto-play testimonials
function startAutoPlay() {
    autoPlayInterval = setInterval(() => {
        nextTestimonial();
    }, 5000);
}

function resetAutoPlay() {
    clearInterval(autoPlayInterval);
    startAutoPlay();
}

if (testimonialCards.length > 0) {
    startAutoPlay();
}

// Pause on hover
if (testimonialTrack) {
    testimonialTrack.addEventListener('mouseenter', () => {
        clearInterval(autoPlayInterval);
    });
    
    testimonialTrack.addEventListener('mouseleave', () => {
        startAutoPlay();
    });
}

// ============================================
// STATISTICS COUNTER ANIMATION
// ============================================
function animateCounter(element, target, duration) {
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = formatNumber(target);
            clearInterval(timer);
        } else {
            element.textContent = formatNumber(Math.floor(start));
        }
    }, 16);
}

function formatNumber(num) {
    return num.toLocaleString('uk-UA');
}

const statNumbers = document.querySelectorAll('.stat-number-paper[data-target]');
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statNumber = entry.target;
            if (!statNumber.classList.contains('animated')) {
                statNumber.classList.add('animated');
                const target = parseInt(statNumber.getAttribute('data-target'));
                animateCounter(statNumber, target, 2000);
            }
        }
    });
}, { threshold: 0.5 });

statNumbers.forEach(stat => {
    statsObserver.observe(stat);
});

// ============================================
// SCROLL ANIMATIONS
// ============================================
const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            
            // Add paper rustle effect
            if (entry.target.classList.contains('paper-sheet') || 
                entry.target.classList.contains('service-card-paper')) {
                entry.target.style.animation = 'paperRustle 0.5s ease-out';
            }
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
});

// Observe sections
document.querySelectorAll('section').forEach(section => {
    section.classList.add('fade-in');
    scrollObserver.observe(section);
});

// Observe service cards
document.querySelectorAll('.service-card-paper').forEach(card => {
    card.classList.add('fade-in');
    scrollObserver.observe(card);
});

// Observe gallery items
document.querySelectorAll('.gallery-item-paper').forEach(item => {
    item.classList.add('fade-in');
    scrollObserver.observe(item);
});

// Add paper rustle animation
const style = document.createElement('style');
style.textContent = `
    @keyframes paperRustle {
        0% { transform: rotate(0deg) scale(1); }
        25% { transform: rotate(0.5deg) scale(0.99); }
        50% { transform: rotate(-0.5deg) scale(1.01); }
        75% { transform: rotate(0.3deg) scale(0.99); }
        100% { transform: rotate(0deg) scale(1); }
    }
`;
document.head.appendChild(style);

// ============================================
// CONTACT FORM HANDLING
// ============================================
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get form values
        const formData = {
            name: document.getElementById('name').value,
            phone: document.getElementById('phone').value,
            email: document.getElementById('email').value,
            service: document.getElementById('service').value,
            message: document.getElementById('message').value
        };
        
        // Validate
        if (!formData.name || !formData.phone || !formData.email || !formData.service) {
            showFormMessage('Будь ласка, заповніть всі обов\'язкові поля', 'error');
            return;
        }
        
        // Show success message
        const submitButton = contactForm.querySelector('.btn-paper-submit');
        const buttonText = submitButton.querySelector('.btn-text-paper');
        const originalText = buttonText.textContent;
        
        buttonText.textContent = 'Відправляється...';
        submitButton.disabled = true;
        
        // Simulate form submission
        setTimeout(() => {
            buttonText.textContent = '✓ Відправлено!';
            submitButton.style.background = '#4caf50';
            submitButton.style.color = '#fff';
            
            // Reset form
            contactForm.reset();
            
            // Reset button after 3 seconds
            setTimeout(() => {
                buttonText.textContent = originalText;
                submitButton.style.background = '';
                submitButton.style.color = '';
                submitButton.disabled = false;
            }, 3000);
            
            console.log('Form submitted:', formData);
        }, 1500);
    });
    
    // Phone input formatting
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 0) {
                value = '+38 (' + value.substring(0, 3) + ') ' + value.substring(3, 6) + '-' + value.substring(6, 9) + '-' + value.substring(9, 11);
            }
            e.target.value = value;
        });
    }
    
    // Add paper effect on input focus
    const inputs = contactForm.querySelectorAll('.form-input-paper');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            const paperSheet = input.closest('.paper-sheet-form');
            if (paperSheet) {
                paperSheet.style.transform = 'rotate(0deg) scale(1.01)';
            }
        });
        
        input.addEventListener('blur', () => {
            const paperSheet = input.closest('.paper-sheet-form');
            if (paperSheet) {
                paperSheet.style.transform = 'rotate(0.2deg) scale(1)';
            }
        });
    });
}

function showFormMessage(message, type) {
    const messageEl = document.createElement('div');
    messageEl.className = `form-message form-message-${type}`;
    messageEl.textContent = message;
    messageEl.style.cssText = `
        position: fixed;
        top: 100px;
        right: 2rem;
        padding: 1rem 2rem;
        background: ${type === 'error' ? '#ff6b6b' : '#4caf50'};
        color: white;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        font-family: 'Kalam', cursive;
        border: 2px solid #2c2c2c;
    `;
    
    document.body.appendChild(messageEl);
    
    setTimeout(() => {
        messageEl.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            messageEl.remove();
        }, 300);
    }, 3000);
}

// ============================================
// PAPER NOTE INTERACTIONS
// ============================================
function initPaperNotes() {
    const notes = document.querySelectorAll('.paper-note');
    
    notes.forEach((note, index) => {
        // Add random rotation
        const randomRot = (Math.random() - 0.5) * 3;
        note.style.transform = `rotate(${randomRot}deg)`;
        
        // Add hover effect
        note.addEventListener('mouseenter', () => {
            note.style.transform = 'rotate(0deg) scale(1.05)';
            note.style.transition = 'all 0.3s ease';
        });
        
        note.addEventListener('mouseleave', () => {
            note.style.transform = `rotate(${randomRot}deg) scale(1)`;
        });
        
        // Add click effect
        note.addEventListener('click', () => {
            note.style.transform = `rotate(${randomRot * 1.5}deg) scale(0.95)`;
            setTimeout(() => {
                note.style.transform = `rotate(${randomRot}deg) scale(1)`;
            }, 200);
        });
    });
}

// ============================================
// PAPER TAPE ANIMATIONS
// ============================================
function initPaperTapes() {
    const tapes = document.querySelectorAll('.paper-tape');
    
    tapes.forEach((tape, index) => {
        // Add random animation delay
        const delay = Math.random() * 2;
        tape.style.animationDelay = `${delay}s`;
        
        // Add hover effect
        tape.addEventListener('mouseenter', () => {
            tape.style.opacity = '1';
            tape.style.transform = 'rotate(-1deg) scale(1.05)';
        });
        
        tape.addEventListener('mouseleave', () => {
            tape.style.opacity = '0.9';
            tape.style.transform = 'rotate(-2deg) scale(1)';
        });
    });
}

// ============================================
// PRELOADER
// ============================================
const preloader = document.getElementById('preloader');

// Function to ensure preloader is visible
function showPreloader() {
    if (preloader) {
        preloader.style.display = 'flex';
        preloader.style.opacity = '1';
        preloader.style.visibility = 'visible';
        preloader.style.zIndex = '99999';
        preloader.style.position = 'fixed';
        preloader.style.top = '0';
        preloader.style.left = '0';
        preloader.style.width = '100vw';
        preloader.style.height = '100vh';
        preloader.style.margin = '0';
        preloader.style.padding = '0';
        preloader.style.overflow = 'hidden';
        preloader.classList.remove('hidden');
        document.body.classList.add('preloader-active');
        document.documentElement.classList.add('preloader-active');
        document.body.style.overflow = 'hidden';
        document.body.style.height = '100vh';
        document.body.style.position = 'fixed';
        document.body.style.width = '100%';
        document.body.style.margin = '0';
        document.body.style.padding = '0';
        document.body.style.touchAction = 'none';
        // Prevent scroll on mobile
        document.documentElement.style.overflow = 'hidden';
        document.documentElement.style.height = '100vh';
        document.documentElement.style.touchAction = 'none';
    }
}

// Ensure preloader is visible immediately
if (document.readyState === 'loading') {
    showPreloader();
} else {
    // DOM already loaded
    showPreloader();
}

// Also ensure on DOMContentLoaded
document.addEventListener('DOMContentLoaded', showPreloader);

// Minimum display time for preloader (1.5 seconds)
const MIN_DISPLAY_TIME = 1500;
const startTime = Date.now();
let preloaderHidden = false;

// Function to hide preloader
function hidePreloader() {
    if (preloader && !preloaderHidden && !preloader.classList.contains('hidden')) {
        preloaderHidden = true;
        preloader.classList.add('hidden');
        document.body.classList.remove('preloader-active');
        document.documentElement.classList.remove('preloader-active');
        
        setTimeout(() => {
            preloader.style.display = 'none';
            document.body.style.overflow = '';
            document.body.style.height = '';
            document.body.style.position = '';
            document.body.style.width = '';
            document.body.style.margin = '';
            document.body.style.padding = '';
            document.body.style.touchAction = '';
            // Restore scroll on mobile
            document.documentElement.style.overflow = '';
            document.documentElement.style.height = '';
            document.documentElement.style.touchAction = '';
            // Initialize all effects after preloader is hidden
            initAllEffects();
        }, 800);
    }
}

// Function to check if all images are loaded
function checkAllLoaded(imagesLoaded, totalImages) {
    if (imagesLoaded >= totalImages) {
        const elapsedTime = Date.now() - startTime;
        const remainingTime = Math.max(0, MIN_DISPLAY_TIME - elapsedTime);
        
        setTimeout(() => {
            hidePreloader();
        }, remainingTime);
    }
}

// Hide preloader when page is loaded
window.addEventListener('load', () => {
    const images = document.querySelectorAll('img');
    let imagesLoaded = 0;
    const totalImages = images.length;
    
    if (totalImages === 0) {
        setTimeout(() => {
            hidePreloader();
        }, MIN_DISPLAY_TIME);
        return;
    }
    
    images.forEach((img) => {
        if (img.complete) {
            imagesLoaded++;
            checkAllLoaded(imagesLoaded, totalImages);
        } else {
            img.addEventListener('load', () => {
                imagesLoaded++;
                checkAllLoaded(imagesLoaded, totalImages);
            }, { once: true });
            
            img.addEventListener('error', () => {
                imagesLoaded++;
                checkAllLoaded(imagesLoaded, totalImages);
            }, { once: true });
        }
    });
    
    // Fallback timeout - ensure preloader hides after max 3 seconds
    setTimeout(() => {
        hidePreloader();
    }, Math.max(MIN_DISPLAY_TIME + 1000, 3000));
});

// Also hide preloader on DOMContentLoaded as fallback
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (!preloaderHidden && preloader && !preloader.classList.contains('hidden')) {
            const elapsedTime = Date.now() - startTime;
            if (elapsedTime >= MIN_DISPLAY_TIME) {
                hidePreloader();
            }
        }
    }, MIN_DISPLAY_TIME + 500);
});

function initAllEffects() {
    initPaperClips();
    initPaperSheets();
    initPaperNotes();
    initPaperTapes();
    
    // Add initial animation to hero
    const heroContent = document.querySelector('.hero-content-paper');
    if (heroContent) {
        heroContent.style.opacity = '0';
        heroContent.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            heroContent.style.transition = 'opacity 1s ease, transform 1s ease';
            heroContent.style.opacity = '1';
            heroContent.style.transform = 'translateY(0)';
        }, 100);
    }
    
    // Lazy load images
    initLazyLoading();
}

// Effects will be initialized after preloader is hidden

// ============================================
// LAZY LOADING FOR IMAGES
// ============================================
function initLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.getAttribute('data-src');
                img.removeAttribute('data-src');
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => {
        imageObserver.observe(img);
    });
}

// ============================================
// PARALLAX EFFECT FOR PAPER SHEETS (THROTTLED)
// ============================================
let parallaxTimeout;
window.addEventListener('scroll', () => {
    if (parallaxTimeout) return;
    
    parallaxTimeout = setTimeout(() => {
        const scrolled = window.pageYOffset;
        const sheets = document.querySelectorAll('.paper-sheet-hero, .paper-sheet-large');
        
        sheets.forEach((sheet, index) => {
            const rect = sheet.getBoundingClientRect();
            const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
            
            if (isVisible && !sheet.matches(':hover')) {
                const parallax = (scrolled - rect.top) * 0.05;
                const rotation = Math.sin(parallax * 0.01) * 0.3;
                const originalRot = sheet.dataset.originalRot || 0;
                sheet.style.transform = `rotate(${parseFloat(originalRot) + rotation}deg) translateY(${parallax * 0.05}px)`;
            }
        });
        
        parallaxTimeout = null;
    }, 16);
}, { passive: true });

// ============================================
// TOUCH SUPPORT FOR MOBILE
// ============================================
let touchStartX = 0;
let touchEndX = 0;

// Swipe detection for testimonials
if (testimonialTrack) {
    testimonialTrack.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    testimonialTrack.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });
}

function handleSwipe() {
    if (touchEndX < touchStartX - 50) {
        nextTestimonial();
        resetAutoPlay();
    }
    if (touchEndX > touchStartX + 50) {
        prevTestimonial();
        resetAutoPlay();
    }
}

// ============================================
// SMOOTH SCROLL ENHANCEMENT
// ============================================
// Smooth scroll enhancement (only for links not in nav menu to avoid conflicts)
document.querySelectorAll('a[href^="#"]:not(.nav-link-paper)').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && href.length > 1) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const offsetTop = target.offsetTop - 100;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        }
    });
});

// ============================================
// PERFORMANCE OPTIMIZATIONS
// ============================================
// Debounce function for scroll events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Optimize image loading
function optimizeImages() {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        if (!img.complete) {
            img.loading = 'lazy';
            img.decoding = 'async';
        }
    });
}

// Initialize optimizations
optimizeImages();

// ============================================
// INITIALIZE LIGHT EFFECTS ONLY
// ============================================
function initAllMaximumEffects() {
    // Light effects initialization
}

// ============================================
// CONSOLE MESSAGE
// ============================================
console.log('%c📄 Paper Beauty Salon 📄', 'font-size: 20px; font-weight: bold; color: #2c2c2c;');
console.log('%cДякуємо за відвідування нашого сайту!', 'font-size: 14px; color: #666;');
console.log('%cСтворено з ❤️ та паперовими скріпками', 'font-size: 12px; color: #999;');
console.log('%c✨ Maximum Effects Activated ✨', 'font-size: 16px; font-weight: bold; color: #d4af37;');

// Add slide animations
const slideStyle = document.createElement('style');
slideStyle.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(slideStyle);
