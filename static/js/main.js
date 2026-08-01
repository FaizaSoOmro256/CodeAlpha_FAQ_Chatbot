/* ==========================================================================
   OmniFAQ AI — Client Application JavaScript (No Icons)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // DOM Elements
    const chatForm = document.getElementById('chatForm');
    const userInput = document.getElementById('userInput');
    const sendBtn = document.getElementById('sendBtn');
    const messagesContainer = document.getElementById('messagesContainer');
    const categoryList = document.getElementById('categoryList');
    const quickChips = document.getElementById('quickChips');
    const totalFaqBadge = document.getElementById('totalFaqBadge');
    const vocabSizeMetric = document.getElementById('vocabSizeMetric');
    const clearChatBtn = document.getElementById('clearChatBtn');
    const soundToggleBtn = document.getElementById('soundToggleBtn');
    const showStatsModalBtn = document.getElementById('showStatsModalBtn');

    // Modals
    const addFaqBtn = document.getElementById('addFaqBtn');
    const addFaqModal = document.getElementById('addFaqModal');
    const closeAddModal = document.getElementById('closeAddModal');
    const cancelAddBtn = document.getElementById('cancelAddBtn');
    const addFaqForm = document.getElementById('addFaqForm');

    const statsModal = document.getElementById('statsModal');
    const closeStatsModal = document.getElementById('closeStatsModal');

    // State Variables
    let isSoundEnabled = true;
    let currentCategory = 'all';
    let allFaqsCache = [];

    // Initialize Web Audio Context for Sound Effects
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx = null;

    function playChimeSound(type = 'msg') {
        if (!isSoundEnabled) return;
        try {
            if (!audioCtx) audioCtx = new AudioContext();
            if (audioCtx.state === 'suspended') audioCtx.resume();

            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            if (type === 'send') {
                osc.frequency.setValueAtTime(440, audioCtx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.12);
                gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
                gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.12);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.12);
            } else if (type === 'bot') {
                osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.18);
                gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
                gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.18);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.18);
            }
        } catch (e) {
            console.log('Audio playback prevented or unsupported.');
        }
    }

    // --- INITIAL DATA LOAD ---
    fetchFaqs();
    fetchStats();

    function fetchFaqs() {
        fetch('/api/faqs')
            .then(res => res.json())
            .then(data => {
                allFaqsCache = data.faqs || [];
                totalFaqBadge.textContent = data.total || 0;
                renderCategories(data.categories || [], data.faqs || []);
            })
            .catch(err => console.error('Failed to fetch FAQs:', err));
    }

    function fetchStats() {
        fetch('/api/stats')
            .then(res => res.json())
            .then(data => {
                vocabSizeMetric.textContent = `${data.vocab_size} n-grams`;
                document.getElementById('statTotalFaqs').textContent = data.total_faqs || 0;
                document.getElementById('statTotalQueries').textContent = data.total_queries || 0;
                document.getElementById('statSuccessful').textContent = data.successful_matches || 0;
                document.getElementById('statAvgConfidence').textContent = `${data.avg_confidence}%`;
            })
            .catch(err => console.error('Failed to fetch stats:', err));
    }

    // --- CATEGORIES & QUICK CHIPS RENDER ---
    function renderCategories(categories, faqs) {
        categoryList.innerHTML = `
            <li class="${currentCategory === 'all' ? 'active' : ''}" data-category="all">
                <span>All Topics</span>
                <span class="badge">${faqs.length}</span>
            </li>
        `;

        const categoryCounts = {};
        faqs.forEach(f => {
            const cat = f.category || 'General';
            categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
        });

        categories.forEach(cat => {
            const li = document.createElement('li');
            li.dataset.category = cat;
            if (currentCategory === cat) li.classList.add('active');

            li.innerHTML = `
                <span>${cat}</span>
                <span class="badge">${categoryCounts[cat] || 0}</span>
            `;
            categoryList.appendChild(li);
        });

        categoryList.querySelectorAll('li').forEach(li => {
            li.addEventListener('click', () => {
                categoryList.querySelectorAll('li').forEach(el => el.classList.remove('active'));
                li.classList.add('active');
                currentCategory = li.dataset.category;
                filterQuickChipsByCategory(currentCategory);
            });
        });
    }

    function filterQuickChipsByCategory(category) {
        quickChips.innerHTML = '';
        let filtered = allFaqsCache;
        if (category !== 'all') {
            filtered = allFaqsCache.filter(f => f.category === category);
        }

        filtered.slice(0, 6).forEach(faq => {
            const btn = document.createElement('button');
            btn.className = 'chip';
            btn.dataset.query = faq.question;
            btn.textContent = faq.question;
            btn.addEventListener('click', () => handleQuickClick(faq.question));
            quickChips.appendChild(btn);
        });
    }

    // --- CHAT LOGIC ---
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = userInput.value.trim();
        if (!text) return;
        handleUserQuery(text);
        userInput.value = '';
    });

    document.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', () => {
            const query = chip.dataset.query;
            if (query) handleQuickClick(query);
        });
    });

    function handleQuickClick(queryText) {
        userInput.value = '';
        handleUserQuery(queryText);
    }

    function handleUserQuery(queryText) {
        appendUserMessage(queryText);
        playChimeSound('send');

        const typingElem = appendTypingIndicator();
        scrollToBottom();

        fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: queryText })
        })
        .then(res => res.json())
        .then(data => {
            if (typingElem && typingElem.parentNode) {
                typingElem.parentNode.removeChild(typingElem);
            }

            appendBotMessage(data);
            playChimeSound('bot');
            fetchStats();
            scrollToBottom();
        })
        .catch(err => {
            if (typingElem && typingElem.parentNode) {
                typingElem.parentNode.removeChild(typingElem);
            }
            appendBotMessage({
                matched: false,
                confidence: 0,
                answer: "Sorry, a communication error occurred with the Python server.",
                suggestions: []
            });
        });
    }

    function appendUserMessage(text) {
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const wrapper = document.createElement('div');
        wrapper.className = 'message-wrapper user-message';
        wrapper.innerHTML = `
            <div class="avatar user-avatar">YOU</div>
            <div class="message-content">
                <div class="message-header">
                    <span class="sender-name">You</span>
                    <span class="time-stamp">${timeStr}</span>
                </div>
                <div class="message-body">
                    <p>${escapeHtml(text)}</p>
                </div>
            </div>
        `;
        messagesContainer.appendChild(wrapper);
        scrollToBottom();
    }

    function appendTypingIndicator() {
        const wrapper = document.createElement('div');
        wrapper.className = 'message-wrapper bot-message';
        wrapper.id = 'activeTypingElem';
        wrapper.innerHTML = `
            <div class="avatar bot-avatar">BOT</div>
            <div class="message-content">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        messagesContainer.appendChild(wrapper);
        return wrapper;
    }

    function appendBotMessage(data) {
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const wrapper = document.createElement('div');
        wrapper.className = 'message-wrapper bot-message';

        const isMatched = data.matched;
        const confVal = data.confidence || 0;
        const confTagClass = isMatched ? 'tag-high' : 'tag-low';
        const confLabel = isMatched ? `${confVal}% Match Confidence` : `${confVal}% Low Confidence`;

        let categoryBadge = '';
        if (data.category) {
            categoryBadge = `<span class="category-tag">${data.category}</span>`;
        }

        let suggestionsHtml = '';
        if (data.suggestions && data.suggestions.length > 0) {
            suggestionsHtml = `
                <div class="suggestion-box">
                    <p style="font-size: 0.78rem; color: var(--text-muted); font-weight: 600;">Related Suggestions:</p>
                    ${data.suggestions.map(sug => `
                        <button class="suggestion-btn" data-sug="${escapeHtml(sug)}">
                            ${escapeHtml(sug)}
                        </button>
                    `).join('')}
                </div>
            `;
        }

        wrapper.innerHTML = `
            <div class="avatar bot-avatar">BOT</div>
            <div class="message-content">
                <div class="message-header">
                    <span class="sender-name">OmniFAQ AI</span>
                    <span class="time-stamp">${timeStr}</span>
                </div>
                <div class="message-body">
                    <p class="bot-text-target"></p>
                    ${suggestionsHtml}
                </div>
                <div class="message-footer">
                    <span class="confidence-tag ${confTagClass}">${confLabel}</span>
                    ${categoryBadge}
                </div>
            </div>
        `;

        messagesContainer.appendChild(wrapper);

        const textTarget = wrapper.querySelector('.bot-text-target');
        typeOutText(textTarget, data.answer || '');

        wrapper.querySelectorAll('.suggestion-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const sugQuery = btn.dataset.sug;
                if (sugQuery) handleQuickClick(sugQuery);
            });
        });
    }

    function typeOutText(element, text) {
        element.textContent = '';
        let i = 0;
        const speed = 12;
        function step() {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                scrollToBottom();
                setTimeout(step, speed);
            }
        }
        step();
    }

    function scrollToBottom() {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function escapeHtml(str) {
        return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
    }

    // --- BUTTON CONTROLS ---
    clearChatBtn.addEventListener('click', () => {
        messagesContainer.innerHTML = `
            <div class="message-wrapper bot-message">
                <div class="avatar bot-avatar">BOT</div>
                <div class="message-content">
                    <div class="message-header">
                        <span class="sender-name">OmniFAQ AI</span>
                        <span class="time-stamp">Just now</span>
                    </div>
                    <div class="message-body">
                        <p>Chat cleared! How can I assist you next?</p>
                    </div>
                </div>
            </div>
        `;
        showToast('Chat history cleared!');
    });

    soundToggleBtn.addEventListener('click', () => {
        isSoundEnabled = !isSoundEnabled;
        soundToggleBtn.textContent = isSoundEnabled ? 'Sound: On' : 'Sound: Off';
        soundToggleBtn.style.color = isSoundEnabled ? 'var(--text-muted)' : 'var(--accent-rose)';
        showToast(isSoundEnabled ? 'Sound effects enabled' : 'Sound effects muted');
    });

    // --- MODAL CONTROLS ---
    addFaqBtn.addEventListener('click', () => addFaqModal.classList.add('active'));
    closeAddModal.addEventListener('click', () => addFaqModal.classList.remove('active'));
    cancelAddBtn.addEventListener('click', () => addFaqModal.classList.remove('active'));

    showStatsModalBtn.addEventListener('click', () => {
        fetchStats();
        statsModal.classList.add('active');
    });
    closeStatsModal.addEventListener('click', () => statsModal.classList.remove('active'));

    [addFaqModal, statsModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.remove('active');
        });
    });

    // --- ADD FAQ SUBMIT HANDLER ---
    addFaqForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const category = document.getElementById('newCategory').value;
        const question = document.getElementById('newQuestion').value.trim();
        const answer = document.getElementById('newAnswer').value.trim();
        const tagsInput = document.getElementById('newTags').value;

        const tags = tagsInput ? tagsInput.split(',').map(t => t.trim()).filter(Boolean) : [];

        fetch('/api/faqs/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ category, question, answer, tags })
        })
        .then(res => res.json())
        .then(data => {
            addFaqModal.classList.remove('active');
            addFaqForm.reset();
            showToast('New FAQ trained & indexed into NLP engine!');
            fetchFaqs();
            fetchStats();
        })
        .catch(err => {
            showToast('Error adding FAQ');
        });
    });

    // --- TOAST NOTIFICATIONS ---
    function showToast(message) {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<span>${message}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(50px)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
});
