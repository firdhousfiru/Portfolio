document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    if (window.lucide) {
        window.lucide.createIcons();
    }
    
    // Initialize all components
    initNavbar();
    initParticleCanvas();
    initScrollSpy();
    initScrollReveal();
    initSkillsTabs();
    initContactForm();
    initBackToTop();
});

/* ==========================================
   HEADER & NAVIGATION
   ========================================== */
function initNavbar() {
    const header = document.querySelector('header');
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const links = document.querySelectorAll('.nav-links a');

    // Sticky Navbar on Scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Mobile Hamburger Toggle
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('open');
        navLinks.classList.toggle('active');
        
        // Prevent body scroll when mobile menu is open
        document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    });

    // Close Menu when clicking Link
    links.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('open');
            navLinks.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
}

/* ==========================================
   PARTICLE CANVAS BACKGROUND
   ========================================== */
function initParticleCanvas() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: null, y: null, radius: 120 };

    // Resize canvas
    function resizeCanvas() {
        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Track mouse positioning in hero area
    canvas.parentElement.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    canvas.parentElement.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Particle Constructor
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.size = Math.random() * 2 + 1;
            this.color = Math.random() > 0.5 ? '#d4af37' : '#a78bfa';
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = 0.6;
            ctx.fill();
        }

        update() {
            // Screen boundaries wrap-around
            if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
            if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

            // Move particle
            this.x += this.vx;
            this.y += this.vy;

            // Mouse interaction (push away)
            if (mouse.x !== null && mouse.y !== null) {
                let dx = this.x - mouse.x;
                let dy = this.y - mouse.y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    let force = (mouse.radius - dist) / mouse.radius;
                    let angle = Math.atan2(dy, dx);
                    this.x += Math.cos(angle) * force * 1.5;
                    this.y += Math.sin(angle) * force * 1.5;
                }
            }
        }
    }

    // Populate particles density based on width
    const particleCount = Math.min(60, Math.floor(canvas.width / 25));
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    // Animation Loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // Draw connections
        ctx.globalAlpha = 0.08;
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                let dx = particles[i].x - particles[j].x;
                let dy = particles[i].y - particles[j].y;
                let dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 100) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = particles[i].color;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(animate);
    }
    animate();
}

/* ==========================================
   SCROLL SPY (ACTIVE NAV SECTIONS)
   ========================================== */
function initScrollSpy() {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        let current = '';
        const scrollPosition = window.scrollY + window.innerHeight / 3;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        // Corner case: page bottom
        if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 50) {
            current = 'contact';
        }

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

/* ==========================================
   SCROLL REVEAL (INTERSECTION OBSERVER)
   ========================================== */
function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Once active, we don't need to observe it anymore
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
}

/* ==========================================
   SKILLS GRID CATEGORIES / TABS
   ========================================== */
function initSkillsTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const skillCards = document.querySelectorAll('.skill-card');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Set active class on button
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const category = btn.getAttribute('data-tab');

            // Filter cards
            skillCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                
                if (category === 'all' || cardCategory === category) {
                    card.style.display = 'flex';
                    // Subtle entrance animation on display
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.9)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 200);
                }
            });
        });
    });
}

/* ==========================================
   CONTACT FORM VALIDATION & TOAST
   ========================================== */
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const inputs = form.querySelectorAll('.form-input');

    // Float labels helpers: on loading check values
    inputs.forEach(input => {
        if (input.value.trim() !== "") {
            input.parentElement.classList.add('focused');
        }
        
        input.addEventListener('focus', () => {
            input.parentElement.classList.add('focused');
        });

        input.addEventListener('blur', () => {
            if (input.value.trim() === "") {
                input.parentElement.classList.remove('focused');
            }
            validateInput(input);
        });

        input.addEventListener('input', () => {
            validateInput(input);
        });
    });

    // Form Submit Handler
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let isValid = true;
        inputs.forEach(input => {
            if (!validateInput(input)) {
                isValid = false;
            }
        });

        if (isValid) {
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            // Show sending state
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="lucide-loader-2 animate-spin"></i> Sending Message...';

            // If you want to use Web3Forms, get a free Access Key at web3forms.com
            // and paste it below. If left empty, it will run in demo/simulation mode.
            const web3FormsAccessKey = "YOUR_ACCESS_KEY_HERE"; 

            if (web3FormsAccessKey && web3FormsAccessKey !== "YOUR_ACCESS_KEY_HERE") {
                const formData = new FormData(form);
                formData.append("access_key", web3FormsAccessKey);

                fetch("https://api.web3forms.com/submit", {
                    method: "POST",
                    body: formData
                })
                .then(async (response) => {
                    let json = await response.json();
                    if (response.status == 200) {
                        showToast('success', 'Message Sent Successfully!', 'Thank you, I will get back to you shortly.');
                        form.reset();
                        inputs.forEach(i => i.dispatchEvent(new Event('blur')));
                    } else {
                        console.error(json);
                        showToast('error', 'Submission Failed', json.message || 'Something went wrong. Please try again.');
                    }
                })
                .catch(error => {
                    console.error(error);
                    showToast('error', 'Error Sending Message', 'Could not reach the server. Please check your web connection.');
                })
                .finally(() => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalText;
                });
            } else {
                // Simulation Mode (Default)
                setTimeout(() => {
                    showToast('success', 'Message Sent (Simulation Mode)!', 'To receive real emails, add your Web3Forms access key in script.js.');
                    form.reset();
                    inputs.forEach(i => i.dispatchEvent(new Event('blur')));
                    
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalText;
                }, 1500);
            }
        } else {
            showToast('error', 'Form Validation Error', 'Please check the fields and try again.');
        }
    });
}

// Input validation rules
function validateInput(input) {
    const errorEl = input.nextElementSibling.nextElementSibling; // Grab .form-error element
    let isValid = true;
    let errorMsg = '';

    if (input.hasAttribute('required') && input.value.trim() === '') {
        isValid = false;
        errorMsg = 'This field is required.';
    } else if (input.type === 'email' && input.value.trim() !== '') {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(input.value.trim())) {
            isValid = false;
            errorMsg = 'Please enter a valid email address.';
        }
    } else if (input.id === 'phone' && input.value.trim() !== '') {
        const phonePattern = /^\+?[0-9\s-]{10,15}$/;
        if (!phonePattern.test(input.value.trim().replace(/\s/g, ''))) {
            isValid = false;
            errorMsg = 'Please enter a valid phone number (10-15 digits).';
        }
    }

    if (!isValid) {
        input.classList.add('is-invalid');
        if (errorEl && errorEl.classList.contains('form-error')) {
            errorEl.textContent = errorMsg;
            errorEl.style.display = 'block';
        }
    } else {
        input.classList.remove('is-invalid');
        if (errorEl && errorEl.classList.contains('form-error')) {
            errorEl.style.display = 'none';
        }
    }

    return isValid;
}

// Custom Toast Trigger
function showToast(type, title, message) {
    // Create toast container if not exists
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'lucide-check-circle' : 'lucide-alert-circle';
    
    toast.innerHTML = `
        <div class="toast-icon"><i data-lucide="${icon}"></i></div>
        <div class="toast-content">
            <p>${title}</p>
            <span>${message}</span>
        </div>
    `;
    
    container.appendChild(toast);
    
    // Initialize Lucide Icons for dynamic content
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // Animate in
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    // Remove toast after duration
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}

/* ==========================================
   BACK TO TOP FLOATING BUTTON
   ========================================== */
function initBackToTop() {
    const backToTopBtn = document.getElementById('back-to-top');
    if (!backToTopBtn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}
