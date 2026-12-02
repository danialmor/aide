/* AIDE · Template bridge (loaded at the end of every template page).
   1) Fits the template into the AIDE tab: transparent page, full width, AIDE font (Theme project: Vazirmatn).
   2) Translates the template's Spanish interface to Persian, live (MutationObserver), including generated dates.
   Data connections to the AIDE calendar come in a later step. */
(function () {
  'use strict';
  var root = document.documentElement;
  /* ---------- 1. fit into AIDE ---------- */
  var lk = document.createElement('link'); lk.rel = 'stylesheet';
  lk.href = 'https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;600;700;800&display=swap';
  document.head.appendChild(lk);
  var st = document.createElement('style');
  st.textContent = 'html,body{background:transparent!important;min-height:0!important}' +
    'body{margin:0!important}' +
    'code,kbd,pre,.mono,[class*=mono]{font-family:ui-monospace,Menlo,monospace!important}' +
    '.aide-wide{max-width:none!important;width:100%!important;margin-left:0!important;margin-right:0!important}' +
    '.aide-stage::before,.aide-stage::after{background:none!important;opacity:0!important}.aide-stage{background:transparent!important;box-shadow:none!important;padding:0!important;min-height:0!important;height:auto!important}';
  document.head.appendChild(st);
  function fit() {
    var vw = innerWidth;
    // top-level wrappers that paint a full-page backdrop become transparent; centred content boxes get the full width
    // every page-wide backdrop layer (any depth) becomes transparent, so the AIDE page background shows through;
    // the template's own cards (narrower than the page) keep their colours
    var lum = function (str) { var m = /rgba?\(([^)]+)\)/.exec(str || ''); if (!m) return null; var c = m[1].split(/[ ,\/]+/).map(parseFloat); if (c.length > 3 && c[3] < .35) return null; return (.2126 * c[0] + .7152 * c[1] + .0722 * c[2]) / 255 };
    [].forEach.call(document.querySelectorAll('body *'), function (el) {
      if (/^(SCRIPT|STYLE|LINK|TEMPLATE|svg|path|CANVAS|IMG|BUTTON|INPUT)$/i.test(el.tagName) || el.closest('svg') || el.closest('.aide-card')) return;
      var r = el.getBoundingClientRect(), cs = getComputedStyle(el), abs = cs.position === 'fixed' || cs.position === 'absolute';
      // decorative glows/blobs behind the content
      if (abs && !el.textContent.trim() && !el.querySelector('button,input,svg,canvas,img') && r.width >= vw * .25 && (cs.backgroundImage !== 'none' || cs.filter !== 'none')) { el.style.setProperty('display', 'none', 'important'); return }
      if (r.width < vw * .9 || abs) return;
      var painted = cs.backgroundImage !== 'none' || !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor);
      if (!painted) return;
      var rad = parseFloat(cs.borderTopLeftRadius) || 0;
      if (rad >= 8) { el.classList.add('aide-card'); return }                    // the template's own card: keep it
      var L = lum(cs.backgroundColor); if (L == null) { var g = /rgba?\([^)]+\)/.exec(cs.backgroundImage); L = g ? lum(g[0]) : 1 }
      if (L > .5) el.classList.add('aide-stage');                                // light backdrop: let the AIDE background show
      else { darkStage = true; el.classList.add('aide-card'); el.style.setProperty('border-radius', '22px', 'important'); el.style.setProperty('overflow', 'hidden', 'important') } // dark backdrop is part of the design: keep it as a rounded card
    });
    var q = document.querySelectorAll('body > *, body > * > *, body > * > * > *');
    [].forEach.call(q, function (el) {
      if (/^(SCRIPT|STYLE|svg|SVG|BUTTON|INPUT|IMG|CANVAS)$/.test(el.tagName)) return;
      var mw = parseFloat(getComputedStyle(el).maxWidth);
      if (mw >= 600 && mw <= 1300) el.classList.add('aide-wide');
    });
    layout();
  }
  /* The template's main card fills the tab (width and height); dark cards are shown in negative so they match the light site. */
  var laidOut = false, darkStage = false;
  function layout() {
    if (laidOut) return; laidOut = true;
    /* One standard for every template (same spacing as the Repeats tab):
       12px from the menu and from the page edges, the template's own frame and shadow fully visible,
       and the template centred vertically in the page. */
    var vw = innerWidth, vh = innerHeight, best = null, bestA = 0;
    [].forEach.call(document.querySelectorAll('body *'), function (el) {
      if (el.closest('svg') || /^(SCRIPT|STYLE|BUTTON|INPUT|IMG|CANVAS|LABEL|A)$/.test(el.tagName)) return;
      var cs = getComputedStyle(el); if (cs.position === 'fixed' || cs.position === 'absolute' || cs.display === 'none') return;
      var painted = cs.backgroundImage !== 'none' || !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor);
      var framed = (parseFloat(cs.borderTopLeftRadius) || 0) >= 8 || el.classList.contains('aide-card');
      if (!painted || !framed) return;
      var r = el.getBoundingClientRect(), A = r.width * r.height;
      if (A > bestA && r.width >= vw * .4 && r.height >= vh * .3) { best = el; bestA = A }
    });
    /* Roadmap-tab standard: 26px from the menu, about 32px from the right edge, 24px top and bottom;
       the main card grows to fill the page height; with no card the template is centred. */
    var SMALL = ['rueda','puntual','esfera','convite','estadia','turno'];
    if (SMALL.indexOf(location.pathname.split('/').slice(-2)[0]) >= 0) best = null;
    var css = 'html,body{height:auto!important;min-height:100%!important;overflow-x:hidden!important}' +
      'body{min-height:100vh!important;display:flex!important;flex-direction:column!important;justify-content:flex-start!important;align-items:stretch!important;padding-block:24px!important;padding-inline-start:26px!important;padding-inline-end:14px!important;margin:0!important;box-sizing:border-box!important}';
    if (best) {
      for (var p = best.parentElement; p && p !== document.body; p = p.parentElement) p.classList.add('aide-chain');
      var inner = [].filter.call(best.querySelectorAll('*'), function (c) { var cs = getComputedStyle(c), r = c.getBoundingClientRect(), R = best.getBoundingClientRect(); return (parseFloat(cs.borderTopLeftRadius) || 0) >= 8 && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor) && r.width > R.width * .85 && r.height > R.height * .7 })[0];
      if (inner) { best.style.setProperty('background', 'transparent', 'important'); best.style.setProperty('box-shadow', 'none', 'important'); best.style.setProperty('border-color', 'transparent', 'important'); best.style.setProperty('padding', '0', 'important') }
      best.classList.add('aide-main');
      css += '.aide-chain{width:100%!important;max-width:none!important;min-height:0!important;height:auto!important;margin:0!important;padding-left:0!important;padding-right:0!important;padding-top:0!important;padding-bottom:0!important;box-sizing:border-box!important;flex:0 0 auto!important;overflow:visible!important;background:transparent!important;box-shadow:none!important;border:0!important;border-radius:0!important;filter:none!important}' +
        '.aide-main{width:100%!important;max-width:none!important;min-width:0!important;overflow:visible!important;margin-left:0!important;margin-right:0!important;box-sizing:border-box!important;flex:0 0 auto!important}';
      /* one card look for every template: the site's card radius, border, shadow and surface colour */
      var cardR = '24px', cardS = '0 1px 0 rgba(255,255,255,.9) inset, 0 18px 40px -24px rgba(0,0,0,.25)', cardB = '1px solid rgba(0,0,0,.08)', cardBg = '';
      try { var pc = parent.document.querySelector('.card, .main .panel, .page .card'); var pd = parent.getComputedStyle(parent.document.documentElement);
        if (pc) { var q = parent.getComputedStyle(pc); cardR = q.borderTopLeftRadius || cardR; if (q.boxShadow && q.boxShadow !== 'none') cardS = q.boxShadow; if (q.borderTopStyle !== 'none') cardB = q.borderTopWidth + ' ' + q.borderTopStyle + ' ' + q.borderTopColor }
        cardBg = pd.getPropertyValue('--t-surface').trim() } catch (e) { }
      css += '.aide-main{border-radius:' + cardR + '!important;box-shadow:' + cardS + '!important;border:' + cardB + '!important;' + (cardBg ? 'background:' + cardBg + '!important;' : '') + 'overflow:hidden!important}' +
        '.aide-main::before,.aide-main::after{box-shadow:none!important}';
      setTimeout(function () { // fill the remaining height with the main card
        var extra = document.body.scrollHeight - best.getBoundingClientRect().height, h = innerHeight - extra;
        if (h > best.getBoundingClientRect().height) best.style.setProperty('min-height', Math.floor(h) + 'px', 'important');
      }, 60);
    } else {
      css += 'body{justify-content:center!important;align-items:center!important}';
      [].forEach.call(document.querySelectorAll('body *'), function (el) { var cs = getComputedStyle(el), r = el.getBoundingClientRect();
        if (!el.closest('svg') && (parseFloat(cs.borderTopLeftRadius) || 0) < 8 && r.width >= innerWidth * .3 && r.height >= 60 && !el.querySelector('canvas,img,button')) { el.style.setProperty('background', 'transparent', 'important'); el.style.setProperty('box-shadow', 'none', 'important') } });
    }
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  }

  /* ---------- 2. Persian ---------- */
  var P_FA = {
    // whole strings (UI)
    'Entrada libre':'ورود آزاد','Inauguración':'افتتاحیه','exposición de pintura y grabado':'نمایشگاه نقاشی و چاپ','Paisajes en tinta':'منظره‌های جوهری',
    'Una noche con brindis de apertura y visita guiada a la colección, en la sala principal.':'شبی با پذیرایی افتتاحیه و بازدید همراه راهنما از مجموعه، در سالن اصلی.',
    'Mi hora':'ساعت من','allí':'آنجا','aquí':'اینجا','Lugar':'مکان','Sala de exposiciones':'سالن نمایشگاه','planta baja, entrada por el patio':'طبقه همکف، ورود از حیاط',
    'Plazas':'ظرفیت','Quedan':'باقی‌مانده','Aviso al asistir':'یادآوری هنگام حضور','Asistiré':'شرکت می‌کنم','Asistirás':'شرکت می‌کنید','Añadir al calendario':'افزودن به تقویم',
    'En tu calendario':'در تقویم شما','Descargar archivo .ics':'دریافت فایل ‎.ics','Vale para cualquier calendario':'برای هر تقویمی','Copiar enlace':'کپی پیوند',
    'Para pegarlo donde quieras':'برای چسباندن در هر جا','Copiar como texto':'کپی به‌صورت متن','Título, día, hora y lugar':'عنوان، روز، ساعت و مکان',
    'Recordatorio':'یادآور','Cuándo avisarte':'چه زمانی خبر بدهیم','Cómo añadirlo':'چطور اضافه شود',
    'Trabajo':'کار','Personal':'شخصی','Bienestar':'سلامتی','Estudio':'مطالعه','Año':'سال','Mes':'ماه','Semana':'هفته','Día':'روز','Hoy':'امروز','hoy':'امروز',
    'Rueda o pellizco':'چرخ یا دو انگشت','para acercar o alejar':'برای بزرگ‌نمایی یا کوچک‌نمایی','pulsa un punto para bajar a ese día':'یک نقطه را بزنید تا به آن روز بروید',
    'Calendario':'تقویم','Escala de tiempo':'مقیاس زمان','Anterior':'قبلی','Siguiente':'بعدی',
    'minutos':'دقیقه','Listo para empezar':'آماده‌ی شروع','Qué quieres recordar':'چه چیزی یادت بیاید','Minutos':'دقیقه','Segundos':'ثانیه',
    'Arrastra el dial · rueda para afinar · Esc reinicia':'صفحه را بچرخانید · چرخ برای تنظیم دقیق · Esc برای شروع دوباره',
    'Sacar el pan del horno':'بیرون آوردن نان از فر','¡Se acabó el tiempo!':'زمان تمام شد!','Temporizador de dial':'زمان‌سنج گرد','Tiempo restante':'زمان باقی‌مانده',
    'Tiempos habituales':'زمان‌های رایج','Un minuto menos':'یک دقیقه کمتر','Un minuto más':'یک دقیقه بیشتر','Reiniciar (Esc)':'از نو (Esc)','Iniciar':'شروع',
    'Llegada':'رفت','Salida':'برگشت','Agrega fecha':'افزودن تاریخ','Atajos':'میان‌برها','Este fin de semana':'این آخر هفته','Próximos 7 días':'7 روز آینده',
    'Próximos 14 días':'14 روز آینده','Este mes':'این ماه','Elige el día de llegada':'روز رفت را انتخاب کنید','Elige el día de salida':'روز برگشت را انتخاب کنید',
    'Borrar':'پاک کردن','Aplicar':'اعمال','Elegir llegada y salida':'انتخاب رفت و برگشت','Mes anterior':'ماه قبل','Mes siguiente':'ماه بعد','Re Pág':'PgUp','Av Pág':'PgDn',
    'Horario de atención':'ساعات پاسخ‌گویی','Disponibilidad semanal':'حضور هفتگی','semanales':'در هفته','En palabras':'به زبان ساده','Pintar':'رنگ‌کردن',
    'Mayús':'Shift','borra mientras arrastras':'هنگام کشیدن پاک می‌کند','Copiar a los demás días':'کپی به روزهای دیگر','Deshacer':'واگرد','Vaciar semana':'خالی کردن هفته',
    'Arrastra para pintar':'برای رنگ‌کردن بکشید','Estira el borde de una franja':'لبه‌ی یک بازه را بکشید','Espacio':'Space','pinta con teclado':'رنگ‌کردن با صفحه‌کلید',
    'Herramienta de la rejilla':'ابزار جدول','Rejilla de disponibilidad':'جدول حضور',
    'Producto · segundo trimestre':'محصول · فصل دوم','Hoja de ruta':'نقشه‌ی راه','Trimestre':'فصل','Diseño':'طراحی','Desarrollo':'توسعه','Contenido':'محتوا','Lanzamiento':'عرضه',
    'Hitos':'نقاط عطف','Investigación':'پژوهش','Prototipo':'نمونه‌ی اولیه','Sistema visual':'سیستم بصری','Base técnica':'زیرساخت فنی','Interfaz':'رابط کاربری','Pagos':'پرداخت‌ها',
    'Guía de voz':'راهنمای لحن','Textos de ayuda':'متن‌های راهنما','Plan de salida':'برنامه‌ی عرضه','Pruebas':'آزمون‌ها','Guía publicada':'راهنما منتشر شد',
    'Prototipo listo':'نمونه‌ی اولیه آماده','Beta cerrada':'بتای بسته','Salida pública':'عرضه‌ی عمومی','Avance':'پیشرفت','Completar':'تکمیل',
    'Arrastra una barra o sus asas · cambia entre Mes y Trimestre':'نوار یا دسته‌هایش را بکشید · بین ماه و فصل جابه‌جا شوید',
    'Arrastra una barra o estira sus asas · cambia a «Mes» · flechas mueven, Mayús + flechas estiran, +/− el avance':'نوار را بکشید یا دسته‌هایش را بکشید · به «ماه» بروید · کلیدهای جهت جابه‌جا می‌کنند، Shift + جهت کش می‌دهد، +/− پیشرفت',
    'Escala del tiempo':'مقیاس زمان','Eventos':'رویدادها','Carriles':'ردیف‌ها','Solapes':'هم‌پوشانی‌ها','Reiniciar':'از نو','Región':'منطقه','vía Intl.Locale':'از Intl.Locale',
    'Obra':'کارگاه','Taller':'کارگاه آموزشی','Gestión':'مدیریت','Plazo':'مهلت','Comprobar altos y regiones':'بررسی ارتفاع‌ها و مناطق',
    'Gibosa menguante':'کوژ کاهنده','Menguante':'کاهنده','Creciente':'فزاینده','Gibosa creciente':'کوژ فزاینده','Luna nueva':'ماه نو','Luna llena':'ماه کامل',
    'Mudanza de bodega':'جابه‌جایی انبار','Auditoría de calidad':'ممیزی کیفیت','Feria del taller':'نمایشگاه کارگاه','Inventario de otoño':'انبارگردانی پاییز','Reunión semanal':'جلسه‌ی هفتگی',
    'Entrega de planos':'تحویل نقشه‌ها','Reunión de obra':'جلسه‌ی کارگاه','Llamada con el taller':'تماس با کارگاه','Revisión de planos':'بازبینی نقشه‌ها','Montaje de la muestra':'نصب نمایشگاه',
    'Descarga de material':'تخلیه‌ی مصالح','Día del equipo':'روز تیم','Obra de la azotea':'کار پشت‌بام','Corte de luz programado':'قطعی برق برنامه‌ریزی‌شده','Visita técnica':'بازدید فنی',
    'Cierre de caja':'بستن صندوق','Control de calidad':'کنترل کیفیت','Revisión de existencias':'بررسی موجودی','Inauguración de la muestra':'افتتاح نمایشگاه','Curso de grabado':'دوره‌ی چاپ',
    'Inspección de obra':'بازرسی کارگاه','Pintura de fachada':'رنگ نما','Taller de acuarela':'کارگاه آبرنگ','Entrevista de ingreso':'مصاحبه‌ی استخدام','Cata de materiales':'بررسی نمونه مصالح',
    'Limpieza general':'نظافت کلی','Visita de proveedores':'بازدید تأمین‌کنندگان','Día sin reuniones':'روز بدون جلسه','Congreso del gremio':'همایش صنفی','Cierre trimestral':'بستن فصل',
    'Pago a proveedores':'پرداخت به تأمین‌کنندگان','Medidas del calendario':'اندازه‌های تقویم','Qué significa cada color':'معنی هر رنگ',
    'Arrastra una barra a otros días, estira su borde para cambiar la duración o pulsa un «+N más».':'یک نوار را به روزهای دیگر بکشید، لبه‌اش را برای تغییر مدت بکشید یا روی «+N بیشتر» بزنید.',
    'Visitas':'بازدیدها','Panel de tráfico · Estudio creativo':'پنل ترافیک · استودیوی خلاق','A medida':'دلخواه','Comparar con':'مقایسه با','Periodo anterior':'دوره‌ی قبل','Año pasado':'سال گذشته',
    'Actual':'فعلی','Sin comparar':'بدون مقایسه','Visitas por día':'بازدید روزانه','extender':'گسترش','Intro':'Enter','elegir':'انتخاب','Cancelar':'لغو','Periodo del panel':'دوره‌ی پنل',
    'Atajos de periodo':'میان‌برهای دوره','Meses anteriores':'ماه‌های قبل','Meses siguientes':'ماه‌های بعد','Calendario de dos meses':'تقویم دوماهه','Este trimestre':'این فصل',
    'Fijado':'تنظیم شد','Toca la píldora para fijar el tiempo':'برای تنظیم زمان روی دکمه بزنید','Temporizador':'زمان‌سنج',
    'Recordatorio que se repite':'یادآور تکرارشونده','Restablecer':'بازنشانی','Guardar':'ذخیره','Guardando…':'در حال ذخیره…','Guardado':'ذخیره شد','Diaria':'روزانه','Semanal':'هفتگی',
    'Mensual':'ماهانه','Anual':'سالانه','Se avisa estos días':'در این روزها یادآوری می‌شود','Omitir fines de semana':'آخر هفته‌ها نه','Días de la semana':'روزهای هفته','Entre semana':'روزهای کاری',
    'Fines de semana':'آخر هفته‌ها','Todos los días':'همه‌ی روزها','Cada':'هر','El día':'روز','El':'','primer':'اولین','Mes del año':'ماه سال','Hora del aviso':'ساعت یادآوری',
    'Arrastra las manecillas':'عقربه‌ها را بکشید','Se repite':'تکرار می‌شود','cada semana':'هر هفته','Próximas cinco':'پنج مورد بعدی','No hay fechas: marca al menos un día.':'تاریخی نیست: دست‌کم یک روز را انتخاب کنید.',
    'Expresión':'عبارت','Próximo aviso':'یادآوری بعدی','Nombre del recordatorio':'نام یادآور','Frecuencia':'تکرار','Cada cuántos meses':'هر چند ماه','Qué día del mes':'کدام روز ماه',
    'Día del mes':'روز ماه','Un día antes':'یک روز قبل','Un día después':'یک روز بعد','Qué semana del mes':'کدام هفته‌ی ماه','Qué día de la semana':'کدام روز هفته',
    'Reloj de la hora del aviso':'ساعت یادآوری','Mañana o tarde':'صبح یا عصر','Calendario de las próximas repeticiones':'تقویم تکرارهای بعدی','Copiar la expresión':'کپی عبارت',
    'Fecha de entrega':'تاریخ تحویل','Mañana':'فردا','mañana':'فردا','Fijar fecha':'ثبت تاریخ','Fecha elegida':'تاریخ انتخاب‌شده','Elegir la fecha':'انتخاب تاریخ',
    'Taller ':'کارگاه','Foco':'تمرکز','Cuerpo':'بدن','Social':'اجتماعی','Ideas':'ایده‌ها','Pausa':'استراحت','Nuevo':'جدید','Plan de la semana':'برنامه‌ی هفته','Revisión de ideas':'مرور ایده‌ها',
    'Almuerzo largo':'ناهار مفصل','Caminata corta':'پیاده‌روی کوتاه','Taller de cerámica':'کارگاه سفال','Sesión de foco':'جلسه‌ی تمرکز','Café y lectura':'قهوه و مطالعه','Clase de dibujo':'کلاس طراحی',
    'Pausa activa':'استراحت فعال','Cierre de semana':'جمع‌بندی هفته','Cena en casa':'شام در خانه','Mercado y plantas':'بازار و گیاهان','Tarde de lectura':'عصر مطالعه','Paseo largo':'پیاده‌روی طولانی',
    'Evento eliminado':'رویداد حذف شد','Arrastra un evento, estira su borde o dibuja sobre un hueco.':'رویداد را بکشید، لبه‌اش را بکشید یا روی جای خالی رسم کنید.','Calendario semanal':'تقویم هفتگی',
    'Mostrar u ocultar categorías':'نمایش یا پنهان کردن دسته‌ها','Nuevo evento':'رویداد جدید','Cambiar de semana':'تغییر هفته','Semana anterior':'هفته‌ی قبل','Semana siguiente':'هفته‌ی بعد',
    'Lee tus calendarios .ics y encuentra lo que choca':'تقویم‌های ‎.ics خود را بخوانید و تداخل‌ها را پیدا کنید','choques':'تداخل','Abrir .ics':'باز کردن ‎.ics','Exportar .ics unido':'خروجی ‎.ics یکپارچه',
    'Casa':'خانه','Caminata':'پیاده‌روی','Sincronía de equipo':'هماهنگی تیم','Revisión de diseño':'بازبینی طراحی','Revisión dental':'معاینه‌ی دندان','Planificación quincenal':'برنامه‌ریزی دوهفته‌ای',
    'Bloque de lectura (libre)':'زمان مطالعه (آزاد)','Clase de pilates':'کلاس پیلاتس','Demo con el cliente':'دمو با مشتری','Llamada con el proveedor':'تماس با تأمین‌کننده','Almuerzo en casa':'ناهار در خانه',
    'Revisar las facturas del hogar':'بررسی قبض‌های خانه','Compra semanal':'خرید هفتگی','Choques':'تداخل‌ها','Sin choques':'بدون تداخل',
    'Los calendarios caben uno al lado del otro. Ya puedes exportar el unido.':'تقویم‌ها با هم جور هستند. حالا می‌توانید نسخه‌ی یکپارچه را خروجی بگیرید.','Suelta tus .ics':'فایل‌های ‎.ics را اینجا رها کنید',
    'Calendarios y semana':'تقویم‌ها و هفته','Calendarios':'تقویم‌ها','Agenda de la semana':'برنامه‌ی هفته','1 choque':'1 تداخل','Hora de origen':'ساعت مبدأ',
    'Asesoría inicial':'مشاوره‌ی اولیه','Una primera conversación para conocer tu proyecto y ver por dónde partir.':'گفت‌وگوی اول برای شناخت پروژه‌ی شما و انتخاب نقطه‌ی شروع.','Videollamada':'تماس تصویری',
    'Equipo de diseño':'تیم طراحی','Te atiende':'پاسخ‌گو','Elige día y hora':'روز و ساعت را انتخاب کنید','Confirmar':'تأیید','Elige una hora':'یک ساعت انتخاب کنید','Reservado':'رزرو شد',
    'Agregar al calendario':'افزودن به تقویم','Agendar otra':'رزرو دیگر','Servicio':'خدمت','Elegir día':'انتخاب روز','Elegir hora':'انتخاب ساعت',
    'cobros este mes':'پرداخت در این ماه','Cobros por semana':'پرداخت‌ها در هفته','La semana 3 es la más cargada':'هفته‌ی 3 شلوغ‌ترین است','Total al mes':'جمع ماهانه',
    'Toca un círculo para cancelarlo':'برای لغو، روی دایره بزنید','Ahorras al año':'صرفه‌جویی سالانه','Próximo cobro':'پرداخت بعدی','Analítica':'آنالیتیکس','Almacenamiento':'فضای ذخیره',
    'Correo':'ایمیل','Respaldos':'پشتیبان‌گیری','Hospedaje':'هاست','Dominio':'دامنه','Periodo del total':'دوره‌ی جمع','Servicios con cobro este mes':'خدمات با پرداخت در این ماه',
    'Calendario de cobros de las suscripciones':'تقویم پرداخت اشتراک‌ها','Hora local (GMT−3)':'ساعت محلی (GMT−3)','Hora':'ساعت','hora':'ساعت','Expresión de repetición':'عبارت تکرار'
  };
  var W_FA = { // words (dates, units, small words)
    enero:'ژانویه',febrero:'فوریه',marzo:'مارس',abril:'آوریل',mayo:'مه',junio:'ژوئن',julio:'ژوئیه',agosto:'اوت',septiembre:'سپتامبر',octubre:'اکتبر',noviembre:'نوامبر',diciembre:'دسامبر',
    ene:'ژانویه',feb:'فوریه',abr:'آوریل',may:'مه',jun:'ژوئن',jul:'ژوئیه',ago:'اوت',sep:'سپتامبر',sept:'سپتامبر',oct:'اکتبر',nov:'نوامبر',dic:'دسامبر',
    lunes:'دوشنبه',martes:'سه‌شنبه','miércoles':'چهارشنبه',jueves:'پنجشنبه',viernes:'جمعه','sábado':'شنبه',domingo:'یکشنبه',
    lun:'دوشنبه','mié':'چهارشنبه',jue:'پنجشنبه',vie:'جمعه','sáb':'شنبه',dom:'یکشنبه',
    'día':'روز','días':'روز','semana':'هفته','semanas':'هفته','mes':'ماه','meses':'ماه','año':'سال','noches':'شب','noche':'شب','horas':'ساعت','hora':'ساعت',
    eventos:'رویداد',evento:'رویداد',tareas:'کار',tarea:'کار',libres:'آزاد',libre:'آزاد',series:'سری',citas:'قرار',calendarios:'تقویم',calendario:'تقویم',
    desde:'از',hasta:'تا',del:'از',al:'تا',en:'در',con:'با',contra:'در برابر',y:'و',o:'یا',de:'',el:'',la:'',los:'',las:'',a:'',
    'más':'بیشتر',cada:'هر',hoy:'امروز','mañana':'فردا',iluminada:'روشن',avance:'پیشرفت',plazas:'جای',ocupadas:'پر',ahora:'اکنون',al_abrir:'',
    choques:'تداخل',choque:'تداخل',choca:'تداخل با',abrir:'باز کردن',Semana:'هفته','Mañana':'فردا',Hoy:'امروز',Hito:'نقطه‌ی عطف',
    obra:'کارگاه',taller:'کارگاه',gestion:'مدیریت','gestión':'مدیریت',plazo:'مهلت',cobro:'پرداخت',Pulsa:'بزنید',pulsa:'بزنید',para:'برای',cancelar:'لغو',marcar:'علامت',
    Confirmar:'تأیید',Horas:'ساعت‌های',Elegir:'انتخاب',semanal:'هفتگی',Lun:'دوشنبه',Mar:'سه‌شنبه','Mié':'چهارشنبه',Jue:'پنجشنبه',Vie:'جمعه','Sáb':'شنبه',Dom:'یکشنبه',
    Enero:'ژانویه',Febrero:'فوریه',Marzo:'مارس',Abril:'آوریل',Mayo:'مه',Junio:'ژوئن',Julio:'ژوئیه',Agosto:'اوت',Septiembre:'سپتامبر',Octubre:'اکتبر',Noviembre:'نوامبر',Diciembre:'دسامبر',
    Lunes:'دوشنبه',Martes:'سه‌شنبه','Miércoles':'چهارشنبه',Jueves:'پنجشنبه',Viernes:'جمعه','Sábado':'شنبه',Domingo:'یکشنبه',
    min:'دقیقه',s:'ثانیه',h:'ساعت',demo:'نمایشی',vs:'در برابر','Año':'سال',Calendario:'تقویم',Agenda:'برنامه',Días:'روزهای',quedan:'باقی',Quedan:'باقی‌مانده',
    'p.':'ب.ظ','a.':'ق.ظ',zona:'منطقه',tu:'',nada:'هیچ',sin:'بدون',horas_:'' };
  var SHORT_FA = { lu:'د',ma:'س',mi:'چ',ju:'پ',vi:'ج','sá':'ش','do':'ی',L:'د',M:'س',X:'چ',J:'پ',V:'ج',S:'ش',D:'ی',Lun:'دوشنبه',Mar:'سه‌شنبه','Mié':'چهارشنبه',Jue:'پنجشنبه',Vie:'جمعه','Sáb':'شنبه',Dom:'یکشنبه',
    lun:'دوشنبه',mar:'سه‌شنبه','mié':'چهارشنبه',jue:'پنجشنبه',vie:'جمعه','sáb':'شنبه',dom:'یکشنبه','a. m.':'ق.ظ','p. m.':'ب.ظ',k:'هزار' };
  var P_EN = {"Entrada libre": "Free entry", "Inauguración": "Opening", "exposición de pintura y grabado": "painting and printmaking exhibition", "Paisajes en tinta": "Ink Landscapes", "Una noche con brindis de apertura y visita guiada a la colección, en la sala principal.": "An evening with an opening toast and a guided tour of the collection, in the main hall.", "Mi hora": "My time", "allí": "there", "aquí": "here", "Lugar": "Place", "Sala de exposiciones": "Exhibition hall", "planta baja, entrada por el patio": "ground floor, entrance through the courtyard", "Plazas": "Seats", "Quedan": "Left", "Aviso al asistir": "Reminder before attending", "Asistiré": "I'll attend", "Asistirás": "You're attending", "Añadir al calendario": "Add to calendar", "En tu calendario": "In your calendar", "Descargar archivo .ics": "Download .ics file", "Vale para cualquier calendario": "Works with any calendar", "Copiar enlace": "Copy link", "Para pegarlo donde quieras": "To paste anywhere", "Copiar como texto": "Copy as text", "Título, día, hora y lugar": "Title, day, time and place", "Recordatorio": "Reminder", "Cuándo avisarte": "When to remind you", "Cómo añadirlo": "How to add it", "Trabajo": "Work", "Personal": "Personal", "Bienestar": "Wellbeing", "Estudio": "Study", "Año": "Year", "Mes": "Month", "Semana": "Week", "Día": "Day", "Hoy": "Today", "hoy": "today", "Rueda o pellizco": "Wheel or pinch", "para acercar o alejar": "to zoom in or out", "pulsa un punto para bajar a ese día": "tap a dot to go to that day", "Calendario": "Calendar", "Escala de tiempo": "Time scale", "Anterior": "Previous", "Siguiente": "Next", "minutos": "minutes", "Listo para empezar": "Ready to start", "Qué quieres recordar": "What to remember", "Minutos": "Minutes", "Segundos": "Seconds", "Arrastra el dial · rueda para afinar · Esc reinicia": "Drag the dial · scroll to fine-tune · Esc resets", "Sacar el pan del horno": "Take the bread out of the oven", "¡Se acabó el tiempo!": "Time's up!", "Temporizador de dial": "Dial timer", "Tiempo restante": "Time left", "Tiempos habituales": "Common times", "Un minuto menos": "One minute less", "Un minuto más": "One minute more", "Reiniciar (Esc)": "Reset (Esc)", "Iniciar": "Start", "Llegada": "Check-in", "Salida": "Check-out", "Agrega fecha": "Add date", "Atajos": "Shortcuts", "Este fin de semana": "This weekend", "Próximos 7 días": "Next 7 days", "Próximos 14 días": "Next 14 days", "Este mes": "This month", "Elige el día de llegada": "Choose the check-in day", "Elige el día de salida": "Choose the check-out day", "Borrar": "Clear", "Aplicar": "Apply", "Elegir llegada y salida": "Choose check-in and check-out", "Mes anterior": "Previous month", "Mes siguiente": "Next month", "Re Pág": "PgUp", "Av Pág": "PgDn", "Horario de atención": "Office hours", "Disponibilidad semanal": "Weekly availability", "semanales": "per week", "En palabras": "In words", "Pintar": "Paint", "Mayús": "Shift", "borra mientras arrastras": "erases while dragging", "Copiar a los demás días": "Copy to other days", "Deshacer": "Undo", "Vaciar semana": "Clear week", "Arrastra para pintar": "Drag to paint", "Estira el borde de una franja": "Stretch the edge of a block", "Espacio": "Space", "pinta con teclado": "paint with the keyboard", "Herramienta de la rejilla": "Grid tool", "Rejilla de disponibilidad": "Availability grid", "Producto · segundo trimestre": "Product · second quarter", "Hoja de ruta": "Roadmap", "Trimestre": "Quarter", "Diseño": "Design", "Desarrollo": "Development", "Contenido": "Content", "Lanzamiento": "Launch", "Hitos": "Milestones", "Investigación": "Research", "Prototipo": "Prototype", "Sistema visual": "Visual system", "Base técnica": "Technical base", "Interfaz": "Interface", "Pagos": "Payments", "Guía de voz": "Voice guide", "Textos de ayuda": "Help texts", "Plan de salida": "Launch plan", "Pruebas": "Testing", "Guía publicada": "Guide published", "Prototipo listo": "Prototype ready", "Beta cerrada": "Closed beta", "Salida pública": "Public release", "Avance": "Progress", "Completar": "Complete", "Arrastra una barra o sus asas · cambia entre Mes y Trimestre": "Drag a bar or its handles · switch between Month and Quarter", "Arrastra una barra o estira sus asas · cambia a «Mes» · flechas mueven, Mayús + flechas estiran, +/− el avance": "Drag a bar or stretch its handles · switch to “Month” · arrows move, Shift + arrows stretch, +/− progress", "Escala del tiempo": "Time scale", "Eventos": "Events", "Carriles": "Lanes", "Solapes": "Overlaps", "Reiniciar": "Reset", "Región": "Region", "vía Intl.Locale": "via Intl.Locale", "Obra": "Site", "Taller": "Workshop", "Gestión": "Management", "Plazo": "Deadline", "Comprobar altos y regiones": "Check heights and regions", "Gibosa menguante": "Waning gibbous", "Menguante": "Waning", "Creciente": "Waxing", "Gibosa creciente": "Waxing gibbous", "Luna nueva": "New moon", "Luna llena": "Full moon", "Mudanza de bodega": "Warehouse move", "Auditoría de calidad": "Quality audit", "Feria del taller": "Workshop fair", "Inventario de otoño": "Autumn inventory", "Reunión semanal": "Weekly meeting", "Entrega de planos": "Drawings handover", "Reunión de obra": "Site meeting", "Llamada con el taller": "Call with the workshop", "Revisión de planos": "Drawings review", "Montaje de la muestra": "Exhibition setup", "Descarga de material": "Material unloading", "Día del equipo": "Team day", "Obra de la azotea": "Rooftop works", "Corte de luz programado": "Scheduled power cut", "Visita técnica": "Technical visit", "Cierre de caja": "Cash closing", "Control de calidad": "Quality control", "Revisión de existencias": "Stock review", "Inauguración de la muestra": "Exhibition opening", "Curso de grabado": "Printmaking course", "Inspección de obra": "Site inspection", "Pintura de fachada": "Facade painting", "Taller de acuarela": "Watercolour workshop", "Entrevista de ingreso": "Hiring interview", "Cata de materiales": "Material sampling", "Limpieza general": "General cleaning", "Visita de proveedores": "Supplier visit", "Día sin reuniones": "No-meeting day", "Congreso del gremio": "Trade congress", "Cierre trimestral": "Quarter close", "Pago a proveedores": "Supplier payment", "Medidas del calendario": "Calendar measurements", "Qué significa cada color": "What each colour means", "Arrastra una barra a otros días, estira su borde para cambiar la duración o pulsa un «+N más».": "Drag a bar to other days, stretch its edge to change the duration or tap a “+N more”.", "Visitas": "Visits", "Panel de tráfico · Estudio creativo": "Traffic panel · Creative studio", "A medida": "Custom", "Comparar con": "Compare with", "Periodo anterior": "Previous period", "Año pasado": "Last year", "Actual": "Current", "Sin comparar": "No comparison", "Visitas por día": "Visits per day", "extender": "extend", "Intro": "Enter", "elegir": "choose", "Cancelar": "Cancel", "Periodo del panel": "Panel period", "Atajos de periodo": "Period shortcuts", "Meses anteriores": "Previous months", "Meses siguientes": "Next months", "Calendario de dos meses": "Two-month calendar", "Este trimestre": "This quarter", "Fijado": "Set", "Toca la píldora para fijar el tiempo": "Tap the pill to set the time", "Temporizador": "Timer", "Recordatorio que se repite": "Repeating reminder", "Restablecer": "Reset", "Guardar": "Save", "Guardando…": "Saving…", "Guardado": "Saved", "Diaria": "Daily", "Semanal": "Weekly", "Mensual": "Monthly", "Anual": "Yearly", "Se avisa estos días": "Reminds on these days", "Omitir fines de semana": "Skip weekends", "Días de la semana": "Days of the week", "Entre semana": "Weekdays", "Fines de semana": "Weekends", "Todos los días": "Every day", "Cada": "Every", "El día": "On day", "El": "On the", "primer": "first", "Mes del año": "Month of the year", "Hora del aviso": "Reminder time", "Arrastra las manecillas": "Drag the clock hands", "Se repite": "Repeats", "cada semana": "every week", "Próximas cinco": "Next five", "No hay fechas: marca al menos un día.": "No dates: pick at least one day.", "Expresión": "Expression", "Próximo aviso": "Next reminder", "Nombre del recordatorio": "Reminder name", "Frecuencia": "Frequency", "Cada cuántos meses": "Every how many months", "Qué día del mes": "Which day of the month", "Día del mes": "Day of the month", "Un día antes": "One day before", "Un día después": "One day after", "Qué semana del mes": "Which week of the month", "Qué día de la semana": "Which day of the week", "Reloj de la hora del aviso": "Reminder time clock", "Mañana o tarde": "Morning or afternoon", "Calendario de las próximas repeticiones": "Calendar of the next repeats", "Copiar la expresión": "Copy the expression", "Fecha de entrega": "Due date", "Mañana": "Tomorrow", "mañana": "tomorrow", "Fijar fecha": "Set date", "Fecha elegida": "Chosen date", "Elegir la fecha": "Choose the date", "Taller ": "Workshop", "Foco": "Focus", "Cuerpo": "Body", "Social": "Social", "Ideas": "Ideas", "Pausa": "Break", "Nuevo": "New", "Plan de la semana": "Week plan", "Revisión de ideas": "Ideas review", "Almuerzo largo": "Long lunch", "Caminata corta": "Short walk", "Taller de cerámica": "Ceramics workshop", "Sesión de foco": "Focus session", "Café y lectura": "Coffee and reading", "Clase de dibujo": "Drawing class", "Pausa activa": "Active break", "Cierre de semana": "Week wrap-up", "Cena en casa": "Dinner at home", "Mercado y plantas": "Market and plants", "Tarde de lectura": "Reading afternoon", "Paseo largo": "Long walk", "Evento eliminado": "Event deleted", "Arrastra un evento, estira su borde o dibuja sobre un hueco.": "Drag an event, stretch its edge or draw on an empty slot.", "Calendario semanal": "Weekly calendar", "Mostrar u ocultar categorías": "Show or hide categories", "Nuevo evento": "New event", "Cambiar de semana": "Change week", "Semana anterior": "Previous week", "Semana siguiente": "Next week", "Lee tus calendarios .ics y encuentra lo que choca": "Read your .ics calendars and find what clashes", "choques": "clashes", "Abrir .ics": "Open .ics", "Exportar .ics unido": "Export merged .ics", "Casa": "Home", "Caminata": "Walk", "Sincronía de equipo": "Team sync", "Revisión de diseño": "Design review", "Revisión dental": "Dental check-up", "Planificación quincenal": "Fortnightly planning", "Bloque de lectura (libre)": "Reading block (free)", "Clase de pilates": "Pilates class", "Demo con el cliente": "Client demo", "Llamada con el proveedor": "Call with the supplier", "Almuerzo en casa": "Lunch at home", "Revisar las facturas del hogar": "Check the household bills", "Compra semanal": "Weekly shopping", "Choques": "Clashes", "Sin choques": "No clashes", "Los calendarios caben uno al lado del otro. Ya puedes exportar el unido.": "The calendars fit side by side. You can export the merged one now.", "Suelta tus .ics": "Drop your .ics files", "Calendarios y semana": "Calendars and week", "Calendarios": "Calendars", "Agenda de la semana": "Week agenda", "1 choque": "1 clash", "Hora de origen": "Original time", "Asesoría inicial": "Initial consultation", "Una primera conversación para conocer tu proyecto y ver por dónde partir.": "A first conversation to get to know your project and see where to start.", "Videollamada": "Video call", "Equipo de diseño": "Design team", "Te atiende": "Your host", "Elige día y hora": "Choose day and time", "Confirmar": "Confirm", "Elige una hora": "Choose a time", "Reservado": "Booked", "Agregar al calendario": "Add to calendar", "Agendar otra": "Book another", "Servicio": "Service", "Elegir día": "Choose day", "Elegir hora": "Choose time", "cobros este mes": "charges this month", "Cobros por semana": "Charges per week", "La semana 3 es la más cargada": "Week 3 is the busiest", "Total al mes": "Total per month", "Toca un círculo para cancelarlo": "Tap a circle to cancel it", "Ahorras al año": "Yearly savings", "Próximo cobro": "Next charge", "Analítica": "Analytics", "Almacenamiento": "Storage", "Correo": "Email", "Respaldos": "Backups", "Hospedaje": "Hosting", "Dominio": "Domain", "Periodo del total": "Total period", "Servicios con cobro este mes": "Services charged this month", "Calendario de cobros de las suscripciones": "Subscription billing calendar", "Hora local (GMT−3)": "Local time (GMT−3)", "Hora": "Time", "hora": "time", "Expresión de repetición": "Repeat expression"};
  var W_EN = {"enero": "January", "febrero": "February", "marzo": "March", "abril": "April", "mayo": "May", "junio": "June", "julio": "July", "agosto": "August", "septiembre": "September", "octubre": "October", "noviembre": "November", "diciembre": "December", "Enero": "January", "Febrero": "February", "Marzo": "March", "Abril": "April", "Mayo": "May", "Junio": "June", "Julio": "July", "Agosto": "August", "Septiembre": "September", "Octubre": "October", "Noviembre": "November", "Diciembre": "December", "ene": "Jan", "feb": "Feb", "abr": "Apr", "may": "May", "jun": "Jun", "jul": "Jul", "ago": "Aug", "sep": "Sep", "sept": "Sep", "oct": "Oct", "nov": "Nov", "dic": "Dec", "lunes": "Monday", "martes": "Tuesday", "miércoles": "Wednesday", "jueves": "Thursday", "viernes": "Friday", "sábado": "Saturday", "domingo": "Sunday", "Lunes": "Monday", "Martes": "Tuesday", "Miércoles": "Wednesday", "Jueves": "Thursday", "Viernes": "Friday", "Sábado": "Saturday", "Domingo": "Sunday", "lun": "Mon", "mié": "Wed", "jue": "Thu", "vie": "Fri", "sáb": "Sat", "dom": "Sun", "Lun": "Mon", "Mar": "Tue", "Mié": "Wed", "Jue": "Thu", "Vie": "Fri", "Sáb": "Sat", "Dom": "Sun", "día": "day", "días": "days", "semana": "week", "semanas": "weeks", "mes": "month", "meses": "months", "año": "year", "noches": "nights", "noche": "night", "horas": "hours", "hora": "hour", "eventos": "events", "evento": "event", "tareas": "tasks", "tarea": "task", "libres": "free", "libre": "free", "series": "series", "citas": "appointments", "calendarios": "calendars", "calendario": "calendar", "desde": "from", "hasta": "to", "del": "from", "al": "to", "en": "in", "con": "with", "contra": "vs", "y": "and", "o": "or", "de": "", "el": "the", "la": "the", "los": "the", "las": "the", "a": "at", "más": "more", "cada": "every", "hoy": "today", "mañana": "tomorrow", "iluminada": "lit", "avance": "progress", "plazas": "seats", "ocupadas": "taken", "ahora": "now", "choques": "clashes", "choque": "clash", "choca": "clashes with", "abrir": "open", "Semana": "Week", "Mañana": "Tomorrow", "Hoy": "Today", "Hito": "Milestone", "obra": "site", "taller": "workshop", "gestión": "management", "plazo": "deadline", "cobro": "charge", "Pulsa": "Tap", "pulsa": "tap", "para": "to", "cancelar": "cancel", "marcar": "mark", "Confirmar": "Confirm", "Horas": "Hours", "Elegir": "Choose", "semanal": "weekly", "min": "min", "demo": "demo", "vs": "vs", "Año": "Year", "Calendario": "Calendar", "Agenda": "Agenda", "Días": "Days", "quedan": "left", "Quedan": "Left", "zona": "zone", "tu": "your", "sin": "without", "eventos·": "events", "semanales": "per week"};
  var SHORT_EN = {"lu": "Mo", "ma": "Tu", "mi": "We", "ju": "Th", "vi": "Fr", "sá": "Sa", "do": "Su", "L": "M", "M": "T", "X": "W", "J": "T", "V": "F", "S": "S", "D": "S", "a. m.": "AM", "p. m.": "PM", "k": "k", "lun": "Mon", "mar": "Tue", "mié": "Wed", "jue": "Thu", "vie": "Fri", "sáb": "Sat", "dom": "Sun", "Lun": "Mon", "Mar": "Tue", "Mié": "Wed", "Jue": "Thu", "Vie": "Fri", "Sáb": "Sat", "Dom": "Sun"};
  /* Language follows AIDE's own setting (base language: English; Persian is a layer on top). */
  var LANG = 'en'; try { LANG = (parent.Aide && parent.Aide.settings && parent.Aide.settings().lang) === 'fa' ? 'fa' : 'en' } catch (e) { }
  try { var qL = new URLSearchParams(location.search).get('lang'); if (qL) LANG = qL === 'fa' ? 'fa' : 'en' } catch (e) { }
  var FA = LANG === 'fa', P = FA ? P_FA : P_EN, W = FA ? W_FA : W_EN, SHORT = FA ? SHORT_FA : SHORT_EN;
  var keys = Object.keys(P).sort(function (a, b) { return b.length - a.length });
  var reW = new RegExp('(^|[^A-Za-zÁÉÍÓÚáéíóúñÑü])(' + Object.keys(W).sort(function (a, b) { return b.length - a.length }).map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }).join('|') + ')(?=$|[^A-Za-zÁÉÍÓÚáéíóúñÑü])', 'g');
  var FD = '0123456789';
  function digits(s) { return s.replace(/\d/g, function (d) { return FD[d] }) }
  function tr(s) {
    if (JAL) s = shamsi(s);   // Shamsi first, while month names are still Latin/Spanish
    var t = s.trim(); if (!t || !/[A-Za-zÁÉÍÓÚáéíóúñ]/.test(t)) return FA && /\d/.test(s) ? digits(s) : s;
    if (Object.prototype.hasOwnProperty.call(P, t)) return s.replace(t, P[t]);
    if (Object.prototype.hasOwnProperty.call(SHORT, t)) return s.replace(t, SHORT[t]);
    var out = s;
    for (var i = 0; i < keys.length; i++) if (keys[i].length > 6 && out.indexOf(keys[i]) >= 0) out = out.split(keys[i]).join(P[keys[i]]);
    out = out.replace(reW, function (m, pre, w) { return pre + W[w] });
    out = out.replace(/ {2,}/g, ' ').replace(/ ([,.:·])/g, '$1');
    return FA ? digits(out) : out;
  }

  /* ---------- 4. One calendar: when the desk is set to Shamsi, Gregorian dates in the template are shown in Shamsi ---------- */
  var JAL = false; try { JAL = parent.Aide && parent.Aide.settings().calSystem === 'jalali' } catch (e) { }
  var GM = ['january','february','march','april','may','june','july','august','september','october','november','december'];
  var GES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  var GMS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
  var JM_EN = ['Farvardin','Ordibehesht','Khordad','Tir','Mordad','Shahrivar','Mehr','Aban','Azar','Dey','Bahman','Esfand'];
  var JM_FA = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
  function g2j(gy, gm, gd) { var g = [0,31,59,90,120,151,181,212,243,273,304,334], gy2 = gm > 2 ? gy + 1 : gy;
    var days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd + g[gm - 1];
    var jy = -1595 + 33 * Math.floor(days / 12053); days %= 12053; jy += 4 * Math.floor(days / 1461); days %= 1461;
    if (days > 365) { jy += Math.floor((days - 1) / 365); days = (days - 1) % 365 }
    var jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30), jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30); return [jy, jm, jd] }
  function mIdx(w) { w = (w || '').toLowerCase().replace(/\.$/, ''); var i = GM.indexOf(w); if (i < 0) i = GES.indexOf(w); if (i < 0) i = GMS.indexOf(w.slice(0, 3)); if (i < 0) i = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'].indexOf(w.slice(0, 3)); return i }
  var YEAR = new Date().getFullYear();
  function jName(m) { return (FA ? JM_FA : JM_EN)[m - 1] }
  function num(n) { return FA ? String(n).replace(/\d/g, function (d) { return '0123456789'[d] }) : String(n) }
  var MW = '(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|abr|ago|dic)';
  function shamsi(str) {
    if (!JAL || !str) return str;
    // 4 – 6 Dec (2026): a day range inside one month
    str = str.replace(new RegExp('\\b(\\d{1,2})\\s*([–-])\\s*(\\d{1,2})\\s+' + MW + '\\.?(?:\\s+(\\d{4}))?\\b', 'gi'), function (m, d1, dash, d2, mo, y) { var i = mIdx(mo); if (i < 0) return m; var Y = +(y || YEAR), a = g2j(Y, i + 1, +d1), b = g2j(Y, i + 1, +d2); return (a[1] === b[1] ? num(a[2]) : num(a[2]) + ' ' + jName(a[1])) + ' ' + dash + ' ' + num(b[2]) + ' ' + jName(b[1]) + (y ? ' ' + num(b[0]) : '') });
    // 14 October 2026 / 14 Oct
    str = str.replace(new RegExp('\\b(\\d{1,2})\\s+(?:de\\s+)?' + MW + '\\.?(?:\\s+(?:de\\s+)?(\\d{4}))?\\b', 'gi'), function (m, d, mo, y) { var i = mIdx(mo); if (i < 0) return m; var j = g2j(+(y || YEAR), i + 1, +d); return num(j[2]) + ' ' + jName(j[1]) + (y ? ' ' + num(j[0]) : '') });
    // October 14, 2026
    str = str.replace(new RegExp('\\b' + MW + '\\.?\\s+(\\d{1,2})(?:,\\s*(\\d{4}))?\\b', 'gi'), function (m, mo, d, y) { var i = mIdx(mo); if (i < 0) return m; var j = g2j(+(y || YEAR), i + 1, +d); return num(j[2]) + ' ' + jName(j[1]) + (y ? ' ' + num(j[0]) : '') });
    // October 2026 (month header) → the two Shamsi months it spans
    str = str.replace(new RegExp('\\b' + MW + '\\s+(?:de\\s+)?(\\d{4})\\b', 'gi'), function (m, mo, y) { var i = mIdx(mo); if (i < 0) return m; var a = g2j(+y, i + 1, 1), b = g2j(+y, i + 1, 28); return jName(a[1]) + ' – ' + jName(b[1]) + ' ' + num(b[0]) });
    return str;
  }
  // day cells: their label holds the full date, so the visible day number can be converted exactly
  function shamsiCells(rootEl) {
    if (!JAL) return;
    [].forEach.call((rootEl || document).querySelectorAll('[aria-label],[title],[data-fecha],[datetime]'), function (el) {
      if (el.dataset.jd) return;
      var lab = el.getAttribute('data-glabel') || el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('data-fecha') || el.getAttribute('datetime') || '';
      var m = new RegExp('(\\d{1,2})\\s+(?:de\\s+)?' + MW + '\\.?\\s+(?:de\\s+)?(\\d{4})', 'i').exec(lab), iso = /(\d{4})-(\d{2})-(\d{2})/.exec(lab), gy, gm, gd;
      if (m) { gd = +m[1]; gm = mIdx(m[2]) + 1; gy = +m[3] } else if (iso) { gy = +iso[1]; gm = +iso[2]; gd = +iso[3] } else return;
      var j = g2j(gy, gm, gd), w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) { if (n.nodeValue.trim() === String(gd) || n.nodeValue.trim() === num(gd)) { n.nodeValue = n.nodeValue.replace(/\S+/, num(j[2])); el.dataset.jd = '1'; break } }
    });
  }
  // headers where the month and the year sit in separate elements (e.g. <span>December</span><span>2026</span>)
  function shamsiHeaders() {
    if (!JAL) return;
    [].forEach.call(document.querySelectorAll('h1,h2,h3,p,div,span,header'), function (el) {
      if (el.children.length > 4 || el.children.length < 1) return;
      var txt = (el.textContent || '').replace(/\s+/g, ' ').trim(), m = new RegExp('^' + MW + '\\s*(?:de\\s+)?(\\d{4})$', 'i').exec(txt); if (!m) return;
      var i = mIdx(m[1]); if (i < 0) return;
      var a = g2j(+m[2], i + 1, 1), b = g2j(+m[2], i + 1, 28), tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, done = 0;
      while ((n = tw.nextNode())) { var v = n.nodeValue.trim(); if (!v) continue;
        if (!done && new RegExp('^' + MW + '$', 'i').test(v)) { n.nodeValue = n.nodeValue.replace(v, jName(a[1]) + (a[1] !== b[1] ? ' – ' + jName(b[1]) : '')); done = 1 }
        else if (/^\d{4}$/.test(v)) n.nodeValue = num(b[0]); }
    });
  }
  var busy = false;
  function walk(node) {
    if (node.nodeType === 3) { var p = node.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA|CODE)$/.test(p.nodeName) || p.isContentEditable) return; var v = node.nodeValue, n = tr(v); if (n !== v) node.nodeValue = n; return }
    if (node.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(node.nodeName)) return;
    ['placeholder', 'aria-label', 'title', 'alt'].forEach(function (a) { var v = node.getAttribute(a); if (v) { var n = tr(v); if (n !== v) node.setAttribute(a, n) } });
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }
  function run() { busy = true; try { shamsiHeaders(); shamsiCells(document); walk(document.body) } finally { busy = false } }
  root.lang = LANG; if (FA) { var fst = document.createElement('style'); fst.textContent = 'body{font-family:Vazirmatn,system-ui,sans-serif!important}body *{font-family:inherit}code,kbd,pre,[class*=mono]{font-family:ui-monospace,Menlo,monospace!important}'; document.head.appendChild(fst) }
  var mo = new MutationObserver(function (ms) {
    if (busy) return; busy = true;
    try { if (JAL) { shamsiHeaders(); shamsiCells(document); } ms.forEach(function (m) { if (m.type === 'characterData') walk(m.target); else if (m.type === 'attributes') walk(m.target); else m.addedNodes.forEach(walk) }) } finally { busy = false }
  });
  function start() { run(); fit(); mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title', 'alt'] }); setTimeout(fit, 600); addEventListener('resize', fit) }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  /* ---------- 3. Theme bridge: the site's theme colours (--t-*) drive each template's own colour variables ---------- */
  var MAP = {
    lunario: { '--lu-noche': '--t-surface', '--lu-panel': '--t-surface2', '--lu-panel-2': '--t-bg2', '--lu-fuera': '--t-line-fine', '--lu-plata': '--t-ink', '--lu-texto-2': '--t-soft', '--lu-tenue': '--t-faint', '--lu-linea': '--t-line', '--lu-linea-2': '--t-line-strong', '--lu-ambar': '--t-accent', '--lu-ambar-tx': '--t-accent-ink', '--lu-ambar-suave': '--t-accent-soft', '--lu-ambar-medio': '--t-accent-mid', '--lu-sobre-ambar': '--t-on-accent', '--lu-o': '--t-accent', '--lu-lavanda': '--t-accent2', '--lu-t': '--t-accent2', '--lu-sobre-barra': '--t-ink', '--lu-luna-luz': '--t-ink' }
  };
  function rgba(str) { var m = /rgba?\(([^)]+)\)/.exec(str || ''); if (m) { var c = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat); return [c[0], c[1], c[2], c.length > 3 ? c[3] : 1] }
    m = /^#([0-9a-f]{3,8})$/i.exec((str || '').trim()); if (!m) return null; var h = m[1]; if (h.length < 6) h = h.split('').map(function (x) { return x + x }).join('');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length > 6 ? parseInt(h.slice(6, 8), 16) / 255 : 1] }
  function L(c) { return (.2126 * c[0] + .7152 * c[1] + .0722 * c[2]) / 255 }
  function S(c) { var mx = Math.max(c[0], c[1], c[2]) / 255, mn = Math.min(c[0], c[1], c[2]) / 255; return mx - mn }
  function themeBridge() {
    var slug = location.pathname.split('/').slice(-2)[0], P;
    try { P = parent.document.documentElement; if (!parent.Aide) return } catch (e) { return }
    var pcs = getComputedStyle(P), tk = function (n) { return pcs.getPropertyValue(n).trim() }, dark = false;
    try { dark = parent.Aide.currentTheme().mode === 'dark' } catch (e) { }
    if (slug === 'lunario') root.setAttribute('data-tema', dark ? 'oscuro' : 'claro');
    var css = ':root,:root[data-tema],html:root{', m = MAP[slug];
    if (m) for (var k in m) { var v = tk(m[k]); if (v) css += k + ':' + v + '!important;' }
    else {
      /* generic: every colour variable of the template is re-mapped by role to the site theme */
      var names = {}, text = '';
      [].forEach.call(document.styleSheets, function (sh) { try { [].forEach.call(sh.cssRules, function (r) { text += r.cssText; if (r.selectorText && /:root/.test(r.selectorText)) for (var i = 0; i < r.style.length; i++) if (r.style[i].indexOf('--') === 0) names[r.style[i]] = 1 }) } catch (e) { } });
      var rcs = getComputedStyle(root), vars = [];
      Object.keys(names).forEach(function (n) { var c = rgba(rcs.getPropertyValue(n)); if (c) vars.push({ n: n, c: c, uses: text.split('var(' + n + ')').length - 1 }) });
      var neutral = vars.filter(function (v) { return S(v.c) < .22 && v.c[3] > .6 }).sort(function (a, b) { return b.uses - a.uses });
      var tdark = neutral.length ? L(neutral.filter(function (v) { return /fondo|noche|papel|crema|marfil|escritorio|blanco|panel|tarjeta|lienzo|sup|ventana/.test(v.n) })[0] ? neutral.filter(function (v) { return /fondo|noche|papel|crema|marfil|escritorio|blanco|panel|tarjeta|lienzo|sup|ventana/.test(v.n) })[0].c : neutral[0].c) < .4 : false;
      var colored = vars.filter(function (v) { return S(v.c) >= .22 && v.c[3] > .6 }).sort(function (a, b) { return b.uses - a.uses });
      var accent = colored[0] && colored[0].n;
      var ink = rgba(tk('--t-ink')), acc = rgba(tk('--t-accent')), onacc = tk('--t-on-accent');
      var withA = function (c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')' };
      vars.forEach(function (v) {
        var c = v.c, l = L(c), sat = S(c), out = null, bgish = tdark ? l < .35 : l > .78, inkish = tdark ? l > .7 : l < .35;
        if (/sobre|on-|tx-on/.test(v.n)) out = onacc;
        else if (sat < .22) {
          if (bgish) out = c[3] < .6 ? withA(ink, (tdark ? 1 - l : l) * 0 + .06) : (l > .97 || l < .08 ? tk('--t-surface2') : tk('--t-surface'));
          else if (inkish) out = withA(ink, c[3]);
          else out = withA(ink, Math.max(.35, Math.min(.7, c[3] * .6)));
        } else if (/sombra|shadow|brillo|glow|halo/.test(v.n)) out = 'rgba(0,0,0,' + Math.min(.18, c[3]) + ')';
        // only the template's main accent follows the theme; its other colours (stickers, markers, categories) stay as designed
        else if (v.n === accent || (colored[0] && Math.abs(c[0] - colored[0].c[0]) + Math.abs(c[1] - colored[0].c[1]) + Math.abs(c[2] - colored[0].c[2]) < 24)) out = withA(acc, c[3]);
        if (out) css += v.n + ':' + out + '!important;';
      });
    }
    var bs = document.getElementById('aide-theme') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'aide-theme' }));
    bs.textContent = css + '}';
  }
  themeBridge();
  addEventListener('message', function (e) { if ((e.data || {}).aideTheme) themeBridge() });
  // AIDE theme (dark/light) is sent by the parent tab
  addEventListener('message', function (e) { var d = e.data || {}; if (d.aideTheme) root.style.colorScheme = d.aideTheme });
})();

/* Latin digits inside templates too (owner 2026-12-02) */
(function(){function go(){var P=window.parent;if(!P||P===window)return;try{P.AideDocEnhance&&P.AideDocEnhance(document)}catch(e){}try{P.AideLatinDigits&&P.AideLatinDigits(document)}catch(e){}}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();})();
