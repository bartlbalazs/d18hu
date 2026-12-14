// Progressive enhancement only: without JS the Menü popover still opens and closes natively.

const menu = document.getElementById('fomenu');

if (menu && 'showPopover' in HTMLElement.prototype) {
  const isOpen = () => menu.matches(':popover-open');

  // A link to a part of the same page only scrolls it, so close the panel that would otherwise cover it.
  menu.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a') && isOpen()) menu.hidePopover();
  });

  // From 940px the panel is the inline row; don't leave it stuck open in the top layer.
  window.matchMedia('(min-width: 940px)').addEventListener('change', () => {
    if (isOpen()) menu.hidePopover();
  });
}
