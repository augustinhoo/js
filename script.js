// JavaScript for Interactive Study Site

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all interactive features
    initScrollToTop();
    initProgressIndicator();
    initSmoothScrolling();
    initAccordionAnimations();
    initCodeHighlighting();
    initInteractiveExamples();
    
    // Add fade-in animation to sections
    addFadeInAnimations();
});

// Scroll to top functionality
function initScrollToTop() {
    // Create scroll to top button
    const scrollBtn = document.createElement('button');
    scrollBtn.className = 'scroll-to-top';
    scrollBtn.innerHTML = '<i class="bi bi-arrow-up"></i>';
    scrollBtn.setAttribute('aria-label', 'Voltar ao topo');
    document.body.appendChild(scrollBtn);
    
    // Show/hide button based on scroll position
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            scrollBtn.classList.add('show');
        } else {
            scrollBtn.classList.remove('show');
        }
    });
    
    // Scroll to top when clicked
    scrollBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Progress indicator
function initProgressIndicator() {
    // Create progress bar
    const progressBar = document.createElement('div');
    progressBar.className = 'progress-indicator';
    document.body.appendChild(progressBar);
    
    // Update progress on scroll
    window.addEventListener('scroll', function() {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        progressBar.style.width = scrolled + '%';
    });
}

// Smooth scrolling for navigation links
function initSmoothScrolling() {
    const navLinks = document.querySelectorAll('a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80; // Account for fixed navbar
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
                
                // Close mobile menu if open
                const navbarCollapse = document.querySelector('.navbar-collapse');
                if (navbarCollapse.classList.contains('show')) {
                    const navbarToggler = document.querySelector('.navbar-toggler');
                    navbarToggler.click();
                }
            }
        });
    });
}

// Accordion animations
function initAccordionAnimations() {
    const accordionButtons = document.querySelectorAll('.accordion-button');
    
    accordionButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Add loading animation
            const icon = this.querySelector('i');
            if (icon) {
                icon.style.animation = 'spin 0.5s ease-in-out';
                setTimeout(() => {
                    icon.style.animation = '';
                }, 500);
            }
        });
    });
}

// Code highlighting and copy functionality
function initCodeHighlighting() {
    const codeBlocks = document.querySelectorAll('pre code');
    
    codeBlocks.forEach(block => {
        // Add copy button to code blocks
        const copyBtn = document.createElement('button');
        copyBtn.className = 'btn btn-sm btn-outline-secondary copy-btn';
        copyBtn.innerHTML = '<i class="bi bi-clipboard"></i>';
        copyBtn.style.cssText = `
            position: absolute;
            top: 0.5rem;
            right: 0.5rem;
            z-index: 10;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        
        // Make parent relative for absolute positioning
        block.parentElement.style.position = 'relative';
        
        // Show/hide copy button on hover
        block.parentElement.addEventListener('mouseenter', () => {
            copyBtn.style.opacity = '1';
        });
        
        block.parentElement.addEventListener('mouseleave', () => {
            copyBtn.style.opacity = '0';
        });
        
        // Copy functionality
        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(block.textContent);
                copyBtn.innerHTML = '<i class="bi bi-check"></i>';
                copyBtn.classList.remove('btn-outline-secondary');
                copyBtn.classList.add('btn-success');
                
                setTimeout(() => {
                    copyBtn.innerHTML = '<i class="bi bi-clipboard"></i>';
                    copyBtn.classList.remove('btn-success');
                    copyBtn.classList.add('btn-outline-secondary');
                }, 2000);
            } catch (err) {
                console.error('Failed to copy text: ', err);
            }
        });
        
        block.parentElement.appendChild(copyBtn);
    });
}

// Interactive examples
function initInteractiveExamples() {
    // Add interactive demo areas
    const demoAreas = [
        {
            title: 'Teste console.log()',
            code: 'console.log("Olá, JavaScript!");',
            section: 'impressoes'
        },
        {
            title: 'Teste variáveis',
            code: 'let nome = "Seu Nome";\nconsole.log("Olá, " + nome);',
            section: 'variaveis'
        },
        {
            title: 'Teste operadores',
            code: 'let x = 10;\nlet y = 5;\nconsole.log("Soma:", x + y);\nconsole.log("Multiplicação:", x * y);',
            section: 'operadores-aritmeticos'
        }
    ];
    
    demoAreas.forEach(demo => {
        const section = document.getElementById(demo.section);
        if (section) {
            const demoDiv = document.createElement('div');
            demoDiv.className = 'interactive-demo mt-3';
            demoDiv.innerHTML = `
                <h6><i class="bi bi-play-circle me-2"></i>${demo.title}</h6>
                <button class="btn btn-primary btn-sm" onclick="runDemo('${demo.code.replace(/'/g, "\\'")}')">
                    <i class="bi bi-play-fill me-1"></i>Executar
                </button>
                <div class="demo-output mt-2" style="display: none;">
                    <small class="text-muted">Resultado:</small>
                    <div class="alert alert-info mb-0 mt-1" id="output-${demo.section}"></div>
                </div>
            `;
            
            const accordionBody = section.querySelector('.accordion-body');
            if (accordionBody) {
                accordionBody.appendChild(demoDiv);
            }
        }
    });
}

// Run demo code
function runDemo(code) {
    // Create a safe environment to run the code
    const originalLog = console.log;
    let output = [];
    
    // Override console.log to capture output
    console.log = function(...args) {
        output.push(args.join(' '));
        originalLog.apply(console, args);
    };
    
    try {
        // Execute the code
        eval(code);
        
        // Display output
        const outputDiv = event.target.closest('.interactive-demo').querySelector('.demo-output');
        const outputContent = outputDiv.querySelector('.alert');
        
        if (output.length > 0) {
            outputContent.textContent = output.join('\n');
        } else {
            outputContent.textContent = 'Código executado com sucesso!';
        }
        
        outputDiv.style.display = 'block';
        
        // Hide output after 5 seconds
        setTimeout(() => {
            outputDiv.style.display = 'none';
        }, 5000);
        
    } catch (error) {
        const outputDiv = event.target.closest('.interactive-demo').querySelector('.demo-output');
        const outputContent = outputDiv.querySelector('.alert');
        
        outputContent.className = 'alert alert-danger mb-0 mt-1';
        outputContent.textContent = 'Erro: ' + error.message;
        outputDiv.style.display = 'block';
        
        setTimeout(() => {
            outputDiv.style.display = 'none';
            outputContent.className = 'alert alert-info mb-0 mt-1';
        }, 5000);
    } finally {
        // Restore original console.log
        console.log = originalLog;
    }
}

// Add fade-in animations
function addFadeInAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observe sections and cards
    const elementsToAnimate = document.querySelectorAll('section, .card, .accordion-item');
    elementsToAnimate.forEach(el => {
        observer.observe(el);
    });
}

// Keyboard navigation
document.addEventListener('keydown', function(e) {
    // Press 'T' to scroll to top
    if (e.key === 't' || e.key === 'T') {
        if (!e.target.matches('input, textarea')) {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }
    }
    
    // Press 'H' to go to home/hero section
    if (e.key === 'h' || e.key === 'H') {
        if (!e.target.matches('input, textarea')) {
            e.preventDefault();
            const heroSection = document.querySelector('.hero-section');
            if (heroSection) {
                heroSection.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }
});

// Search functionality (basic)
function initSearch() {
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.className = 'form-control';
    searchInput.placeholder = 'Buscar conteúdo...';
    searchInput.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        width: 250px;
        z-index: 1000;
        display: none;
    `;
    
    document.body.appendChild(searchInput);
    
    // Toggle search with Ctrl+F or Cmd+F
    document.addEventListener('keydown', function(e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            searchInput.style.display = searchInput.style.display === 'none' ? 'block' : 'none';
            if (searchInput.style.display === 'block') {
                searchInput.focus();
            }
        }
        
        // Close search with Escape
        if (e.key === 'Escape') {
            searchInput.style.display = 'none';
            clearHighlights();
        }
    });
    
    // Search functionality
    searchInput.addEventListener('input', function() {
        const query = this.value.toLowerCase().trim();
        clearHighlights();
        
        if (query.length > 2) {
            highlightText(query);
        }
    });
}

// Highlight search results
function highlightText(query) {
    const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        null,
        false
    );
    
    const textNodes = [];
    let node;
    
    while (node = walker.nextNode()) {
        if (node.parentElement.tagName !== 'SCRIPT' && 
            node.parentElement.tagName !== 'STYLE') {
            textNodes.push(node);
        }
    }
    
    textNodes.forEach(textNode => {
        const text = textNode.textContent;
        const regex = new RegExp(`(${query})`, 'gi');
        
        if (regex.test(text)) {
            const highlightedText = text.replace(regex, '<mark class="search-highlight">$1</mark>');
            const wrapper = document.createElement('span');
            wrapper.innerHTML = highlightedText;
            textNode.parentNode.replaceChild(wrapper, textNode);
        }
    });
}

// Clear search highlights
function clearHighlights() {
    const highlights = document.querySelectorAll('.search-highlight');
    highlights.forEach(highlight => {
        const parent = highlight.parentNode;
        parent.replaceChild(document.createTextNode(highlight.textContent), highlight);
        parent.normalize();
    });
}

// Initialize search (commented out for now)
// initSearch();

// Performance monitoring
function logPerformance() {
    window.addEventListener('load', function() {
        setTimeout(() => {
            const perfData = performance.getEntriesByType('navigation')[0];
            console.log('Page Load Time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
            console.log('DOM Content Loaded:', perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart, 'ms');
        }, 0);
    });
}

// Initialize performance monitoring
logPerformance();

// Add some Easter eggs
let konamiCode = [];
const konamiSequence = [
    'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
    'KeyB', 'KeyA'
];

document.addEventListener('keydown', function(e) {
    konamiCode.push(e.code);
    
    if (konamiCode.length > konamiSequence.length) {
        konamiCode.shift();
    }
    
    if (konamiCode.join(',') === konamiSequence.join(',')) {
        // Easter egg activated!
        document.body.style.animation = 'rainbow 2s infinite';
        setTimeout(() => {
            document.body.style.animation = '';
        }, 5000);
        
        konamiCode = [];
    }
});

// Add rainbow animation for easter egg
const style = document.createElement('style');
style.textContent = `
    @keyframes rainbow {
        0% { filter: hue-rotate(0deg); }
        100% { filter: hue-rotate(360deg); }
    }
`;
document.head.appendChild(style);
