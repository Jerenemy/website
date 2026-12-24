// The page's code is a container: a scan sends it out, the next one brings it back.
const head = document.querySelector('.head'), code = head.querySelector('.head__form');
const button = head.querySelector('.scan'), say = head.querySelector('.scan__say');
const beam = document.createElement('span');
beam.className = 'beam';
code.after(beam);

function scan() { head.classList.add('is-scanning'); }   // a second tap during a scan changes nothing
beam.addEventListener('animationend', () => {
  const out = head.classList.toggle('is-out');
  head.classList.remove('is-scanning');
  say.textContent = out ? say.dataset.out : say.dataset.back;
  button.firstElementChild.textContent = out ? 'Return it' : 'Check it out';
  button.classList.toggle('open--back', out);
});
button.addEventListener('click', scan);
code.addEventListener('click', scan);
