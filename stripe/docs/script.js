// Copy buttons
for (const button of document.querySelectorAll('figure.code button')) {
  button.onclick = async () => {
    const code = button.closest('figure').querySelector('code').textContent;
    try {
      await navigator.clipboard.writeText(code);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Select and press Ctrl+C';
    }
    setTimeout(() => (button.textContent = 'Copy'), 1500);
  };
}

// Menu on small screens
const nav = document.querySelector('nav');
nav.dataset.js = '';
nav.querySelector('button').onclick = () => nav.classList.toggle('open');

// Webhook demo (webhooks page)
const demo = document.querySelector('#hook-demo');
if (demo) {
  const log = demo.querySelector('ol');
  const done = new Set();
  let count = 0;
  let last = null;

  const show = (text) => {
    const li = document.createElement('li');
    li.textContent = text;
    log.append(li);
  };
  const receive = (id) => {
    if (done.has(id)) return show(`${id}: seen before. Skip it. Reply 200.`);
    done.add(id);
    show(`${id}: signature OK, new event. Mark order paid. Reply 200.`);
  };

  demo.querySelector('#send').onclick = () => receive((last = `evt_${++count}`));
  demo.querySelector('#again').onclick = () =>
    last ? receive(last) : show('Send a new event first.');
  demo.querySelector('#fake').onclick = () =>
    show('Fake event: signature is wrong. Do nothing. Reply 400.');
  demo.querySelector('#clear').onclick = () => log.replaceChildren();
}

// Money split demo (Connect page)
const split = document.querySelector('#split-demo');
if (split) {
  const field = (id) => split.querySelector(id);
  const draw = () => {
    const price = Math.max(1, Number(field('#price').value) || 0);
    const percent = Math.min(80, Math.max(0, Number(field('#fee').value) || 0));
    const direct = field('#type').value === 'direct';
    const stripeFee = Math.min(price, Math.round(price * 2.9 + 30) / 100);
    const appFee = Math.round(price * percent) / 100;
    const seller = direct ? price - appFee - stripeFee : price - appFee;
    const platform = direct ? appFee : appFee - stripeFee;
    const money = (n) => (n < 0 ? '-$' : '$') + Math.abs(n).toFixed(2);

    const parts = [Math.max(0, seller), Math.max(0, platform), stripeFee];
    split.querySelectorAll('.split i').forEach((bar, i) => (bar.style.flex = `${parts[i]} 0 0`));
    field('#s-seller').textContent = money(seller);
    field('#s-platform').textContent = money(platform);
    field('#s-stripe').textContent = money(stripeFee);
    field('#split-note').textContent =
      platform < 0 ? 'You lose money here. Your fee is smaller than the Stripe fee.'
      : seller < 0 ? 'The seller loses money here. The fees are bigger than the price.'
      : '';
  };
  split.addEventListener('input', draw);
  draw();
}
