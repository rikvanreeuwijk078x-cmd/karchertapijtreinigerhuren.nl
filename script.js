const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const year = document.querySelector("#current-year");
// Zakelijk WhatsApp-nummer in internationaal formaat, alleen cijfers.
const whatsappNumber = "31615346941";

// Start a fresh mobile visit to the homepage at the top instead of restoring
// a previous scroll position. Explicit fragment links such as #reservation remain intact.
const isMobileHomepageEntry = window.matchMedia("(max-width: 700px)").matches && !window.location.hash;
if (isMobileHomepageEntry && "scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
if (isMobileHomepageEntry) {
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted && !window.location.hash) {
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        if ("scrollRestoration" in history) history.scrollRestoration = "auto";
      });
    } else if ("scrollRestoration" in history) {
      history.scrollRestoration = "auto";
    }
  }, { once: true });
}

if (year) {
  year.textContent = new Date().getFullYear();
}

const cleanWhatsappNumber = whatsappNumber.replace(/\D/g, "");
if (/^\d{8,15}$/.test(cleanWhatsappNumber)) {
  document.querySelectorAll(".whatsapp-link").forEach((link) => {
    const message = "Hoi, ik heb een vraag over het huren van de Kärcher reiniger.";
    link.href = `https://wa.me/${cleanWhatsappNumber}?text=${encodeURIComponent(message)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
}

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.querySelector(".sr-only").textContent = isOpen ? "Menu openen" : "Menu sluiten";
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.querySelector(".sr-only").textContent = "Menu openen";
      navigation.classList.remove("is-open");
    }
  });
}

// Toon één inhoudsweergave tegelijk; elke sectie blijft via de navigatie bereikbaar.
const viewSections = [...document.querySelectorAll("main [data-view]")];
const viewLinks = [...document.querySelectorAll("#primary-navigation a[href^='#']")];
const viewIds = new Set(viewSections.map((section) => section.id));

function showView() {
  const requestedId = window.location.hash.slice(1);
  const requestedSection = document.getElementById(requestedId);
  const activeView = requestedSection?.dataset.view || "home";

  viewSections.forEach((section) => {
    section.hidden = section.dataset.view !== activeView;
  });
  viewLinks.forEach((link) => {
    const target = document.getElementById(link.hash.slice(1));
    if (target?.id === (requestedSection?.id || "home") && viewIds.has(target.id)) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

window.addEventListener("hashchange", showView);
showView();

// Toon de introductiekorting eenmaal per browsersessie, vijf seconden na binnenkomst.
const welcomeOverlay = document.querySelector("#welcome-overlay");
if (welcomeOverlay) {
  const welcomeKey = "rik-welcome-discount-dismissed-v1";
  const promoBar = document.querySelector("#welcome-promo-bar");
  const siteHeader = document.querySelector("#site-header");
  const closeButton = welcomeOverlay.querySelector(".welcome-close");
  const actionLink = welcomeOverlay.querySelector(".welcome-link");
  const personalWelcome = document.querySelector("#personal-welcome");
  const personalWelcomeKey = "rik-personal-welcome-dismissed-v1";
  const personalCloseButton = personalWelcome.querySelector(".welcome-personal-close");
  let personalWelcomeTimer = null;
  const setBackgroundInert = (value) => [...document.body.children]
    .filter((element) => element !== welcomeOverlay)
    .forEach((element) => { element.inert = value; });
  const showPromoBar = () => {
    promoBar.hidden = false;
    document.body.style.setProperty("--promo-bar-height", `${promoBar.offsetHeight}px`);
    document.body.style.setProperty("--site-header-height", `${siteHeader.offsetHeight}px`);
    document.body.classList.add("has-promo-bar");
  };
  window.addEventListener("resize", () => {
    if (!promoBar.hidden) {
      document.body.style.setProperty("--promo-bar-height", `${promoBar.offsetHeight}px`);
      document.body.style.setProperty("--site-header-height", `${siteHeader.offsetHeight}px`);
    }
  });
  const showPersonalWelcome = () => {
    let dismissed = false;
    try { dismissed = sessionStorage.getItem(personalWelcomeKey) === "1"; } catch (_) { /* Ga door zonder sessie-opslag. */ }
    if (!dismissed) {
      try { sessionStorage.setItem(personalWelcomeKey, "1"); } catch (_) { /* Ga door zonder sessie-opslag. */ }
      personalWelcome.hidden = false;
      requestAnimationFrame(() => personalWelcome.classList.add("is-visible"));
    }
  };
  const schedulePersonalWelcome = () => {
    if (personalWelcomeTimer === null) personalWelcomeTimer = window.setTimeout(showPersonalWelcome, 5000);
  };
  const closePersonalWelcome = () => {
    try { sessionStorage.setItem(personalWelcomeKey, "1"); } catch (_) { /* Ga door zonder sessie-opslag. */ }
    personalWelcome.classList.remove("is-visible");
    personalWelcome.hidden = true;
  };
  personalCloseButton.addEventListener("click", closePersonalWelcome);
  personalWelcome.querySelector(".welcome-about-link").addEventListener("click", closePersonalWelcome);
  const closeWelcome = () => {
    welcomeOverlay.hidden = true;
    document.body.classList.remove("welcome-modal-open");
    setBackgroundInert(false);
    showPromoBar();
    schedulePersonalWelcome();
  };
  closeButton.addEventListener("click", () => {
    try { sessionStorage.setItem(welcomeKey, "1"); } catch (_) { /* Ga door zonder sessie-opslag. */ }
    closeWelcome();
  });
  actionLink.addEventListener("click", () => {
    try { sessionStorage.setItem(welcomeKey, "1"); } catch (_) { /* Ga door zonder sessie-opslag. */ }
    closeWelcome();
  });
  welcomeOverlay.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      return;
    }
    if (event.key === "Tab") {
      const focusable = [...welcomeOverlay.querySelectorAll("button, a[href]")];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  window.setTimeout(() => {
    let dismissed = false;
    try { dismissed = sessionStorage.getItem(welcomeKey) === "1"; } catch (_) { /* Ga door zonder sessie-opslag. */ }
    if (!dismissed) {
      welcomeOverlay.hidden = false;
      document.body.classList.add("welcome-modal-open");
      setBackgroundInert(true);
      closeButton.focus();
    } else {
      showPromoBar();
      schedulePersonalWelcome();
    }
  }, 5000);
}

const bookingForm = document.querySelector("#reservation-form");
if (bookingForm) {
  const termsConsent = document.querySelector("#terms-consent");
  const termsLink = document.querySelector("#terms-link");
  const termsDialog = document.querySelector("#terms-dialog");
  const termsContent = document.querySelector("#terms-dialog-content");
  let termsLoaded = false;
  const updateTermsConsent = () => {
    bookingForm.querySelector(".booking-submit").classList.toggle("is-disabled", !termsConsent.checked);
    bookingForm.querySelector(".booking-submit").setAttribute("aria-disabled", String(!termsConsent.checked));
  };
  termsConsent.addEventListener("change", () => {
    updateTermsConsent();
    document.querySelector("#booking-error").hidden = true;
  });
  updateTermsConsent();
  termsLink.addEventListener("click", async (event) => {
    event.preventDefault();
    if (!termsLoaded) {
      try {
        const response = await fetch("public/algemene-voorwaarden.txt");
        if (!response.ok) throw new Error("De voorwaarden konden niet worden geladen.");
        const text = await response.text();
        termsContent.replaceChildren(...text.split(/\r?\n\s*\r?\n/).filter(Boolean).map((paragraph) => {
          const element = document.createElement("p");
          element.textContent = paragraph.trim();
          return element;
        }));
        termsLoaded = true;
      } catch {
        termsContent.textContent = "De algemene voorwaarden konden niet worden geladen. Probeer het later opnieuw.";
      }
    }
    termsDialog.showModal();
  });
  termsDialog.querySelectorAll("[data-terms-close]").forEach((button) => {
    button.addEventListener("click", () => termsDialog.close());
  });
  termsDialog.addEventListener("click", (event) => {
    if (event.target === termsDialog) termsDialog.close();
  });

  const startDate = document.querySelector("#start-date");
  const endDate = document.querySelector("#end-date");
  const tabletQuantity = document.querySelector("#tablet-quantity");
  const bookingError = document.querySelector("#booking-error");
  const formatMoney = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });
  const formatDate = new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const formatCalendarMonth = new Intl.DateTimeFormat("nl-NL", { month: "long", year: "numeric" });
  const rentalPrices = [0, 55, 65, 85, 90, 95, 105, 110];
  const rentalPrice = (days) => days <= 7 ? rentalPrices[days] : 110 + (days - 7) * 10;
  const tabletPrices = [0, 3, 5, 7, 8, 9, 10, 11, 12, 13, 14];
  const tabletPrice = (quantity) => quantity <= 10 ? tabletPrices[quantity] : quantity + 4;
  const couponInput = document.querySelector("#coupon-code");
  const couponMessage = document.querySelector("#coupon-message");
  let couponApplied = false;
  const calculatePricing = (booking, tablets) => {
    const rentalCents = Math.round((booking.valid ? booking.rent : 0) * 100);
    const tabletsCents = Math.round(tabletPrice(tablets) * 100);
    const discountCents = couponApplied && booking.valid ? Math.round(rentalCents * 27 / 100) : 0;
    return { rentalCents, discountCents, discountedRentalCents: rentalCents - discountCents, tabletsCents, totalCents: rentalCents - discountCents + tabletsCents };
  };
  const formatCents = (cents) => formatMoney.format(cents / 100);
  const applyCoupon = () => {
    const isValid = couponInput.value.trim().toUpperCase() === "WELKOM27";
    couponApplied = isValid;
    couponMessage.hidden = false;
    couponMessage.classList.toggle("is-success", isValid);
    couponMessage.textContent = isValid
      ? "Kortingscode WELKOM27 is toegepast."
      : "Deze kortingscode is niet geldig. Controleer de code en probeer het opnieuw.";
    updateSummary();
  };
  const clampTabletQuantity = () => {
    const quantity = Math.min(20, Math.max(0, Number.parseInt(tabletQuantity.value, 10) || 0));
    tabletQuantity.value = String(quantity);
    return quantity;
  };
  const dateFromInput = (value) => {
    if (!value) return null;
    const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value.trim());
    if (!match) return null;
    const [, dayText, monthText, yearText] = match;
    const date = new Date(Number(yearText), Number(monthText) - 1, Number(dayText));
    return date.getFullYear() === Number(yearText) && date.getMonth() === Number(monthText) - 1 && date.getDate() === Number(dayText) ? date : null;
  };
  const toInputDate = (date) => `${String(date.getDate()).padStart(2, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${date.getFullYear()}`;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  function setupCalendar(input) {
    const wrapper = input.closest(".date-input-wrap");
    const toggle = wrapper.querySelector("[data-calendar-toggle]");
    const picker = wrapper.querySelector(".date-picker");
    const monthTitle = picker.querySelector(".calendar-heading strong");
    const daysGrid = picker.querySelector(".calendar-days");
    let shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    function renderCalendar() {
      monthTitle.textContent = formatCalendarMonth.format(shownMonth);
      daysGrid.replaceChildren();
      const firstDay = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), 1);
      const offset = (firstDay.getDay() + 6) % 7;
      for (let blank = 0; blank < offset; blank += 1) {
        const spacer = document.createElement("span");
        spacer.setAttribute("aria-hidden", "true");
        daysGrid.append(spacer);
      }
      const dayCount = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + 1, 0).getDate();
      const selectedDate = dateFromInput(input.value);
      for (let day = 1; day <= dayCount; day += 1) {
        const date = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), day);
        const button = document.createElement("button");
        button.type = "button";
        button.className = "calendar-day";
        button.textContent = String(day);
        button.setAttribute("aria-label", formatDate.format(date));
        button.disabled = input === startDate ? date < today : date <= (dateFromInput(startDate.value) || today);
        if (selectedDate && date.getTime() === selectedDate.getTime()) button.classList.add("is-selected");
        if (date.getTime() === today.getTime()) button.classList.add("is-today");
        button.addEventListener("click", () => {
          input.value = toInputDate(date);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
          closeCalendar();
          input.focus();
        });
        daysGrid.append(button);
      }
    }

    function openCalendar() {
      if (input.disabled) return;
      const selectedDate = dateFromInput(input.value);
      const initialDate = selectedDate || today;
      shownMonth = new Date(initialDate.getFullYear(), initialDate.getMonth(), 1);
      renderCalendar();
      picker.hidden = false;
      input.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-expanded", "true");
    }

    function closeCalendar() {
      picker.hidden = true;
      input.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.setAttribute("aria-expanded", "false");
    toggle.addEventListener("click", () => picker.hidden ? openCalendar() : closeCalendar());
    picker.querySelector("[data-calendar-prev]").addEventListener("click", () => {
      shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() - 1, 1);
      renderCalendar();
    });
    picker.querySelector("[data-calendar-next]").addEventListener("click", () => {
      shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + 1, 1);
      renderCalendar();
    });
    document.addEventListener("click", (event) => {
      if (!wrapper.contains(event.target)) closeCalendar();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !picker.hidden) {
        closeCalendar();
        toggle.focus();
      }
    });
    input.addEventListener("input", renderCalendar);
    input.addEventListener("change", renderCalendar);
  }

  setupCalendar(startDate);
  setupCalendar(endDate);

  function getBooking() {
    const start = dateFromInput(startDate.value);
    const end = dateFromInput(endDate.value);
    const result = { start, end, days: 0, rent: 0, valid: false, message: "" };
    if (startDate.value && !start) {
      result.message = "Vul de datum in als dd-mm-jjjj en kies een geldige datum.";
      return result;
    }
    if (endDate.value && !end) {
      result.message = "Vul de einddatum in als dd-mm-jjjj en kies een geldige datum.";
      return result;
    }
    if (start && start < today) {
      result.message = "Kies een datum vanaf vandaag.";
      return result;
    }
    if (start && end && end <= start) {
      result.message = "Kies een einddatum na de startdatum.";
      return result;
    }
    if (!start || !end) return result;
    result.days = Math.round((end - start) / 86400000);
    result.rent = rentalPrice(result.days);
    result.valid = true;
    result.end = end;
    return result;
  }

  function updateSummary() {
    const booking = getBooking();
    const tablets = clampTabletQuantity();
    const pricing = calculatePricing(booking, tablets);
    const dateValidationMessage = document.querySelector("#date-validation-message");
    dateValidationMessage.textContent = booking.message;
    dateValidationMessage.hidden = !booking.message;
    const rentalPriceResult = document.querySelector("#rental-price-result");
    rentalPriceResult.hidden = !booking.valid;
    if (booking.valid) {
      document.querySelector("#rental-days-text").textContent = `Je huurt de tapijtreiniger ${booking.days} ${booking.days === 1 ? "dag" : "dagen"}.`;
      document.querySelector("#rental-price-value").textContent = formatCents(pricing.rentalCents);
      document.querySelector("#rental-price-average").textContent = `Gemiddeld ${formatCents(pricing.rentalCents / booking.days)} per dag.`;
    }
    document.querySelector("#summary-period").textContent = booking.valid
      ? `${booking.days} ${booking.days === 1 ? "dag" : "dagen"} · ${formatDate.format(booking.start)} t/m ${formatDate.format(booking.end)}`
      : booking.message || "Kies je datum";
    document.querySelector("#summary-rental").textContent = formatCents(pricing.rentalCents);
    document.querySelector("#summary-tablets").textContent = tablets ? `${tablets} ${tablets === 1 ? "tablet" : "tabletten"} · ${formatCents(pricing.tabletsCents)}` : "Niet geselecteerd";
    document.querySelector("#tablet-price-count").textContent = `${tablets} ${tablets === 1 ? "tablet" : "tabletten"}`;
    document.querySelector("#tablet-price-total").textContent = formatCents(pricing.tabletsCents);
    document.querySelector("#tablet-price-average").textContent = tablets ? `Gemiddeld ${formatCents(pricing.tabletsCents / tablets)} per tablet` : "Kies tabletten voor je gemiddelde prijs";
    const originalTotal = pricing.rentalCents + pricing.tabletsCents;
    const summaryTotalOriginal = document.querySelector("#summary-total-original");
    summaryTotalOriginal.textContent = formatCents(originalTotal);
    summaryTotalOriginal.hidden = !couponApplied || !booking.valid;
    document.querySelector("#summary-total").textContent = booking.valid ? formatCents(pricing.totalCents) : "Kies datum";
    const summarySavings = document.querySelector("#summary-savings");
    summarySavings.hidden = !couponApplied || !booking.valid;
    summarySavings.textContent = couponApplied && booking.valid
      ? `Je bespaart ${formatCents(pricing.discountCents)} (27%).`
      : "";
    if (couponApplied) {
      couponMessage.textContent = "Kortingscode WELKOM27 is toegepast.";
    }
    const validStart = dateFromInput(startDate.value);
    const validEnd = dateFromInput(endDate.value);
    const startError = startDate.value && !validStart
      ? "Vul de datum in als dd-mm-jjjj en kies een geldige datum."
      : booking.message.includes("vanaf vandaag") ? booking.message : "";
    const endError = endDate.value && !validEnd
      ? "Vul de einddatum in als dd-mm-jjjj en kies een geldige datum."
      : booking.message.includes("einddatum") && validStart ? booking.message : "";
    startDate.setCustomValidity(startError);
    endDate.setCustomValidity(endError);
  }

  const updateDates = () => {
    bookingError.hidden = true;
    updateSummary();
  };
  const updateEndDate = () => {
    bookingError.hidden = true;
    updateSummary();
  };
  startDate.addEventListener("change", updateDates);
  startDate.addEventListener("input", updateDates);
  endDate.addEventListener("change", updateEndDate);
  endDate.addEventListener("input", updateEndDate);
  tabletQuantity.addEventListener("input", updateSummary);
  tabletQuantity.addEventListener("change", updateSummary);
  document.querySelector("#coupon-apply").addEventListener("click", applyCoupon);
  couponInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      applyCoupon();
    }
  });
  couponInput.addEventListener("input", () => {
    if (couponApplied && couponInput.value.trim().toUpperCase() !== "WELKOM27") {
      couponApplied = false;
      couponMessage.hidden = true;
      updateSummary();
    }
  });
  const tabletInfoToggle = document.querySelector(".tablet-info-toggle");
  const tabletInfo = document.querySelector("#tablet-info");
  tabletInfoToggle.addEventListener("click", () => {
    const open = tabletInfoToggle.getAttribute("aria-expanded") !== "true";
    tabletInfoToggle.setAttribute("aria-expanded", String(open));
    tabletInfo.hidden = !open;
  });
  document.querySelectorAll("[data-tablet-step]").forEach((button) => {
    button.addEventListener("click", () => {
      tabletQuantity.value = String(Math.min(20, Math.max(0, clampTabletQuantity() + Number(button.dataset.tabletStep))));
      updateSummary();
    });
  });
  updateSummary();

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    bookingError.hidden = true;
    if (!termsConsent.checked) {
      bookingError.textContent = "Je moet akkoord gaan met de algemene voorwaarden voordat je je reserveringsaanvraag kunt versturen.";
      bookingError.hidden = false;
      termsConsent.focus();
      return;
    }
    const booking = getBooking();
    updateSummary();
    if (!booking.valid) {
      if (!startDate.value || !dateFromInput(startDate.value) || booking.message.includes("vanaf vandaag")) startDate.reportValidity();
      else endDate.reportValidity();
      return;
    }
    if (!bookingForm.reportValidity()) return;

    const tablets = clampTabletQuantity();
    const pricing = calculatePricing(booking, tablets);
    const data = new FormData(bookingForm);
    const message = [
      "Hallo! Ik wil graag een Kärcher Puzzi 8/1 huren.",
      "",
      `Naam: ${data.get("name")}`,
      `Telefoonnummer: ${data.get("phone")}`,
      `E-mailadres: ${data.get("email")}`,
      `Straatnaam: ${data.get("street")}`,
      `Postcode: ${data.get("postcode")}`,
      `Huisnummer: ${data.get("houseNumber")}`,
      `Toevoeging: ${data.get("addition") || "Geen"}`,
      `Woonplaats: ${data.get("city")}`,
      `Opmerkingen: ${data.get("notes") || "Geen"}`,
      `Gewenste huurperiode: ${booking.days} ${booking.days === 1 ? "dag" : "dagen"}`,
      `Gewenste datum: ${formatDate.format(booking.start)} t/m ${formatDate.format(booking.end)}`,
      `Oorspronkelijke huurprijs: ${formatCents(pricing.rentalCents)}`,
      ...(couponApplied ? [`Kortingscode: WELKOM27`, `Korting: 27% (${formatCents(pricing.discountCents)})`, `Huurprijs na korting: ${formatCents(pricing.discountedRentalCents)}`] : []),
      "Let op: eventuele bezorgkosten worden nog apart afgestemd.",
      "",
      "Aanvullende producten:",
      `Aantal Kärcher RM 760 reinigingstabletten: ${tablets}`,
      `Prijs reinigingstabletten: ${formatCents(pricing.tabletsCents)}`,
      `Accessoires: ${formatCents(0)}`,
      "Bezorgkosten: Nog af te stemmen",
      "",
      `Totale indicatieve prijs na korting: ${formatCents(pricing.totalCents)}`,
      "Ik heb de algemene voorwaarden gelezen en ga hiermee akkoord.",
      "",
      "Kun je de beschikbaarheid bevestigen? Ik begrijp dat dit een aanvraag is en nog geen definitieve reservering."
    ].join("\n");
    const whatsappUrl = `https://wa.me/${cleanWhatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });
}

// Losstaande RM 760 tabletcalculator; deze leest of wijzigt geen reserveringsvelden.
const tabletCalculator = document.querySelector(".tablet-calculator");
if (tabletCalculator) {
  const toggle = tabletCalculator.querySelector(".tablet-calculator-toggle");
  const panel = tabletCalculator.querySelector(".tablet-calculator-panel");
  const surfaceSelect = tabletCalculator.querySelector("#cleaning-surface");
  const soilSelect = tabletCalculator.querySelector("#cleaning-soil");
  const dimensions = tabletCalculator.querySelector("#calculator-dimensions");
  const quantityFields = tabletCalculator.querySelector("#calculator-quantity");
  const quantityInput = tabletCalculator.querySelector("#surface-quantity");
  const quantityLabel = tabletCalculator.querySelector("#surface-quantity-label");
  const quantityHint = tabletCalculator.querySelector("#surface-quantity-hint");
  const result = tabletCalculator.querySelector("#calculator-result");
  const fixedAreas = { sofa2: 4, sofa3: 6, corner: 9, chair: 2, "dining-chair": 1 };
  const names = { sofa2: "2-zitsbank", sofa3: "3-zitsbank", corner: "hoekbank", chair: "fauteuil", "dining-chair": "eetkamerstoel", carpet: "vloerkleed of tapijt", car: "autostoel", mattress: "matras" };
  const readNumber = (selector) => Number.parseFloat(tabletCalculator.querySelector(selector).value.replace(",", "."));

  function updateCalculator() {
    const surface = surfaceSelect.value;
    dimensions.hidden = surface !== "carpet";
    quantityFields.hidden = surface !== "car" && surface !== "mattress";
    if (surface === "car" || surface === "mattress") {
      quantityLabel.textContent = surface === "car" ? "Aantal autostoelen" : "Aantal matrassen";
      quantityHint.textContent = surface === "car"
        ? "We rekenen met 1 autostoel als 1 fauteuil."
        : "We rekenen met een standaard eenpersoonsmatras van 90 × 200 cm.";
    }
    result.hidden = true;
    result.replaceChildren();
    if (!surface || !soilSelect.value) return;
    let area = fixedAreas[surface];
    let quantity = 1;
    if (surface === "carpet") {
      const length = readNumber("#surface-length");
      const width = readNumber("#surface-width");
      if (!Number.isFinite(length) || length <= 0 || !Number.isFinite(width) || width <= 0) return;
      area = length * width;
    } else if (surface === "car" || surface === "mattress") {
      quantity = Number(quantityInput.value);
      if (!Number.isInteger(quantity) || quantity < 1) return;
      area = (surface === "car" ? fixedAreas.chair : 1.8) * quantity;
    }
    const tablets = Math.ceil(area / (soilSelect.value === "heavy" ? 4 : 6));
    const line = document.createElement("strong");
    const surfaceName = surface === "car" || surface === "mattress"
      ? `${quantity} ${names[surface]}${quantity === 1 ? "" : "en"}`
      : names[surface];
    line.textContent = `Voor jouw ${surfaceName} heb je ongeveer ${tablets} ${tablets === 1 ? "Kärcher RM 760 reinigingstablet" : "Kärcher RM 760 reinigingstabletten"} nodig.`;
    const note = document.createElement("p");
    note.textContent = "De Kärcher Puzzi 8/1 gebruikt 1 tablet per 4 liter water. Gebruik niet meer reinigingsmiddel dan nodig. Dit is een richtlijn; het werkelijke verbruik hangt af van de stof en vervuiling.";
    result.append(line);
    if (surface === "car" || surface === "mattress") {
      const assumption = document.createElement("p");
      assumption.textContent = quantityHint.textContent;
      result.append(assumption);
    }
    result.append(note);
    result.hidden = false;
  }

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    if (open) surfaceSelect.focus();
  });
  tabletCalculator.querySelector(".tablet-calculator-close").addEventListener("click", () => {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  });
  tabletCalculator.addEventListener("input", updateCalculator);
  tabletCalculator.addEventListener("change", updateCalculator);
}
