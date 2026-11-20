(() => {
  const button = document.querySelector('.translate-toggle');
  const widget = document.querySelector('#google_translate_element');
  if (!button || !widget) return;

  let loading = false;
  let loaded = false;

  function showError() {
    const message = document.createElement('p');
    message.className = 'translate-error';
    message.setAttribute('role', 'alert');
    message.textContent = 'Translation is unavailable. Please try again.';
    widget.replaceChildren(message);
  }

  function loadTranslator() {
    if (loading || loaded) return;
    loading = true;
    widget.replaceChildren();

    window.googleTranslateElementInit = () => {
      try {
        new window.google.translate.TranslateElement(
          { pageLanguage: 'en', autoDisplay: false },
          widget.id
        );
        loaded = true;
      } catch (error) {
        console.error('Could not initialize Google Translate:', error);
        showError();
      } finally {
        loading = false;
      }
    };

    const script = document.createElement('script');
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.onerror = () => {
      loading = false;
      showError();
    };
    document.head.append(script);
  }

  function closeWidget() {
    widget.hidden = true;
    button.setAttribute('aria-expanded', 'false');
  }

  button.addEventListener('click', () => {
    const isOpen = button.getAttribute('aria-expanded') === 'true';
    widget.hidden = isOpen;
    button.setAttribute('aria-expanded', String(!isOpen));
    if (!isOpen) loadTranslator();
  });

  document.addEventListener('click', event => {
    if (!widget.contains(event.target) && !button.contains(event.target)) closeWidget();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeWidget();
  });
})();
