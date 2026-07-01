document.addEventListener('DOMContentLoaded', () => {

    // --- Mobile Navigation (All Pages) ---
    const menuIcon = document.querySelector('.menu-icon');
    const navLinks = document.querySelector('.nav-links');

    if (menuIcon && navLinks) {
        menuIcon.addEventListener('click', () => {
            menuIcon.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close menu when a link is clicked (for mobile overlay)
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (navLinks.classList.contains('active')) {
                    menuIcon.classList.remove('active');
                    navLinks.classList.remove('active');
                }
            });
        });
    }

    // --- Typing Role Animation (Index Page Only) ---
    const roleText = document.getElementById('role-text');
    
    if (roleText) {
        const roles = ['UI/UX Designer', 'Frontend Developer', 'Web Developer'];
        let roleIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        const typeSpeed = 150;
        const deleteSpeed = 100;
        const delay = 1500;

        function type() {
            const currentRole = roles[roleIndex];
            
            if (isDeleting) {
                // Deleting
                roleText.textContent = currentRole.substring(0, charIndex - 1);
                charIndex--;
                if (charIndex === 0) {
                    isDeleting = false;
                    roleIndex = (roleIndex + 1) % roles.length;
                    setTimeout(type, 500); 
                } else {
                    setTimeout(type, deleteSpeed);
                }
            } else {
                // Typing
                roleText.textContent = currentRole.substring(0, charIndex + 1);
                charIndex++;
                if (charIndex === currentRole.length) {
                    isDeleting = true;
                    setTimeout(type, delay);
                } else {
                    setTimeout(type, typeSpeed);
                }
            }
        }
        type(); // Start the typing animation
    }

    // --- Fade-in Observer (All Pages with .fade-in) ---
    const faders = document.querySelectorAll('.fade-in');

    if (faders.length > 0) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target); // Stop observing once visible
                }
            });
        }, { threshold: 0.1 });

        faders.forEach(fader => {
            observer.observe(fader);
        });
    }

    // --- Progress Bar Observer (About Page Only) ---
    const progressBars = document.querySelectorAll('.progress-bar');
    
    if (progressBars.length > 0) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Use dataset to get the width value from HTML (e.g., data-width="90%")
                    // Note: If you removed progress bars from HTML, this just won't run, which is fine.
                    if (entry.target.dataset.width) {
                        entry.target.style.width = entry.target.dataset.width;
                    }
                    observer.unobserve(entry.target); 
                }
            });
        }, { threshold: 0.5 });

        progressBars.forEach(bar => {
            observer.observe(bar);
        });
    }

    // --- Scroll Text Reveal Effect (Grey to White) ---
    const revealText = document.getElementById('scroll-reveal-text');
    if (revealText) {
        // Split text into words
        const textContent = revealText.innerText;
        revealText.innerHTML = textContent.split(' ').map(word => `<span>${word}</span>`).join(' ');
        
        const spans = revealText.querySelectorAll('span');
        
        window.addEventListener('scroll', () => {
            const windowHeight = window.innerHeight;
            const elementTop = revealText.getBoundingClientRect().top;
            
            // Calculate how much of the element is visible
            let scrollPercent = (windowHeight - elementTop) / (windowHeight * 0.8);
            scrollPercent = Math.min(Math.max(scrollPercent, 0), 1);
            
            const wordsToHighlight = Math.floor(scrollPercent * spans.length);
            
            spans.forEach((span, index) => {
                if (index < wordsToHighlight) {
                    span.classList.add('active');
                } else {
                    span.classList.remove('active');
                }
            });
        });
    }

    // --- Show/Hide Header on Scroll (All Pages) ---
    let lastScrollTop = 0;
    const header = document.querySelector('header');
    const logoContainer = document.querySelector('.fixed-logo-container');
    
    if (header) {
        const hideThreshold = 100; 

        window.addEventListener('scroll', () => {
            let currentScroll = window.scrollY || document.documentElement.scrollTop;

            if (currentScroll > lastScrollTop && currentScroll > hideThreshold) {
                // Scrolling Down
                header.classList.add('header-hidden');
                if (logoContainer) {
                    logoContainer.classList.add('header-hidden');
                }
            } else {
                // Scrolling Up
                header.classList.remove('header-hidden');
                if (logoContainer) {
                    logoContainer.classList.remove('header-hidden');
                }
            }
            lastScrollTop = currentScroll <= 0 ? 0 : currentScroll; // For Mobile or negative scrolling
        }, false);
    }

    // --- Gemini API Case Study Summary (Project-1 Page Only) ---
    const summaryBtn = document.getElementById('generate-summary-btn');
    const summaryContent = document.getElementById('ai-summary-content');
    const loadingIndicator = document.getElementById('ai-loading-indicator');

    if (summaryBtn && summaryContent && loadingIndicator) {
        summaryBtn.addEventListener('click', async () => {
            try {
                // Show loading, hide button and old content
                loadingIndicator.style.display = 'flex';
                summaryBtn.style.display = 'none';
                summaryContent.style.display = 'none';

                // 1. Gather all case study text content
                let caseStudyText = "";
                const contentSections = document.querySelectorAll('[data-ai-content]');
                contentSections.forEach(section => {
                    const heading = section.querySelector('h2');
                    if (heading) {
                        caseStudyText += heading.textContent + "\n";
                    }
                    const paragraphs = section.querySelectorAll('p, li');
                    paragraphs.forEach(p => {
                        caseStudyText += p.textContent + "\n";
                    });
                    caseStudyText += "\n"; 
                });

                // 2. Create the prompt
                const systemPrompt = "You are a senior hiring manager at a top tech company. Summarize the following UI/UX case study in three concise bullet points. Focus on: 1. The core problem. 2. The design process and key actions taken. 3. The final outcome. Format the output in markdown.";
                const userQuery = `Here is the case study:\n\n${caseStudyText}`;

                // 3. Call the Gemini API function
                const summary = await callGeminiAPI(systemPrompt, userQuery);

                // 4. Display the result
                let htmlSummary = summary
                    .replace(/^\* (.*$)/gm, '<ul><li>$1</li></ul>') // Convert * lists
                    .replace(/<\/ul>\n<ul>/gm, '') // Join adjacent lists
                    .replace(/\n/g, '<br />'); // Convert newlines

                summaryContent.innerHTML = htmlSummary;
                summaryContent.style.display = 'block';

            } catch (error) {
                console.error("Error generating summary:", error);
                summaryContent.innerHTML = "<p>Sorry, the summary could not be generated at this time. (API Request may be blocked in preview).</p>";
                summaryContent.style.display = 'block';
                summaryBtn.style.display = 'block'; // Show button again on error
            } finally {
                loadingIndicator.style.display = 'none';
            }
        });
    }

    /**
     * Calls the Gemini API to generate content.
     */
    async function callGeminiAPI(systemPrompt, userQuery) {
        const apiKey = ""; // API key is handled by the environment
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

        const payload = {
            contents: [{ parts: [{ text: userQuery }] }],
            systemInstruction: {
                parts: [{ text: systemPrompt }]
            },
        };

        let response;
        let attempts = 0;
        const maxAttempts = 3;
        let delay = 1000;

        while (attempts < maxAttempts) {
            try {
                response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    const result = await response.json();
                    return result.candidates?.[0]?.content?.parts?.[0]?.text;
                } else if (response.status === 429 || response.status >= 500) {
                    attempts++;
                    await new Promise(resolve => setTimeout(resolve, delay));
                    delay *= 2;
                } else {
                    throw new Error(`API request failed with status: ${response.status}`);
                }

            } catch (error) {
                attempts++;
                if (attempts >= maxAttempts) {
                    throw error;
                }
                await new Promise(resolve => setTimeout(resolve, delay));
                delay *= 2;
            }
        }
    }

});

// --- GLOBAL FUNCTIONS (Called by HTML onclick events) ---

// 1. Password Protection Logic
let targetUrl = '';

function openPasswordModal(url) {
    targetUrl = url;
    const modal = document.getElementById('password-modal');
    const passwordInput = document.getElementById('project-password');
    const errorMsg = document.getElementById('password-error');
    
    if (modal) {
        modal.classList.add('show'); 
        // Using classList.add('show') to trigger CSS display:flex
        if(passwordInput) passwordInput.value = ''; 
        if(errorMsg) errorMsg.style.display = 'none';
        if(passwordInput) passwordInput.focus();
    }
}

function closePasswordModal() {
    const modal = document.getElementById('password-modal');
    if (modal) {
        modal.classList.remove('show');
    }
}

function checkPassword() {
    const passwordInput = document.getElementById('project-password');
    const errorMsg = document.getElementById('password-error');
    
    // --- SET YOUR PASSWORD HERE ---
    const correctPassword = 'Bajaj123#'; 
    // ------------------------------

    if (passwordInput && passwordInput.value === correctPassword) {
        window.location.href = targetUrl; // Redirect to the project page
    } else {
        if(errorMsg) errorMsg.style.display = 'block';
        if(passwordInput) {
            passwordInput.classList.add('shake');
            setTimeout(() => passwordInput.classList.remove('shake'), 500);
        }
    }
}

// 2. Certificate Modal Logic (Lightbox)
function openCertModal(imageSrc) {
    const modal = document.getElementById('cert-modal');
    const modalImg = document.getElementById('cert-modal-img');
    
    if (modal && modalImg) {
        modal.style.display = 'flex'; // Use flex to center the image
        modalImg.src = imageSrc;
    }
}

function closeCertModal() {
    const modal = document.getElementById('cert-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// 3. Global Click & Key Listeners
window.onclick = function(event) {
    const passwordModal = document.getElementById('password-modal');
    const certModal = document.getElementById('cert-modal');

    // Close password modal if clicking background
    if (event.target == passwordModal) {
        closePasswordModal();
    }
    // Close cert modal if clicking background
    if (event.target == certModal) {
        closeCertModal();
    }
}

document.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        const modal = document.getElementById('password-modal');
        // Check if modal is visible via class
        if (modal && modal.classList.contains('show')) {
            checkPassword();
        }
    }
});