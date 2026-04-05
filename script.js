document.addEventListener('DOMContentLoaded', () => {

    // Ensure the page always starts at the top on refresh (override browser automatic scroll restoration)
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    // Hard refresh reset with a slight delay to ensure it beats the browser 
    setTimeout(() => {
        window.scrollTo(0, 0);
    }, 10);
    window.scrollTo(0, 0);

    /* --- 1. LOADER LOGIC --- */
    const loader = document.getElementById('loader');
    const loadingPercentage = document.getElementById('loading-percentage');
    const loadingCircle = document.getElementById('loading-circle');
    let percentage = 0;
    
    // Simulate loading progress
    const loadingInterval = setInterval(() => {
        percentage += Math.floor(Math.random() * 10) + 1;
        if (percentage >= 100) {
            percentage = 100;
            clearInterval(loadingInterval);
            
            // Finish loading
            setTimeout(() => {
                // Cinematic zoom and fade
                loader.style.transition = 'transform 1.2s cubic-bezier(0.7, 0, 0.3, 1), opacity 0.8s ease 0.3s';
                loader.style.transform = 'scale(4)';
                loader.style.opacity = '0';
                setTimeout(() => {
                    loader.style.display = 'none';
                    document.body.style.overflowY = 'auto'; // allow scroll
                    // Trigger initial skill bars and typed effect
                    triggerVisibleProgressBars();
                }, 1200);
            }, 600);
        }
        loadingPercentage.textContent = percentage + '%';
        
        if (loadingCircle) {
            // Calculate stroke-dashoffset (Circumference 2*PI*100 = 628.3)
            const offset = 628.3 - (628.3 * percentage / 100);
            loadingCircle.style.strokeDashoffset = offset;
        }
    }, 150);

    // Lock scroll during load
    document.body.style.overflowY = 'hidden';


    /* --- 2. CUSTOM CURSOR & SPOTLIGHT --- */
    const cursor = document.getElementById('cursor');
    const cursorRing = document.getElementById('cursor-ring');
    const spotlight = document.getElementById('cursor-spotlight');

    // Default to track mouse position
    document.addEventListener('mousemove', (e) => {
        // Use requestAnimationFrame for smoother performance
        requestAnimationFrame(() => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
            cursorRing.style.left = e.clientX + 'px';
            cursorRing.style.top = e.clientY + 'px';
            spotlight.style.left = e.clientX + 'px';
            spotlight.style.top = e.clientY + 'px';
        });
    });

    // Hover effect on links and interactive elements
    const hoverElements = document.querySelectorAll('a, button, input, textarea, .menu-toggle, .skill-category, .project-flip-card, .cert-card, .timeline-content');
    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('hover');
            cursorRing.classList.add('hover');
        });
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('hover');
            cursorRing.classList.remove('hover');
        });
    });


    /* --- 3. DYNAMIC YEAR --- */
    document.getElementById('year').textContent = new Date().getFullYear();


    /* --- 4. SCROLL & NAVBAR LOGIC --- */
    const navbar = document.getElementById('navbar');
    const backToTopBtn = document.getElementById('back-to-top');
    const sections = document.querySelectorAll('section, header');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        // Sticky Navbar
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Back to top button
        if (window.scrollY > 500) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }

        // Highlight active section in navbar
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - sectionHeight / 3)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').substring(1) === current) {
                link.classList.add('active');
            }
        });
    });

    // Back to top click
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });


    /* --- 5. MOBILE MENU --- */
    const mobileMenuBtn = document.getElementById('mobile-menu');
    const navLinksContainer = document.querySelector('.nav-links');

    mobileMenuBtn.addEventListener('click', () => {
        navLinksContainer.classList.toggle('nav-active');
        const icon = mobileMenuBtn.querySelector('i');
        if (navLinksContainer.classList.contains('nav-active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });

    // Close menu when link clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navLinksContainer.classList.contains('nav-active')) {
                navLinksContainer.classList.remove('nav-active');
                mobileMenuBtn.querySelector('i').classList.remove('fa-times');
                mobileMenuBtn.querySelector('i').classList.add('fa-bars');
            }
        });
    });


    /* --- 6. SCROLL REVEAL (Intersection Observer) --- */
    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-smooth-left, .reveal-smooth-right');
    
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('active');
            
            // If it's the skills section, animate progress bars
            if (entry.target.id === 'skills') {
                triggerVisibleProgressBars();
            }
            
            observer.unobserve(entry.target);
        });
    }, revealOptions);

    revealElements.forEach(el => revealOnScroll.observe(el));


    /* --- 7. ANIMATE PROGRESS BARS --- */
    function triggerVisibleProgressBars() {
        const progressBars = document.querySelectorAll('.progress');
        progressBars.forEach(bar => {
            const width = bar.getAttribute('data-width');
            // Slight delay for effect
            setTimeout(() => {
                bar.style.width = width;
            }, 300);
        });
    }


    /* --- 8. 3D TILT EFFECT (Mousemove on Cards) --- */
    const tiltCards = document.querySelectorAll('.tilt-card');
    
    // Disable on small screens for performance and UX
    const isMobile = window.matchMedia("(max-width: 768px)").matches;

    if (!isMobile) {
        tiltCards.forEach(card => {
            card.addEventListener('mousemove', function(e) {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left; // x position within the element
                const y = e.clientY - rect.top;  // y position within the element
                
                // Calculate mapping to degrees (max 10 degrees)
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = ((y - centerY) / centerY) * -10;
                const rotateY = ((x - centerX) / centerX) * 10;
                
                // Ensure the inner element exists or apply to card itself
                const target = card.querySelector('.profile-card-inner') || 
                               card.querySelector('.glass-panel') || 
                               card.querySelector('.flip-card-inner') ||
                               card;
                               
                // Do not apply tilt on the flip card if it's pure 3D rotating already.
                if (card.classList.contains('project-flip-card')) {
                    // Do nothing or slight scale to prevent conflicting 3D transforms.
                    return; 
                }
                
                target.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            });

            card.addEventListener('mouseleave', function() {
                const target = card.querySelector('.profile-card-inner') || 
                               card.querySelector('.glass-panel') || 
                               card;
                               
                if (card.classList.contains('project-flip-card')) {
                    return;
                }
                target.style.transform = `rotateX(0deg) rotateY(0deg)`;
            });
        });
    }

    /* --- 9. SUBTLE SOUND EFFECTS (Optional click sound) --- */
    // Base64 subtle high-tech tick sound for buttons
    const tickSoundBase64 = "data:audio/wav;base64,UklGRmYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YUMAAAB/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/";

    const clickAudio = new Audio();
    // Use a try-catch for audio since base64 data might not work in all setups without proper MIME type or length
    try {
        clickAudio.src = tickSoundBase64;
        clickAudio.volume = 0.2;
    } catch(e) {}

    // Add click sound to interactive elements
    const clickElements = document.querySelectorAll('a, button, .menu-toggle');
    clickElements.forEach(el => {
        el.addEventListener('click', () => {
            try {
                // Reset and play
                clickAudio.currentTime = 0;
                clickAudio.play().catch(e => {}); // Catch play promise rejections
            } catch(e) {}
        });
    });

    // Form submission handling to simulate initializing transfer
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = document.getElementById('btn-submit');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<span><i class="fas fa-spinner fa-spin"></i> Transmitting...</span>';
            // Simulate transmission delay
            setTimeout(() => {
                btn.innerHTML = '<span><i class="fas fa-check"></i> Transfer Complete</span>';
                btn.style.color = '#00ff88';
                btn.style.borderColor = '#00ff88';
                btn.style.boxShadow = '0 0 20px rgba(0,255,136,0.4)';
                contactForm.reset();
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style = '';
                }, 3000);
            }, 2000);
        });
    }

    /* --- 10. RESUME MODAL LOGIC --- */
    const resumeModal = document.getElementById('resume-modal');
    const viewResumeBtn = document.getElementById('view-resume-btn');
    const closeModalBtn = document.getElementById('close-modal');

    if (resumeModal && viewResumeBtn && closeModalBtn) {
        viewResumeBtn.addEventListener('click', () => {
            resumeModal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Prevent scroll while viewing
        });

        const closeModal = () => {
            resumeModal.classList.remove('active');
            document.body.style.overflow = 'auto'; // Restore scroll
        };

        closeModalBtn.addEventListener('click', closeModal);

        // Close modal when clicking outside the container
        resumeModal.addEventListener('click', (e) => {
            if (e.target === resumeModal) {
                closeModal();
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && resumeModal.classList.contains('active')) {
                closeModal();
            }
        });
    }
});
