// --- Portfolio Observer for image drop animation ---
const portfolioObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const index = entry.target.dataset.index;
            entry.target.style.animationDelay = `${index * 0.1}s`;
            entry.target.classList.add('animate');
            observer.unobserve(entry.target);
        }
    });
}, { rootMargin: '0px 0px -100px 0px' });

document.addEventListener('DOMContentLoaded', () => {
    const portfolioCards = document.querySelectorAll('.portfolio-card');
    portfolioCards.forEach(card => {
        portfolioObserver.observe(card);
    });

    // Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const closeMenuBtn = document.getElementById('close-menu-btn');
    const mobileMenuLinks = document.querySelectorAll('.mobile-menu-link');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.remove('translate-x-full');
        });
    }

    if (closeMenuBtn && mobileMenu) {
        closeMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.add('translate-x-full');
        });
    }

    // Close mobile menu when clicking a link
    mobileMenuLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.add('translate-x-full');
        });
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (mobileMenu && !mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
            mobileMenu.classList.add('translate-x-full');
        }
    });

    // Back to Top Button
    const backToTopBtn = document.getElementById('back-to-top');
    
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backToTopBtn.classList.remove('opacity-0', 'pointer-events-none');
                backToTopBtn.classList.add('opacity-100', 'pointer-events-auto');
            } else {
                backToTopBtn.classList.remove('opacity-100', 'pointer-events-auto');
                backToTopBtn.classList.add('opacity-0', 'pointer-events-none');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // NEW: Scroll-Driven Split-Screen Animation
    const splitSection = document.getElementById('split-section');
    const splitLeft = document.getElementById('split-left');
    const splitRight = document.getElementById('split-right');

    if (splitSection && splitLeft && splitRight) {
        const splitObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    window.addEventListener('scroll', handleSplitScroll);
                } else {
                    window.removeEventListener('scroll', handleSplitScroll);
                }
            });
        }, { threshold: 0.1 });

        splitObserver.observe(splitSection);

        function handleSplitScroll() {
            const sectionTop = splitSection.offsetTop;
            const sectionHeight = splitSection.offsetHeight;
            const scrollPos = window.scrollY;

            const scrollPercentage = Math.max(0, Math.min(1, (scrollPos - sectionTop + window.innerHeight / 2) / (sectionHeight)*2));

            // Calculate the translation from the outside towards the center
            // On mobile, disable the transform
            if (window.innerWidth < 768) {
                splitLeft.style.transform = 'translateX(0)';
                splitRight.style.transform = 'translateX(0)';
            } else {
                const translateX = 50 - (50 * scrollPercentage);
                splitLeft.style.transform = `translateX(-${translateX}%)`;
                splitRight.style.transform = `translateX(${translateX}%)`;
            }
        }
    }

    // --- Card Stack Animation Logic (FROM PREVIOUS CODE) ---
    const services = [
        { title: "Branding", text: "Logo, identity & voice for your business.", colors: "bg-gradient-to-r from-blue-500 to-purple-600" },
        { title: "Web Design", text: "Modern, responsive websites with stunning visuals.", colors: "bg-gradient-to-r from-orange-500 to-pink-600" },
        { title: "Marketing", text: "Campaigns that grow your audience and engagement.", colors: "bg-gradient-to-r from-green-500 to-teal-600" },
        { title: "E-commerce", text: "Scalable online store solutions built to sell.", colors: "bg-gradient-to-r from-yellow-500 to-red-600" }
    ];

    const cardStack = document.getElementById('card-stack');
    if (cardStack) {
        services.forEach((service, index) => {
            const cardWrapper = document.createElement('div');
            cardWrapper.className = `card-wrapper ${service.colors} rounded-lg shadow-xl p-8 flex flex-col justify-center`;
            cardWrapper.setAttribute('data-index', index);
            cardWrapper.innerHTML = `<h2 class="text-3xl font-bold mb-4">${service.title}</h2><p>${service.text}</p>`;
            cardStack.appendChild(cardWrapper);
        });
    }

    const cards = document.querySelectorAll('.card-wrapper');
    const numCards = cards.length;
    let activeCardIndex = 0;

    function updateCards() {
        cards.forEach((card, index) => {
            const offset = index - activeCardIndex;
            const scaleFactor = 1 - Math.abs(offset) * 0.1;
            const translateY = offset * -20;

            card.style.transform = `translateY(${translateY}px) scale(${scaleFactor})`;
            card.style.zIndex = numCards - index;
            card.style.opacity = index >= activeCardIndex ? 1 : 0;
        });
    }

    const nextBtn = document.getElementById('next-btn');
    const prevBtn = document.getElementById('prev-btn');

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (activeCardIndex < numCards - 1) {
                activeCardIndex++;
                updateCards();
            }
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (activeCardIndex > 0) {
                activeCardIndex--;
                updateCards();
            }
        });
    }
    
    if (cards.length > 0) {
        updateCards();
    }

    // --- "Who We Are" Carousel Logic ---
    const carouselContainer = document.getElementById('who-we-are-carousel');
    const carouselSlides = document.querySelectorAll('.carousel-slide');
    let carouselIndex = 0;

    function updateCarousel() {
        if (!carouselContainer || carouselSlides.length === 0) return;
        
        const offset = -carouselIndex * 100;
        carouselContainer.style.transform = `translateX(${offset}%)`;
    }

    const prevCarouselBtn = document.getElementById('carousel-prev');
    const nextCarouselBtn = document.getElementById('carousel-next');

    if (prevCarouselBtn) {
        prevCarouselBtn.addEventListener('click', () => {
            carouselIndex = (carouselIndex - 1 + carouselSlides.length) % carouselSlides.length;
            updateCarousel();
        });
    }

    if (nextCarouselBtn) {
        nextCarouselBtn.addEventListener('click', () => {
            carouselIndex = (carouselIndex + 1) % carouselSlides.length;
            updateCarousel();
        });
    }

    // Auto-advance carousel every 5 seconds
    setInterval(() => {
        if (carouselSlides.length > 0) {
            carouselIndex = (carouselIndex + 1) % carouselSlides.length;
            updateCarousel();
        }
    }, 5000);

    updateCarousel();
});
