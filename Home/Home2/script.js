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
    const translateX = 50 - (50 * scrollPercentage);
    splitLeft.style.transform = `translateX(-${translateX}%)`;
    splitRight.style.transform = `translateX(${translateX}%)`;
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

    // --- "Who We Are" Carousel Logic (FROM PREVIOUS CODE) ---
    const carouselData = [
        {
            title: "Vlogs",
            text: "Dive into the stories of Coimbatore with our engaging video blogs. We capture the pulse of the city, one narrative at a time.",
            color: "bg-blue-600"
        },
        {
            title: "Industrial Podcasts",
            text: "Gain insights from industry leaders in our exclusive podcasts. We explore innovation and business trends shaping Coimbatore's future.",
            color: "bg-orange-600"
        },
        {
            title: "Kovai News",
            text: "Stay informed with local news that matters. From breaking stories to community highlights, we're your source for what's happening in Kovai.",
            color: "bg-green-600"
        },
        {
            title: "Entertainment Channel",
            text: "Unwind with our curated entertainment channel. We bring you the best of local art, culture, and events to keep you entertained.",
            color: "bg-purple-600"
        }
    ];

    const carouselContainer = document.getElementById('who-we-are-carousel');
    let carouselIndex = 0;

    function renderCarousel() {
        if (!carouselContainer) return;
        carouselContainer.innerHTML = '';
        carouselData.forEach((item, index) => {
            const itemDiv = document.createElement('div');
            itemDiv.className = `carousel-item absolute inset-0 ${item.color} rounded-lg p-8 transform transition-transform duration-500 ease-in-out`;
            itemDiv.style.display = 'none'; // Hide all initially
            itemDiv.innerHTML = `
                <div class="carousel-content text-white flex flex-col items-center">
                    <h3 class="text-4xl font-bold mb-4">${item.title}</h3>
                    <p class="text-xl font-light">${item.text}</p>
                </div>
            `;
            if (index === carouselIndex) {
                itemDiv.classList.add('active');
                itemDiv.style.display = 'flex'; // Show the active one
                itemDiv.style.transform = 'translateX(0)';
            } else if (index < carouselIndex) {
                itemDiv.style.transform = 'translateX(-100%)';
            } else {
                itemDiv.style.transform = 'translateX(100%)';
            }
            carouselContainer.appendChild(itemDiv);
        });
    }

    const prevCarouselBtn = document.getElementById('carousel-prev');
    const nextCarouselBtn = document.getElementById('carousel-next');

    if (prevCarouselBtn) {
        prevCarouselBtn.addEventListener('click', () => {
            carouselIndex = (carouselIndex - 1 + carouselData.length) % carouselData.length;
            renderCarousel();
        });
    }

    if (nextCarouselBtn) {
        nextCarouselBtn.addEventListener('click', () => {
            carouselIndex = (carouselIndex + 1) % carouselData.length;
            renderCarousel();
        });
    }

    renderCarousel();
});
