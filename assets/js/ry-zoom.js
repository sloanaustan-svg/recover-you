/* ry-zoom — open a full-size view of a diagram.
 *
 * Split panels show diagrams with background-size: contain, so nothing is
 * ever cropped. But a diagram scaled into half a column can still have
 * labels too small to read, so anything marked [data-ry-zoom] gets an
 * expand affordance that opens the source file at full size.
 *
 * Uses one delegated listener and one lazily-built <dialog>: no per-image
 * markup, no dependency, and if the script never loads the page is simply
 * a page without a zoom button rather than a page with a dead one.
 */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!root.classList.contains('ry-js')) return;          // same gate as ry-reveal
  if (!window.HTMLDialogElement) return;                  // no <dialog>, no button

  var triggers = document.querySelectorAll('[data-ry-zoom]');
  if (!triggers.length) return;

  var standardDialog, detailDialog;

  function build(detailed) {
    var dlg = document.createElement('dialog');
    dlg.className = 'ry-zoom-dialog';
    dlg.innerHTML =
      '<button type="button" class="ry-zoom-close" aria-label="Close">&times;</button>' +
      '<img alt="">';
    if (detailed) {
      dlg.classList.add('ry-zoom-detail');
      var bar = document.createElement('div');
      bar.className = 'ry-zoom-bar';
      bar.innerHTML = '<span></span><button type="button" class="ry-zoom-size">Zoom in</button>';
      bar.appendChild(dlg.querySelector('.ry-zoom-close'));
      var view = document.createElement('div');
      view.className = 'ry-zoom-view';
      view.tabIndex = 0;
      view.setAttribute('role', 'region');
      view.setAttribute('aria-label', 'Illustration');
      var image = dlg.querySelector('img');
      view.appendChild(image);
      dlg.append(bar, view);
      var size = bar.querySelector('.ry-zoom-size');
      size.addEventListener('click', function () { toggleSize(dlg); });
      image.addEventListener('click', function (e) { toggleSize(dlg, e); });
      // Keep swipes inside the viewer from opening the site's side menu.
      dlg.addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });
      dlg.addEventListener('close', function () {
        dlg.classList.remove('is-zoomed');
        size.textContent = 'Zoom in';
      });
    }
    document.body.appendChild(dlg);

    dlg.querySelector('.ry-zoom-close')
       .addEventListener('click', function () { dlg.close(); });

    // click outside the picture closes, the way a lightbox is expected to
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) dlg.close();
    });
    return dlg;
  }

  // Centre a tap, or start at the top left for the reading controls.
  // Native scrolling handles touch panning, scrollbars and arrow keys.
  function toggleSize(dialog, event) {
    var view = dialog.querySelector('.ry-zoom-view');
    var image = view.querySelector('img');
    var rect = event && event.currentTarget.getBoundingClientRect();
    var x = rect ? (event.clientX - rect.left) / rect.width : 0;
    var y = rect ? (event.clientY - rect.top) / rect.height : 0;
    var zoomed = dialog.classList.toggle('is-zoomed');
    dialog.querySelector('.ry-zoom-size').textContent = zoomed ? 'Fit image' : 'Zoom in';
    view.scrollLeft = zoomed ? x * image.clientWidth - view.clientWidth / 2 : 0;
    view.scrollTop = zoomed ? y * image.clientHeight - view.clientHeight / 2 : 0;
  }

  Array.prototype.forEach.call(triggers, function (el) {
    // the affordance itself is injected, so it cannot appear without its handler
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ry-zoom-btn';
    // the label is per-image: a labelled framework diagram is not
    // "an image" to the reader, it is the thing the section is about
    var label = el.getAttribute('data-ry-zoom-label') || 'View full image';
    btn.innerHTML = '<span aria-hidden="true">&#9713;</span> ' + label;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-haspopup', 'dialog');
    el.appendChild(btn);

    var title = el.getAttribute('data-ry-zoom-detail');
    var preview = el.querySelector('img');
    function openImage(event) {
      var d;
      if (title) {
        if (!detailDialog) detailDialog = build(true);
        d = detailDialog;
        d.setAttribute('aria-label', title);
        d.querySelector('.ry-zoom-bar span').textContent = title;
      } else {
        if (!standardDialog) standardDialog = build(false);
        d = standardDialog;
      }
      var img = d.querySelector('img');
      img.src = el.getAttribute('data-ry-zoom');
      img.alt = el.getAttribute('data-ry-zoom-alt') || (preview && preview.alt) || '';
      d.showModal();
      if (event.currentTarget === preview) {
        toggleSize(d, event);
      } else if (title && Math.min(d.clientWidth, d.clientHeight) < 700) {
        // Fitting the whole image on a phone barely enlarges the preview.
        toggleSize(d);
      }
    }
    btn.addEventListener('click', openImage);
    if (title && preview) preview.addEventListener('click', openImage);
  });
})();
