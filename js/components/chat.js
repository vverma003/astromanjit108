const chatWidget = document.querySelector('.chat-widget');
      const chatLauncher = document.querySelector('.chat-launcher');
      const chatPanel = document.querySelector('.chat-panel');
      const chatClose = document.querySelector('.chat-close');

      chatLauncher.addEventListener('click', () => {
        chatLauncher.setAttribute('aria-expanded', 'true');
        chatPanel.hidden = false;
        chatLauncher.hidden = true;
        document.querySelector('#chat-name').focus();
      });

      chatClose.addEventListener('click', () => {
        chatPanel.hidden = true;
        chatLauncher.hidden = false;
        chatLauncher.setAttribute('aria-expanded', 'false');
        chatLauncher.focus();
      });

      chatPanel.addEventListener('click', (event) => {
        if (event.target === chatPanel) {
          chatClose.click();
        }
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !chatPanel.hidden) chatClose.click();
      });

      const chatForm = document.querySelector('.chat-form');
      const chatStatus = document.querySelector('.chat-form-status');
      const chatSend = document.querySelector('.chat-send');

      chatForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        chatSend.disabled = true;
        chatSend.textContent = 'Sending...';
        chatStatus.textContent = '';

        try {
          const formData = new FormData(chatForm);
          if (String(formData.get('_gotcha') || '').trim()) {
            chatForm.reset();
            chatStatus.textContent = 'Thank you! Your message has been sent.';
            return;
          }

          const payload = new URLSearchParams({
            action: 'chat',
            name: String(formData.get('name') || '').trim(),
            contact: String(formData.get('contact') || '').trim(),
            message: String(formData.get('message') || '').trim()
          });

          await fetch(chatForm.action, {
            method: 'POST',
            mode: 'no-cors',
            body: payload
          });

          chatForm.reset();
          chatStatus.textContent = 'Thank you! Your message has been sent.';
        } catch (error) {
          chatStatus.textContent = error.message || 'Unable to send your message. Please try again.';
        } finally {
          chatSend.disabled = false;
          chatSend.textContent = 'Send Message';
        }
      });
