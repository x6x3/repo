for (const but of document.querySelectorAll('[data-copy]')) {
  const word = but.querySelector('span');
  but.onclick = async () => {
    try {
      await navigator.clipboard.writeText(but.dataset.copy);
      word.textContent = 'Copied';
    } catch {
      word.textContent = 'Could not copy';
    }
    setTimeout(() => (word.textContent = 'Copy'), 1600);
  };
}
