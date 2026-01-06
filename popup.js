(function () {
  const CONFIG = {
    dwellSeconds: 65,
    scrollThreshold: 0.60,
    storageKey: "mpos_popup_state_v1",
    minWidth: 992,
    suppress: {
      closed: 7,
      used: 30,
      submitted: 3650
    },
    emailTo: "anfragen@crossover-mediagroup.de"
  };

  let hasTimeTriggered = false;
  let hasScrollTriggered = false;
  let isPopupOpen = false;
  let currentTopic = "";

  const isDesktop = () => {
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const isWideEnough = window.matchMedia(`(min-width: ${CONFIG.minWidth}px)`).matches;
    return !isTouch && isWideEnough;
  };

  const getStorageState = () => {
    try {
      return JSON.parse(localStorage.getItem(CONFIG.storageKey) || "{}");
    } catch (e) { return {}; }
  };

  const setStorageState = (status) => {
    const data = { status, ts: Date.now() };
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(data));
  };

  const isSuppressed = () => {
    const state = getStorageState();
    if (!state.status) return false;

    const daysSince = (Date.now() - (state.ts || 0)) / (1000 * 60 * 60 * 24);

    if (state.status === "submitted" && daysSince < CONFIG.suppress.submitted) return true;
    if (state.status === "used" && daysSince < CONFIG.suppress.used) return true;
    if (state.status === "closed" && daysSince < CONFIG.suppress.closed) return true;

    return false;
  };

  const createPopupHTML = () => {
    // Note: Image paths should be updated relative to production environment
    const html = `
       <div class="mpos-overlay" id="mposOverlay" aria-hidden="true">
         <div class="mpos-modal">
           <button class="mpos-close" id="mposClose" aria-label="Close">×</button>
           
           <div class="mpos-step mpos-active" id="mposStep1">
             <div class="mpos-step-1-content">
               <img src="./20260101_MeinPointOfSale_PopUp_1.png" alt="Consultation" style="max-width:100%; height:auto; margin-bottom:20px; border-radius:8px;">
               <h2 class="mpos-title">Need help finding the right POS solution?</h2>
               <p class="mpos-subtitle">Our experts can guide you to the perfect display or packaging in just a few minutes.</p>
               
               <button class="mpos-btn-primary" id="mposBtnStart">Yes, short consultation</button>
               <br>
               <button class="mpos-link-secondary" id="mposBtnBrowse">I'll keep browsing</button>
             </div>
           </div>
  
           <div class="mpos-step" id="mposStep2">
             <h2 class="mpos-title">What is your project about?</h2>
             <p class="mpos-subtitle">Select a category so we can connect you with the right expert.</p>
             
             <div class="mpos-topic-grid">
               <button class="mpos-topic-btn" data-topic="Packaging">
                 <span class="mpos-topic-icon">📦</span>
                 <span class="mpos-topic-label">Packaging</span>
               </button>
               <button class="mpos-topic-btn" data-topic="Display/Counter stand">
                 <span class="mpos-topic-icon">🏪</span>
                 <span class="mpos-topic-label">Display/Counter stand</span>
               </button>
               <button class="mpos-topic-btn" data-topic="Special construction">
                 <span class="mpos-topic-icon">🏗️</span>
                 <span class="mpos-topic-label">Special construction</span>
               </button>
               <button class="mpos-topic-btn" data-topic="Not sure">
                 <span class="mpos-topic-icon">🤔</span>
                 <span class="mpos-topic-label">Not sure</span>
               </button>
             </div>
           </div>
  
           <div class="mpos-step" id="mposStep3">
             <h2 class="mpos-title">So you can be sure it fits</h2>
             <p class="mpos-subtitle" id="mposTopicDisplay">Great! Let's talk about your project.</p>
             
             <div class="mpos-contact-split">
               <div class="mpos-col">
                 <div class="mpos-col-header">
                    <span>📧</span> Via Email
                 </div>
                 <div class="mpos-input-group">
                   <label>Your Email *</label>
                   <input type="email" class="mpos-input" id="mposInputEmail" placeholder="name@company.com">
                 </div>
                 <div class="mpos-input-group">
                   <label>Message (Optional)</label>
                   <textarea class="mpos-textarea" id="mposInputMsg" placeholder="Details about my project..."></textarea>
                 </div>
                 <button class="mpos-btn-submit" id="mposSubmitEmail">Send Request</button>
                 <div class="mpos-note">Reply on the same day</div>
               </div>
  
               <div class="mpos-col">
                 <div class="mpos-col-header">
                    <span>📞</span> Via Phone Callback
                 </div>
                 <div class="mpos-input-group">
                   <label>First Name (Optional)</label>
                   <input type="text" class="mpos-input" id="mposInputName" placeholder="John">
                 </div>
                 <div class="mpos-input-group">
                   <label>Phone Number *</label>
                   <input type="tel" class="mpos-input" id="mposInputPhone" placeholder="+49 ...">
                 </div>
                 <button class="mpos-btn-submit" id="mposSubmitPhone" style="background:#17a2b8;">Callback request</button>
                 <div class="mpos-note">The call lasts 5–10 minutes</div>
               </div>
             </div>
  
             <div class="mpos-usps">
               <div class="mpos-usp-item"><span class="mpos-usp-icon">✔</span> One-time consultation for your project</div>
               <div class="mpos-usp-item"><span class="mpos-usp-icon">✔</span> Free and non-binding</div>
               <div class="mpos-usp-item"><span class="mpos-usp-icon">✔</span> Reply on the same day</div>
               <div class="mpos-usp-item"><span class="mpos-usp-icon">✔</span> No sharing of user data</div>
             </div>
           </div>
  
         </div>
       </div>
       `;
    document.body.insertAdjacentHTML('beforeend', html);
  };

  const showStep = (stepNum) => {
    document.querySelectorAll('.mpos-step').forEach(el => el.classList.remove('mpos-active'));
    document.getElementById(`mposStep${stepNum}`).classList.add('mpos-active');
  };

  const handleKeydown = (e) => {
    if (e.key === 'Escape' && isPopupOpen) {
      closePopup(true);
    }
  };

  const openPopup = () => {
    if (isPopupOpen) return;
    isPopupOpen = true;
    const overlay = document.getElementById('mposOverlay');
    overlay.classList.add('mpos-visible');
    document.body.style.overflow = 'hidden';

    document.addEventListener('keydown', handleKeydown);

    // Focus management
    setTimeout(() => {
      const firstBtn = document.getElementById('mposBtnStart');
      if (firstBtn) firstBtn.focus();
    }, 100);
  };

  const closePopup = (markAsClosed = true) => {
    const overlay = document.getElementById('mposOverlay');
    overlay.classList.remove('mpos-visible');
    document.body.style.overflow = '';
    isPopupOpen = false;

    document.removeEventListener('keydown', handleKeydown);

    if (markAsClosed) {
      setStorageState('closed');
    }
  };

  const handleStart = () => {
    setStorageState('used');
    showStep(2);
  };

  const handleTopicSelect = (topic) => {
    currentTopic = topic;
    showStep(3);
  };

  const handleSubmit = (type) => {
    const url = window.location.href;
    let body = `Topic: ${currentTopic}\nURL: ${url}\n\n`;
    let subject = "MPOS Consultation Request";

    if (type === 'email') {
      const email = document.getElementById('mposInputEmail').value.trim();
      const msg = document.getElementById('mposInputMsg').value.trim();
      if (!email) { alert("Please enter your email."); return; }

      body += `Email: ${email}\nMessage: ${msg}`;
    } else {
      const name = document.getElementById('mposInputName').value.trim();
      const phone = document.getElementById('mposInputPhone').value.trim();
      if (!phone) { alert("Please enter your phone number."); return; }

      body += `Data: Phone Callback\nName: ${name}\nPhone: ${phone}`;
    }

    setStorageState('submitted');

    const mailtoLink = `mailto:${CONFIG.emailTo}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoLink;

    setTimeout(() => closePopup(false), 1000);
  };

  const initEvents = () => {
    document.getElementById('mposClose').addEventListener('click', () => closePopup(true));

    document.getElementById('mposBtnStart').addEventListener('click', handleStart);
    document.getElementById('mposBtnBrowse').addEventListener('click', () => closePopup(true));

    document.querySelectorAll('.mpos-topic-btn').forEach(btn => {
      btn.addEventListener('click', () => handleTopicSelect(btn.dataset.topic));
    });

    document.getElementById('mposSubmitEmail').addEventListener('click', () => handleSubmit('email'));
    document.getElementById('mposSubmitPhone').addEventListener('click', () => handleSubmit('phone'));
  };

  const checkTriggers = () => {
    if (isPopupOpen) return;
    if (hasTimeTriggered && hasScrollTriggered && !isSuppressed()) {
      openPopup();
    }
  };

  const init = () => {
    if (!isDesktop()) return;
    if (isSuppressed()) return;

    createPopupHTML();
    initEvents();

    setTimeout(() => {
      hasTimeTriggered = true;
      checkTriggers();
    }, CONFIG.dwellSeconds * 1000);

    window.addEventListener('scroll', () => {
      if (hasScrollTriggered) return;

      const doc = document.documentElement;
      const pct = ((window.scrollY || doc.scrollTop) + window.innerHeight) / doc.scrollHeight;

      if (pct >= CONFIG.scrollThreshold) {
        hasScrollTriggered = true;
        checkTriggers();
      }
    }, { passive: true });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
