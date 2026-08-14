/* FitZone shared interactions - plain JavaScript for easy study and editing. */
document.addEventListener('DOMContentLoaded', () => {
  setupMobileMenu();
  setupMembershipLinks();
  setupCalculator();
  setupGallery();
  setupContactForm();
  setupBackToTop();
});

function setupMobileMenu() {
  const toggle = document.querySelector('.nav-toggle');
  const navigation = document.querySelector('.site-nav');
  if (!toggle || !navigation) return;

  toggle.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  navigation.addEventListener('click', event => {
    if (event.target.matches('a')) {
      navigation.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

function setupMembershipLinks() {
  document.querySelectorAll('[data-plan]').forEach(button => {
    button.addEventListener('click', () => {
      const plan = button.dataset.plan;
      window.location.href = `contact.html?plan=${encodeURIComponent(plan)}`;
    });
  });

  const planSelect = document.querySelector('#membership-plan');
  if (planSelect) {
    const requestedPlan = new URLSearchParams(window.location.search).get('plan');
    const allowedPlans = ['Basic', 'Standard', 'Premium'];
    if (allowedPlans.includes(requestedPlan)) planSelect.value = requestedPlan;
  }
}

function setupCalculator() {
  const form = document.querySelector('#cost-calculator');
  const result = document.querySelector('#calculator-result');
  if (!form || !result) return;

  form.addEventListener('submit', event => {
    event.preventDefault();
    const prices = { Basic: 29, Standard: 49, Premium: 69 };
    const plan = form.elements.plan.value;
    const months = Number(form.elements.duration.value);
    const training = form.elements.training.checked;
    const trainingCost = training ? 45 * months : 0;
    const total = prices[plan] * months + trainingCost;

    result.innerHTML = `<strong>Estimated total: $${total}</strong><br>
      ${plan} plan for ${months} month${months > 1 ? 's' : ''}.<br>
      Add-on: ${training ? `Personal Training ($45 × ${months})` : 'None'}.<br>
      <small>Estimated price only. Final membership fees may vary.</small>`;
    result.hidden = false;
    result.focus();
  });
}

function setupGallery() {
  const buttons = [...document.querySelectorAll('.gallery-button')];
  const lightbox = document.querySelector('#lightbox');
  if (!buttons.length || !lightbox) return;

  const image = lightbox.querySelector('img');
  const caption = lightbox.querySelector('figcaption');
  const closeButton = lightbox.querySelector('.lightbox-close');
  const previousButton = lightbox.querySelector('.lightbox-prev');
  const nextButton = lightbox.querySelector('.lightbox-next');
  let activeIndex = 0;
  let opener = null;

  function showImage(index) {
    activeIndex = (index + buttons.length) % buttons.length;
    const selected = buttons[activeIndex];
    image.src = selected.dataset.large;
    image.alt = selected.querySelector('img').alt;
    caption.textContent = selected.dataset.caption;
  }

  function openLightbox(index, button) {
    opener = button;
    showImage(index);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeButton.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => openLightbox(index, button)));
  closeButton.addEventListener('click', closeLightbox);
  previousButton.addEventListener('click', () => showImage(activeIndex - 1));
  nextButton.addEventListener('click', () => showImage(activeIndex + 1));
  lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', event => {
    if (!lightbox.classList.contains('open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') showImage(activeIndex - 1);
    if (event.key === 'ArrowRight') showImage(activeIndex + 1);
    if (event.key === 'Tab') {
      const controls = [closeButton, previousButton, nextButton];
      const position = controls.indexOf(document.activeElement);
      if (event.shiftKey && position === 0) { event.preventDefault(); controls[2].focus(); }
      if (!event.shiftKey && position === 2) { event.preventDefault(); controls[0].focus(); }
    }
  });
}

function setupContactForm() {
  const form = document.querySelector('#enquiry-form');
  if (!form) return;
  const success = document.querySelector('#form-success');

  function showError(field, message) {
    field.setAttribute('aria-invalid', 'true');
    const error = document.querySelector(`#${field.id}-error`);
    if (error) error.textContent = message;
  }

  function clearError(field) {
    field.removeAttribute('aria-invalid');
    const error = document.querySelector(`#${field.id}-error`);
    if (error) error.textContent = '';
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    success.classList.remove('show');
    const name = form.elements.fullName;
    const email = form.elements.email;
    const phone = form.elements.phone;
    const plan = form.elements.membershipPlan;
    const privacy = form.elements.privacy;
    const message = form.elements.message;
    let valid = true;

    [name, email, phone, plan, privacy, message].forEach(clearError);
    if (name.value.trim().length < 2) { showError(name, 'Enter your full name (at least 2 characters).'); valid = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { showError(email, 'Enter a valid email address.'); valid = false; }
    if (!/^(?:\+?61|0)[2-478](?:[ -]?\d){8}$/.test(phone.value.trim())) { showError(phone, 'Enter an Australian phone number, for example 0412 345 678.'); valid = false; }
    if (!plan.value) { showError(plan, 'Select a membership option.'); valid = false; }
    if (!privacy.checked) { showError(privacy, 'You must agree to the privacy statement.'); valid = false; }
    if (message.value.length > 500) { showError(message, 'Keep the message to 500 characters or fewer.'); valid = false; }

    if (!valid) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    form.reset();
    success.textContent = 'Thank you! Your enquiry has been successfully recorded for this website demonstration.';
    success.classList.add('show');
    success.focus();
  });
}

function setupBackToTop() {
  const button = document.querySelector('.back-to-top');
  if (!button) return;
  window.addEventListener('scroll', () => button.classList.toggle('show', window.scrollY > 500));
  button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}
