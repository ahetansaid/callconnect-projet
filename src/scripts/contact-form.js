// Formulaire de devis : validation côté client, puis ouverture d'un e-mail ou d'un message WhatsApp prérempli.
import { company, whatsappUrl } from '../data/company.js';

const PHONE_PATTERN = /^\+?\d{8,15}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MESSAGE_MIN_LENGTH = 10;

function fieldError(input) {
  return document.getElementById(`${input.id}-error`);
}

function validate({ name, phone, email, message }, channel) {
  const errors = [];
  if (name.value.trim().length < 2) errors.push([name, 'Indiquez votre nom (2 lettres au moins).']);
  const digits = phone.value.replace(/[\s.()-]/g, '');
  if (!PHONE_PATTERN.test(digits)) errors.push([phone, 'Indiquez un numéro joignable, par exemple +229 01 61 24 38 50.']);
  const emailValue = email.value.trim();
  if (channel === 'email' && !emailValue) errors.push([email, 'Indiquez votre e-mail, ou choisissez l’envoi par WhatsApp.']);
  else if (emailValue && !EMAIL_PATTERN.test(emailValue)) errors.push([email, 'Vérifiez l’adresse e-mail, par exemple nom@entreprise.bj.']);
  if (message.value.trim().length < MESSAGE_MIN_LENGTH) errors.push([message, `Décrivez votre besoin en ${MESSAGE_MIN_LENGTH} caractères au moins : trajet, tonnage, date.`]);
  return errors;
}

function buildMessage({ name, phone, email, message }) {
  return [
    message.value.trim(),
    '',
    `Nom : ${name.value.trim()}`,
    `Téléphone : ${phone.value.trim()}`,
    email.value.trim() ? `E-mail : ${email.value.trim()}` : '',
  ].filter((line, index, lines) => line || lines[index - 1] !== '').join('\n').trim();
}

export function initContactForm() {
  const form = document.querySelector('#contact-form');
  if (!form) return;
  const fields = {
    name: form.elements.namedItem('name'),
    phone: form.elements.namedItem('phone'),
    email: form.elements.namedItem('email'),
    message: form.elements.namedItem('message'),
  };
  const summary = form.querySelector('#contact-summary');
  const status = form.querySelector('#form-status');
  const emailRequired = form.querySelector('[data-email-required]');
  const selectedChannel = () => form.elements.namedItem('channel').value;

  function clearErrors() {
    summary.hidden = true;
    summary.innerHTML = '';
    Object.values(fields).forEach((input) => {
      input.removeAttribute('aria-invalid');
      fieldError(input).textContent = '';
    });
  }

  function showErrors(errors) {
    errors.forEach(([input, text]) => {
      input.setAttribute('aria-invalid', 'true');
      fieldError(input).textContent = text;
    });
    const items = errors.map(([input, text]) => `<li><a href="#${input.id}">${text}</a></li>`).join('');
    summary.innerHTML = `${errors.length > 1 ? `${errors.length} points à corriger :` : 'Un point à corriger :'}<ul>${items}</ul>`;
    summary.hidden = false;
    summary.focus();
  }

  summary.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    document.querySelector(link.hash)?.focus();
  });

  form.addEventListener('change', (event) => {
    if (event.target.name === 'channel') emailRequired.hidden = selectedChannel() !== 'email';
  });

  window.addEventListener('quote:prefill', ({ detail }) => {
    fields.message.value = detail;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelector('#contact').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    fields.message.focus({ preventScroll: true });
    status.className = 'form-status';
    status.textContent = 'Le récapitulatif de votre simulation a été ajouté à votre demande.';
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearErrors();
    status.className = 'form-status';
    status.textContent = '';

    // Champ piège rempli : envoi automatisé probable, on n'ouvre rien.
    if (form.elements.namedItem('website').value) return;

    const channel = selectedChannel();
    const errors = validate(fields, channel);
    if (errors.length) {
      showErrors(errors);
      return;
    }

    const text = buildMessage(fields);
    if (channel === 'whatsapp') {
      window.open(whatsappUrl(text), '_blank', 'noopener');
      status.textContent = 'WhatsApp s’ouvre avec votre message. Appuyez sur Envoyer pour nous le transmettre.';
    } else {
      const subject = `Demande de devis – ${fields.name.value.trim()}`;
      window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      status.textContent = 'Votre messagerie s’ouvre avec la demande. Envoyez le message pour nous la transmettre.';
    }
    status.classList.add('form-status--success');
  });
}
