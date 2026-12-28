'use strict';
// Google tag se aktivira tek uz sopstveni ID i saglasnost korisnika.
const GA_ID = '';
const lokalno = location.protocol === 'file:' ||
  ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
function dogadjaj(naziv, podaci) {
  gtag('event', naziv, podaci);
}
if (!lokalno && /^G-[A-Z0-9]+$/.test(GA_ID) &&
    localStorage.getItem('saglasnost_za_analitiku') === 'da') {
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.append(tag);
  gtag('js', new Date());
  gtag('config', GA_ID, { send_page_view: false });
}
dogadjaj('page_view', { page_title: document.title });
for (const kartica of document.querySelectorAll('[data-champ]')) {
  kartica.addEventListener('click', () => {
    dogadjaj('izbor_sampiona', { sampion: kartica.dataset.champ });
  });
}
for (const stavka of document.querySelectorAll('details')) {
  stavka.addEventListener('toggle', () => {
    if (stavka.open) dogadjaj('pregled_uloge', {
      uloga: stavka.querySelector('summary').textContent
    });
  });
}

// Pri otvaranju ZIP kopije ne deli se adresa sa korisnikovog računara.
const fb = document.querySelector('#facebook');
const x = document.querySelector('#twitter');
if (fb && x) {
  const url = encodeURIComponent(location.origin + location.pathname);
  const naslov = encodeURIComponent(document.title);
  const mreze = [
    [fb, 'Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + url],
    [x, 'X', 'https://twitter.com/intent/tweet?text=' + naslov + '&url=' + url]
  ];
  for (const [link, mreza, adresa] of mreze) {
    link.href = lokalno ? '#shareinfo' : adresa;
    link.addEventListener('click', (e) => {
      if (lokalno) {
        e.preventDefault();
        document.querySelector('#shareinfo').textContent =
          'Deljenje na mreži ' + mreza + ' dostupno je kada vodič dobije javnu adresu.';
      }
      dogadjaj('klik_deljenje', { mreza: mreza, lokalno: lokalno });
    });
  }
}
const forma = document.querySelector('#pitanje');
if (forma) {
  forma.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(forma);
    const info = document.querySelector('#info');
    const naslov = 'LoL vodič – ' + f.get('tema');
    const tekst = [f.get('ime').trim(), f.get('email'), '', f.get('opis').trim()].join('\r\n');
    if (!f.get('ime').trim() || !f.get('opis').trim()) {
      info.textContent = 'Upiši ime i pitanje.'; return;
    }
    if (e.submitter?.value === 'save') {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([naslov, '\r\n', tekst], {type:'text/plain;charset=utf-8'}));
      link.download = 'LoL-pitanje.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1500);
      info.textContent = 'Nacrt je pripremljen za preuzimanje. Poruka nije poslata.';
    } else {
      info.textContent = 'Unesi primaoca u aplikaciji za e-poštu. Ako se aplikacija ne otvori, sačuvaj nacrt.';
      location.href = 'mailto:?subject=' + encodeURIComponent(naslov) + '&body=' + encodeURIComponent(tekst);
    }
  });
}
