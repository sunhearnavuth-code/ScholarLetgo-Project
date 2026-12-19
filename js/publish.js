// "Publish a scholarship" form.
// Saves the submission in Supabase through submit_scholarship (supabase/setup.sql).
// It is saved as "pending" and only appears on the Find scholarship page after
// it is approved in the Supabase dashboard. The connection is set in js/config.js.

(function () {
  var form = document.getElementById('publish-form');
  if (!form) return;

  var db = window.ScholarletgoDB;
  var errorBox = document.getElementById('form-error');
  var done = document.getElementById('publish-done');
  var submit = form.querySelector('.publish-form__submit');
  var openDate = form.elements.openDate;
  var closeDate = form.elements.closeDate;

  function todayISO() {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }

  // Dates: the closing date cannot be in the past or before the opening date.
  closeDate.min = todayISO();
  openDate.addEventListener('change', function () {
    closeDate.min = openDate.value > todayISO() ? openDate.value : todayISO();
  });

  function value(name) {
    return form.elements[name].value.trim();
  }

  function showError(text) {
    errorBox.textContent = text;
    errorBox.hidden = false;
  }

  // Extra checks the browser does not do by itself.
  function customChecks() {
    var url = form.elements.url;
    url.setCustomValidity('');
    if (url.value && !/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(url.value.trim())) {
      url.setCustomValidity('Enter the full link, starting with https://');
    }

    closeDate.setCustomValidity('');
    if (openDate.value && closeDate.value && closeDate.value < openDate.value) {
      closeDate.setCustomValidity('The closing date must be after the opening date.');
    }

    var age = form.elements.age;
    age.setCustomValidity('');
    if (age.value && Number(age.value) < 18) {
      age.setCustomValidity('You must be 18 or older to publish a scholarship.');
    }
  }

  function labelFor(field) {
    var label = form.querySelector('label[for="' + field.id + '"]');
    return label ? label.textContent : 'One of the agreement boxes';
  }

  form.addEventListener('input', function (e) {
    if (e.target.getAttribute('aria-invalid') === 'true') {
      e.target.removeAttribute('aria-invalid');
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    customChecks();

    var invalid = Array.prototype.filter.call(form.elements, function (el) {
      return el.willValidate && !el.checkValidity();
    });
    Array.prototype.forEach.call(form.elements, function (el) { el.removeAttribute('aria-invalid'); });

    if (invalid.length) {
      invalid.forEach(function (el) { el.setAttribute('aria-invalid', 'true'); });
      showError(labelFor(invalid[0]) + ': ' + invalid[0].validationMessage);
      invalid[0].focus();
      return;
    }

    if (!db || !db.ready()) {
      showError('Publishing is not connected yet. Please try again later.');
      return;
    }

    errorBox.hidden = true;
    submit.disabled = true;
    submit.textContent = 'Sending...';

    db.request('rpc/submit_scholarship', {
      method: 'POST',
      body: {
        p_full_name: value('fullName'),
        p_age: Number(value('age')),
        p_national_id: value('nationalId'),
        p_address: value('address'),
        p_organization: value('organization'),
        p_scholarship_name: value('scholarshipName'),
        p_university: value('university'),
        p_country: value('country'),
        p_coverage: value('coverage'),
        p_majors: value('majors'),
        p_open_date: value('openDate'),
        p_close_date: value('closeDate'),
        p_url: value('url'),
        p_agreed: form.elements.agreeLegit.checked && form.elements.agreeTrue.checked && form.elements.agreeLaw.checked
      }
    }).then(function () {
      form.reset();
      form.hidden = true;
      done.hidden = false;
      done.focus();
    }).catch(function (err) {
      // the database's own messages are written for people; others are technical
      var msg = /must agree|closing date/i.test(err.message) ? err.message
        : 'Your scholarship could not be sent. Check your internet connection and try again.';
      showError(msg);
      console.warn('Publish failed:', err.message);
    }).then(function () {
      submit.disabled = false;
      submit.textContent = 'Send for review';
    });
  });

  document.getElementById('publish-another').addEventListener('click', function () {
    done.hidden = true;
    form.hidden = false;
    form.elements.fullName.focus();
  });
})();
