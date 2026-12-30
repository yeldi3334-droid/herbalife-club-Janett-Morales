/* Preferencias de cookies: el mapa de Google solo se carga con permiso */
(function () {
  const CLAVE = 'consentimiento_cookies';
  let actual = null;
  try { actual = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) {}

  const caja = document.createElement('div');
  caja.className = 'panel-cookies';
  caja.setAttribute('role', 'dialog');
  caja.setAttribute('aria-label', 'Preferencias de cookies');
  caja.innerHTML = `
    <p>Lo necesario para que el sitio funcione está siempre activo. El mapa de Google puede usar cookies y solo se carga si lo permites.
       <a href="aviso-de-privacidad.html#cookies">Más información</a></p>
    <div data-opciones hidden>
      <p><label class="casilla"><input type="checkbox" checked disabled> Necesarias (siempre activas)</label></p>
      <p><label class="casilla"><input type="checkbox" name="mapa"> Mapa de Google (terceros)</label></p>
    </div>
    <div data-basicas>
      <button type="button" class="btn-detalle" data-a="todas">Aceptar todas</button>
      <button type="button" class="btn-detalle" data-a="ninguna">Rechazar opcionales</button>
      <button type="button" class="btn-detalle" data-a="config">Configurar</button>
    </div>
    <div data-config hidden>
      <button type="button" class="btn-detalle" data-a="guardar">Guardar preferencias</button>
      <button type="button" class="btn-detalle" data-a="cerrar">Cerrar</button>
    </div>`;

  const $ = s => caja.querySelector(s);

  // Si ya estamos en el aviso de privacidad, el ancla apunta a esta misma página.
  if (/aviso-de-privacidad\.html$/.test(location.pathname)) {
    $('a').setAttribute('href', '#cookies');
  }

  function aplicar() {
    const permitido = !!(actual && actual.mapa);
    document.querySelectorAll('iframe[data-src]').forEach(f => {
      if (!permitido) {
        // Sustituir el iframe asegura que se descargue el documento ya cargado.
        if (f.hasAttribute('src')) {
          const limpio = f.cloneNode(false);
          limpio.removeAttribute('src');
          limpio.hidden = true;
          f.replaceWith(limpio);
        } else {
          f.hidden = true;
        }
      } else {
        f.hidden = false;
        if (f.getAttribute('src') !== f.dataset.src) f.src = f.dataset.src;
      }
    });
    document.querySelectorAll('.aviso-mapa').forEach(p => p.hidden = permitido);
  }

  function cerrar() {
    caja.hidden = true;
    $('[data-opciones]').hidden = true;
    $('[data-basicas]').hidden = false;
    $('[data-config]').hidden = true;
  }

  function guardar(mapa) {
    actual = { mapa, fecha: new Date().toISOString() };
    try { localStorage.setItem(CLAVE, JSON.stringify(actual)); } catch (e) {}
    cerrar();
    aplicar();
  }

  function configurar() {
    caja.hidden = false;
    $('[data-opciones]').hidden = false;
    $('[data-basicas]').hidden = true;
    $('[data-config]').hidden = false;
    $('[name="mapa"]').checked = !!(actual && actual.mapa);
    $('[name="mapa"]').focus();
  }

  caja.addEventListener('click', e => {
    const boton = e.target.closest('[data-a]');
    if (!boton || !caja.contains(boton)) return;
    const a = boton.dataset.a;
    if (a === 'todas') guardar(true);
    if (a === 'ninguna') guardar(false);
    if (a === 'config') configurar();
    if (a === 'guardar') guardar($('[name="mapa"]').checked);
    if (a === 'cerrar') cerrar();
  });

  document.body.appendChild(caja);
  if (actual) caja.hidden = true;
  aplicar();
  window.abrirCookies = configurar;
})();
