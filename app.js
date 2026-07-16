/* ==========================================================================
   PORTFOLIO CORE INTERACTION LOGIC (app.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. LIGHT/DARK THEME TOGGLER
    // ==========================================
    const themeToggleBtn = document.getElementById('theme-toggle');
    
    // Check saved theme or system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    
    if (savedTheme === 'light' || (!savedTheme && systemPrefersLight)) {
        document.body.classList.remove('dark-theme');
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
        document.body.classList.add('dark-theme');
    }

    // Toggle click event
    themeToggleBtn.addEventListener('click', () => {
        if (document.body.classList.contains('light-theme')) {
            document.body.classList.remove('light-theme');
            document.body.classList.add('dark-theme');
            localStorage.setItem('theme', 'dark');
        } else {
            document.body.classList.remove('dark-theme');
            document.body.classList.add('light-theme');
            localStorage.setItem('theme', 'light');
        }
    });

    // ==========================================
    // 2. MOBILE MENU HANDLING
    // ==========================================
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    mobileMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        navMenu.classList.toggle('mobile-open');
        const icon = mobileMenuBtn.querySelector('i');
        if (navMenu.classList.contains('mobile-open')) {
            icon.className = 'bx bx-x';
        } else {
            icon.className = 'bx bx-menu';
        }
    });

    // Close mobile menu on click of nav links
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('mobile-open');
            mobileMenuBtn.querySelector('i').className = 'bx bx-menu';
        });
    });

    // Close menu when clicking anywhere else
    document.addEventListener('click', (e) => {
        if (!navMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
            navMenu.classList.remove('mobile-open');
            mobileMenuBtn.querySelector('i').className = 'bx bx-menu';
        }
    });

    // ==========================================
    // 3. RESEARCH SEARCH & DYNAMIC FILTERING (Safe Null-Checked)
    // ==========================================
    const searchInput = document.getElementById('research-search');
    const filterButtons = document.querySelectorAll('#filter-tags .tag-btn');
    const publicationCards = document.querySelectorAll('.pub-card');
    
    let activeFilter = 'all';
    let searchQuery = '';

    // Apply combined filter & search
    function applyFiltering() {
        publicationCards.forEach(card => {
            const cardCategories = card.getAttribute('data-categories') ? card.getAttribute('data-categories').split(' ') : [];
            const cardText = card.textContent.toLowerCase();
            
            const matchesFilter = (activeFilter === 'all' || cardCategories.includes(activeFilter));
            const matchesSearch = (searchQuery === '' || cardText.includes(searchQuery));
            
            if (matchesFilter && matchesSearch) {
                card.style.display = card.classList.contains('featured') ? 'grid' : 'flex';
                // Add tiny animation trigger
                card.style.opacity = '0';
                setTimeout(() => {
                    card.style.transition = 'opacity 0.3s ease';
                    card.style.opacity = '1';
                }, 50);
            } else {
                card.style.display = 'none';
            }
        });
    }

    // Filter Buttons Click (Only bind if present)
    if (filterButtons && filterButtons.length > 0) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from other buttons
                filterButtons.forEach(b => b.classList.remove('active'));
                // Add to clicked
                btn.classList.add('active');
                
                activeFilter = btn.getAttribute('data-filter');
                applyFiltering();
            });
        });
    }

    // Search Input Event (Only bind if present)
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            applyFiltering();
        });
    }

    // ==========================================
    // 4. INTERACTIVE SCROLL TRACKING
    // ==========================================
    const sections = document.querySelectorAll('section[id]');
    
    window.addEventListener('scroll', () => {
        const scrollY = window.pageYOffset;
        
        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 120; // Offset for fixed nav header
            const sectionId = current.getAttribute('id');
            const navActiveLink = document.querySelector(`.nav-list a[href*=${sectionId}]`);
            
            if (navActiveLink) {
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    navActiveLink.classList.add('active');
                } else {
                    navActiveLink.classList.remove('active');
                }
            }
        });
    });

    // ==========================================
    // 5. LIVE CONTACT FORM HANDLER (via FormSubmit)
    // ==========================================
    const contactForm = document.getElementById('contact-form');
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const btnText = document.getElementById('btn-text');
    const statusMsg = document.getElementById('form-status-msg');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Disable submission and animate state
        submitBtn.disabled = true;
        btnText.textContent = 'Sending Message...';
        const submitIcon = submitBtn.querySelector('i');
        submitIcon.className = 'bx bx-loader-alt bx-spin';
        
        const userName = document.getElementById('form-name').value;
        const userEmail = document.getElementById('form-email').value;
        const subject = document.getElementById('form-subject').value;
        const message = document.getElementById('form-message').value;

        // POST request to FormSubmit free static form forwarding service
        fetch('https://formsubmit.co/ajax/d24csa005@iitj.ac.in', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                name: userName,
                email: userEmail,
                _subject: `Portfolio Contact: ${subject}`,
                message: message
            })
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response error');
            }
            return response.json();
        })
        .then(data => {
            if (data.success === "true" || data.success === true) {
                statusMsg.className = 'status-success';
                statusMsg.textContent = `Thank you, ${userName}! Your message was successfully sent to Rinku's inbox.`;
                contactForm.reset();
            } else {
                statusMsg.className = 'status-error';
                statusMsg.textContent = 'Oops! There was an issue sending your message. Please try again.';
            }
        })
        .catch(error => {
            statusMsg.className = 'status-error';
            statusMsg.textContent = 'Could not establish connection. Please check your network and try again.';
            console.error('Submission error:', error);
        })
        .finally(() => {
            // Restore button state
            submitBtn.disabled = false;
            btnText.textContent = 'Send Message';
            submitIcon.className = 'bx bx-send';
            
            // Fade out status msg after 6 seconds
            setTimeout(() => {
                statusMsg.textContent = '';
            }, 6000);
        });
    });

});
