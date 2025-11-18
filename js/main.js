import { initTheme, setupThemeToggle } from './theme.js';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  setupThemeToggle();

  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', handleContactSubmit);
  }
});

function handleContactSubmit(e) {
  e.preventDefault();

  const formData = new FormData(e.target);
  const data = {
    name: formData.get('name'),
    email: formData.get('email'),
    subject: formData.get('subject'),
    message: formData.get('message')
  };

  alert('Thank you for your message! Our support team will get back to you soon.');
  e.target.reset();
}