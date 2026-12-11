import { company } from '../data/company.js';

function setError(input, message) {
  const error = input.closest('.field').querySelector('.field-error');
  const id = `${input.name}-error`;
  error.id = id;
  error.textContent = message;
  input.setAttribute('aria-describedby', id);
  input.setAttribute('aria-invalid', 'true');
}

function clearErrors(form) {
  form.querySelectorAll('.field-error').forEach((error) => { error.textContent = ''; });
  form.querySelectorAll('[aria-invalid="true"]').forEach((input) => {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
  });
}

export function initContactForm() {
  const form = document.querySelector('#contact-form');
  const status = document.querySelector('#form-status');
  const message = form.elements.namedItem('message');

  window.addEventListener('quote:prefill', (event) => {
    message.value = `${event.detail}\n\nMerci de confirmer les disponibilités et le tarif définitif.`;
    document.querySelector('#contact').scrollIntoView({ behavior: 'smooth' });
    message.focus({ preventScroll: true });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';
    clearErrors(form);
    if (form.elements.namedItem('website').value) {
      status.textContent = 'La demande n’a pas pu être préparée. Contactez-nous par téléphone.';
      return;
    }

    const name = form.elements.namedItem('name');
    const phone = form.elements.namedItem('phone');
    const email = form.elements.namedItem('email');
    const errors = [];
    if (name.value.trim().length < 2) errors.push([name, 'Indiquez votre nom (2 caractères minimum).']);
    if (!/^[+]?[\d\s().-]{8,20}$/.test(phone.value.trim())) errors.push([phone, 'Indiquez un numéro de téléphone valide.']);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) errors.push([email, 'Indiquez une adresse e-mail valide.']);
    if (message.value.trim().length < 10) errors.push([message, 'Votre demande doit contenir au moins 10 caractères.']);

    if (errors.length) {
      errors.forEach(([input, text]) => setError(input, text));
      errors[0][0].focus();
      return;
    }

    const subject = `Demande de devis — ${name.value.trim()}`;
    const body = [
      `Nom : ${name.value.trim()}`,
      `Téléphone : ${phone.value.trim()}`,
      `E-mail : ${email.value.trim()}`,
      '',
      message.value.trim(),
    ].join('\n');
    status.textContent = 'Votre messagerie va s’ouvrir avec la demande. Envoyez le message pour nous la transmettre.';
    window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
