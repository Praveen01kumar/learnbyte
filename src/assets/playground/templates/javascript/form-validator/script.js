// Form validator: each field has a rule that returns an error message, or '' when the value is fine.
// We validate when the user leaves a field (blur) and then re-check on every keystroke (input).

const form = document.getElementById('signup');
const result = document.getElementById('result');

const rules = {
  name: (v) => (v.trim().length < 2 ? 'Please enter your full name.' : ''),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()) ? '' : 'Enter an email like name@example.com.'),
  password: (v) => {
    if (v.length < 8) return 'Use at least 8 characters.';
    if (!/\d/.test(v)) return 'Add at least one number.';
    return '';
  },
  confirm: (v) => (v !== form.elements.password.value ? 'The passwords do not match.' : ''),
};

function showError(field, message) {
  const input = form.elements[field];
  document.getElementById(`${field}-error`).textContent = message;
  input.classList.toggle('invalid', message !== '');
  input.classList.toggle('valid', message === '' && input.value !== '');
  input.setAttribute('aria-invalid', String(message !== ''));
}

function validateField(field) {
  const message = rules[field](form.elements[field].value);
  showError(field, message);
  return message === '';
}

const touched = new Set();
for (const field of Object.keys(rules)) {
  const input = form.elements[field];
  input.addEventListener('blur', () => { touched.add(field); validateField(field); });
  input.addEventListener('input', () => {
    result.textContent = '';
    if (touched.has(field)) validateField(field);          // do not nag before the first blur
    if (field === 'password' && touched.has('confirm')) validateField('confirm');
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  // Validate ALL fields (no short-circuit) so every message appears at once.
  const results = Object.keys(rules).map((field) => { touched.add(field); return validateField(field); });
  if (results.every(Boolean)) {
    const data = Object.fromEntries(new FormData(form));
    delete data.password; delete data.confirm;              // never log passwords
    console.log('Submitting', data);
    result.textContent = `Welcome, ${data.name.trim()}!`;
  } else {
    console.log('Form has errors, not submitting');
    result.textContent = '';
    form.querySelector('.invalid').focus();
  }
});

console.log('Validator ready');
