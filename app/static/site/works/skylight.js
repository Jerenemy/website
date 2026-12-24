// "Send to your Mac": on a touch device that can share, the App Store link goes through the share
// sheet (AirDrop, a message, notes). Everywhere else the button stays hidden.
(function () {
  'use strict';
  var button = document.querySelector('[data-share]');
  if (!button || !navigator.share || !matchMedia('(pointer: coarse)').matches) return;
  button.hidden = false;
  button.addEventListener('click', function () {
    navigator.share({ title: 'Skylight for Mac', url: button.dataset.share }).catch(function () { /* closed without sharing */ });
  });
})();
