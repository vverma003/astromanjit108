const selectedConsultationName = document.getElementById('selected-consultation-name');
      const selectedConsultationAmount = document.getElementById('selected-consultation-amount');
      const bookingPay = document.getElementById('booking-pay');
      const paymentAmountPopup = document.getElementById('payment-amount-popup');
      const paymentPopupAmount = document.getElementById('payment-popup-amount');
      const paymentPopupService = document.getElementById('payment-popup-service');
      const otherConsultationDetails = document.getElementById('other-consultation-details');
      const paymentLinks = {};
      const serviceAmounts = {};
      let selectedHourlyRate = 0;

      otherConsultationDetails.value = '';
      window.addEventListener('pageshow', (event) => {
        if (!event.persisted) otherConsultationDetails.value = '';
      });

      // Update hourly prices in this one configuration to synchronize all service displays and calculations.
      const serviceConfig = {
        'Natal Chart Blueprint': { amount: 5000, paymentLink: 'YOUR_STRIPE_PAYMENT_LINK_1' },
        'Marriage or Relationship': { amount: 5000, paymentLink: 'YOUR_STRIPE_PAYMENT_LINK_3' },
        'Career': { amount: 5000, paymentLink: 'YOUR_STRIPE_PAYMENT_LINK_4' },
        'Health or Family': { amount: 5000, paymentLink: 'YOUR_STRIPE_PAYMENT_LINK_5' },
        'Remedial Prescription': { amount: 7500, paymentLink: 'YOUR_STRIPE_PAYMENT_LINK_2' },
        'Other': { amount: 7500, paymentLink: '' }
      };

      function formatAmount(amount) {
        return amount ? `₹${Number(amount).toLocaleString('en-IN')}` : 'To be confirmed';
      }

      function hideOtherConsultation(resetDetails = true) {
        if (document.activeElement === otherConsultationDetails) otherConsultationDetails.blur();
        if (resetDetails) otherConsultationDetails.value = '';
        document.getElementById('other-consultation').hidden = true;
      }

      function applyServiceConfig() {
        document.querySelectorAll('.service-payment').forEach((button) => {
          const service = serviceConfig[button.dataset.service];
          if (!service) return;
          button.dataset.amount = service.amount;
          button.dataset.payment = service.paymentLink;
          const cardPrice = button.closest('.card')?.querySelector('.price');
          if (cardPrice) cardPrice.innerHTML = `${formatAmount(service.amount)} <small>/ hour</small>`;
        });

        const consultationSelect = document.getElementById('consultation-select');
        Array.from(consultationSelect.options).forEach((option) => {
          const service = serviceConfig[option.value];
          if (!service) return;
          option.dataset.amount = service.amount;
          option.dataset.payment = service.paymentLink;
          option.textContent = `${option.value} — ${formatAmount(service.amount)}`;
        });
      }

      applyServiceConfig();

      document.querySelectorAll('.service-payment').forEach((button) => {
        paymentLinks[button.dataset.service] = button.dataset.payment;
        serviceAmounts[button.dataset.service] = button.dataset.amount;
        button.addEventListener('click', (event) => {
          event.preventDefault();
          if (button.classList.contains('other-service')) {
            clearConsultationSelection();
            activateTab('booking');
            selectConsultation('Other', '', serviceConfig.Other.amount);
            return;
          }
          selectConsultation(button.dataset.service, button.dataset.payment, button.dataset.amount);
          activateTab('booking');
        });
      });

      function showPaymentAmount(service, amount) {
        paymentPopupAmount.textContent = formatAmount(amount);
        paymentPopupService.textContent = service;
        paymentAmountPopup.hidden = false;
      }

      function getSelectedDurationHours() {
        const duration = document.querySelector('input[name="duration"]:checked');
        return duration ? parseInt(duration.value, 10) : 1;
      }

      function updateConsultationPricing(showPopup = false) {
        if (!selectedHourlyRate) return;
        const totalAmount = selectedHourlyRate * getSelectedDurationHours();
        sessionStorage.setItem('selectedConsultationAmount', String(totalAmount));
        selectedConsultationAmount.textContent = formatAmount(totalAmount);
        updateDurationAmounts();
        if (showPopup) showPaymentAmount(selectedConsultationName.textContent, totalAmount);
      }

      function updateDurationAmounts() {
        if (!selectedHourlyRate) {
          document.querySelectorAll('[data-duration]').forEach((label) => {
            label.textContent = `${label.dataset.duration} ${label.dataset.duration === '1' ? 'Hour' : 'Hours'}`;
          });
          return;
        }
        document.querySelectorAll('[data-duration]').forEach((label) => {
          const hours = Number(label.dataset.duration);
          const amount = selectedHourlyRate * hours;
          label.textContent = `${hours} ${hours === 1 ? 'Hour' : 'Hours'} (${formatAmount(amount)})`;
        });
      }

      function selectConsultation(service, paymentLink, amount, showPopup = true) {
        sessionStorage.setItem('selectedConsultation', service);
        sessionStorage.setItem('selectedConsultationPayment', paymentLink);
        selectedHourlyRate = Number(amount) || 0;
        sessionStorage.setItem('selectedConsultationHourlyRate', amount || '');
        selectedConsultationName.textContent = service;
        if (paymentLink) {
          bookingPay.href = paymentLink;
          bookingPay.target = '_blank';
          bookingPay.rel = 'noopener';
          bookingPay.removeAttribute('aria-disabled');
        } else {
          bookingPay.href = '#';
          bookingPay.removeAttribute('target');
          bookingPay.removeAttribute('rel');
          bookingPay.setAttribute('aria-disabled', 'true');
        }
        const isOtherService = service.startsWith('Other');
        if (consultationSelect) consultationSelect.value = isOtherService ? 'Other' : service;
        if (isOtherService) {
          document.getElementById('other-consultation').hidden = false;
        } else {
          hideOtherConsultation();
        }
        updateConsultationPricing(showPopup);
      }

      function clearConsultationSelection() {
        sessionStorage.removeItem('selectedConsultation');
        sessionStorage.removeItem('selectedConsultationPayment');
        sessionStorage.removeItem('selectedConsultationAmount');
        sessionStorage.removeItem('selectedConsultationHourlyRate');
        selectedHourlyRate = 0;
        updateDurationAmounts();
        selectedConsultationName.textContent = 'No service selected';
        selectedConsultationAmount.textContent = '—';
        bookingPay.href = '#';
        bookingPay.removeAttribute('target');
        bookingPay.removeAttribute('rel');
        bookingPay.setAttribute('aria-disabled', 'true');
        hideOtherConsultation();
        if (consultationSelect) consultationSelect.value = '';
      }

      const consultationSelect = document.getElementById('consultation-select');
      consultationSelect.addEventListener('change', () => {
        const option = consultationSelect.options[consultationSelect.selectedIndex];
        if (!option.value) {
          clearConsultationSelection();
          return;
        }
        if (option.value === 'Other') {
          document.getElementById('other-consultation').hidden = false;
          selectConsultation('Other', '', serviceConfig.Other.amount);
          return;
        }
        paymentAmountPopup.hidden = true;
        hideOtherConsultation();
        selectConsultation(option.value, option.dataset.payment, option.dataset.amount);
      });

      document.getElementById('other-consultation-details').addEventListener('change', (event) => {
        if (consultationSelect.value !== 'Other') return;
        const details = event.target.value.trim();
        if (details) selectConsultation(`Other — ${details}`, '', serviceConfig.Other.amount, false);
      });

      document.querySelectorAll('input[name="duration"]').forEach((input) => {
        input.addEventListener('change', () => updateConsultationPricing(true));
      });

      function closePaymentPopup() {
        paymentAmountPopup.hidden = true;
      }

      document.getElementById('payment-popup-close').addEventListener('click', closePaymentPopup);
      document.getElementById('payment-popup-continue').addEventListener('click', closePaymentPopup);
      paymentAmountPopup.addEventListener('click', (event) => {
        if (event.target === paymentAmountPopup) closePaymentPopup();
      });

      const savedConsultation = sessionStorage.getItem('selectedConsultation');
      const savedPayment = sessionStorage.getItem('selectedConsultationPayment');
      const savedAmount = sessionStorage.getItem('selectedConsultationAmount');
      const savedHourlyRate = sessionStorage.getItem('selectedConsultationHourlyRate');
      if (savedConsultation) {
        selectConsultation(savedConsultation, savedPayment || paymentLinks[savedConsultation] || '#', savedHourlyRate || savedAmount || serviceAmounts[savedConsultation], false);
      }
      updateDurationAmounts();

      bookingPay.addEventListener('click', (event) => {
        if (bookingPay.getAttribute('aria-disabled') === 'true') {
          event.preventDefault();
          activateTab('services');
        }
      });

      document.querySelector('[data-home]').addEventListener('click', () => {
        document.querySelector('.hero-section').classList.remove('hidden');
        document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.remove('active-panel'));
        document.querySelectorAll('.nav-tabs [data-tab]').forEach((tab) => tab.classList.remove('active-tab'));
        history.pushState({}, '', window.location.pathname + window.location.search);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
