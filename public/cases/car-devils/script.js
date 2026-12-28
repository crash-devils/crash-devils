(() => {
  const box = document.querySelector('.lightbox');
  if (!box || typeof box.showModal !== 'function') return;
  const image = box.querySelector('img');
  const caption = box.querySelector('figcaption');
  let trigger = null;
  document.querySelectorAll('.image-zoom').forEach(button => {
    button.addEventListener('click', () => {
      trigger = button;
      image.src = button.dataset.image;
      image.alt = button.querySelector('img').alt;
      caption.textContent = button.dataset.caption;
      box.showModal();
    });
  });
  box.querySelector('.lightbox-close').addEventListener('click', () => box.close());
  box.addEventListener('click', event => { if (event.target === box) box.close(); });
  box.addEventListener('close', () => {
    image.removeAttribute('src');
    trigger?.focus();
  });
})();
