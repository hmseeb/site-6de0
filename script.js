(function () {
  'use strict';

  var form = document.getElementById('estimate-form');
  if (!form || !window.fetch || !window.FormData) return;

  var status = document.getElementById('form-status');
  var done = document.getElementById('form-done');
  var button = form.querySelector('button[type="submit"]');
  var buttonLabel = button.textContent;
  var fields = {
    name: document.getElementById('f-name'),
    phone: document.getElementById('f-phone'),
    email: document.getElementById('f-email'),
    message: document.getElementById('f-message')
  };
  var sending = false;

  // Replace the browser's own bubbles with messages beside each field.
  form.noValidate = true;

  function setError(key, text) {
    var note = document.getElementById('e-' + key);
    note.textContent = text || '';
    note.hidden = !text;
    if (text) fields[key].setAttribute('aria-invalid', 'true');
    else fields[key].removeAttribute('aria-invalid');
  }

  function validPhone(value) {
    var digits = value.replace(/\D/g, '');
    return /^[\d\s()+.\-]+(?:(?:x|ext\.?)\s*\d+)?$/i.test(value) && digits.length >= 10 && digits.length <= 20;
  }

  function validate() {
    var name = fields.name.value.trim();
    var phone = fields.phone.value.trim();
    var email = fields.email.value.trim();
    var errors = {
      name: name ? '' : 'Enter your name.',
      phone: '',
      email: '',
      message: fields.message.value.trim() ? '' : 'Tell us briefly what you need.'
    };
    if (!phone && !email) {
      errors.phone = 'Enter a phone number or an email.';
    } else {
      if (phone && !validPhone(phone)) errors.phone = 'Enter a full phone number with area code.';
      if (email && !(fields.email.validity.valid && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
        errors.email = 'Enter a full email, like name@example.com.';
      }
    }
    var first = null;
    Object.keys(errors).forEach(function (key) {
      setError(key, errors[key]);
      if (errors[key] && !first) first = fields[key];
    });
    if (first) first.focus();
    return !first;
  }

  function showStatus(text) {
    status.textContent = text;
    status.hidden = false;
    status.focus();
  }

  Object.keys(fields).forEach(function (key) {
    fields[key].addEventListener('input', function () {
      setError(key, '');
      if (key === 'email' && !fields.phone.value.trim()) setError('phone', '');
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (sending) return;
    status.hidden = true;
    if (!validate()) return;

    var data = new FormData(form);
    data.append('_page', window.location.href);
    sending = true;
    button.disabled = true;
    button.textContent = 'Sending…';

    // One request per press. Nothing is retried automatically.
    fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (response) {
        return response.json().then(function (body) {
          if (response.ok && body && body.ok === true) {
            form.reset();
            form.hidden = true;
            done.hidden = false;
            done.focus();
          } else {
            showStatus('Your message did not send. Everything you typed is still here, so you can check it and try again.');
          }
        });
      })
      .catch(function () {
        showStatus('We could not confirm that your message was sent. It may have been saved. Everything you typed is still here.');
      })
      .then(function () {
        sending = false;
        button.disabled = false;
        button.textContent = buttonLabel;
      });
  });
})();
