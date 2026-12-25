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
          const payload = Object.fromEntries(
            Array.from(formData.entries()).map(([key, value]) => [key, String(value)])
          );

          const response = await fetch(chatForm.action, {
            method: 'POST',
            body: JSON.stringify(payload),
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json'
            }
          });

          if (!response.ok) {
            const result = await response.json().catch(() => null);
            throw new Error(result?.errors?.map((error) => error.message).join(', ') || 'Unable to send your message.');
          }

          chatForm.reset();
          chatStatus.textContent = 'Thank you! Your message has been sent.';
        } catch (error) {
          chatStatus.textContent = error.message || 'Unable to send your message. Please try again.';
        } finally {
          chatSend.disabled = false;
          chatSend.textContent = 'Send Message';
        }
      });
