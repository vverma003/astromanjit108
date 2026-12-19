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
