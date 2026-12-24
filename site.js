for (const but of document.querySelectorAll('[data-copy]')) {
  but.hidden = false;
  but.onclick = async () => {
    try {
      await navigator.clipboard.writeText(but.dataset.copy);
      but.textContent = 'Copied';
    } catch {
      but.textContent = 'Could not copy';
    }
    setTimeout(() => (but.textContent = 'Copy'), 1600);
  };
}
