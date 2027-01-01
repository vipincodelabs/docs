
// Demo controls: loading the frame again replays its animation.
for (const demo of document.querySelectorAll('.demo')) {
  const frame = demo.querySelector('iframe');
  demo.querySelector('button').addEventListener('click', () => {
    const next = frame.cloneNode();
    demo.querySelector('iframe').replaceWith(next);
  });
}
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const box = document.querySelector('.motion-warning');
  if (box) box.hidden = false;
}
// On a phone, start with the chapter list closed.
if (matchMedia('(max-width: 680px)').matches) document.querySelector('.sidebar details')?.removeAttribute('open');
