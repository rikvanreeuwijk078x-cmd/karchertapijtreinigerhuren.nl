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

// Toon de persoonlijke kennismaking één keer per browsersessie, na één seconde.
const welcomeCard = document.querySelector("#welcome-card");
if (welcomeCard) {
  const welcomeKey = "rik-welcome-dismissed-v1";
  const legacyWelcomeKey = "rik-welcome-shown";
  const forceWelcomeForTest = new URLSearchParams(window.location.search).get("welcome") === "1";
  // Oude versies bewaarden ook een status wanneer de melding alleen was getoond.
  // Die status mag de herstelde melding niet onbedoeld blijven verbergen.
  try { sessionStorage.removeItem(legacyWelcomeKey); } catch (_) { /* Sessie-opslag kan geblokkeerd zijn. */ }
  const closeWelcome = () => {
    welcomeCard.classList.remove("is-visible");
    welcomeCard.hidden = true;
  };
  welcomeCard.querySelector(".welcome-close").addEventListener("click", () => {
    try { sessionStorage.setItem(welcomeKey, "1"); } catch (_) { /* Opslag kan door browserinstellingen geblokkeerd zijn. */ }
    closeWelcome();
  });
  welcomeCard.querySelector(".welcome-link").addEventListener("click", () => {
    try { sessionStorage.setItem(welcomeKey, "1"); } catch (_) { /* Opslag kan door browserinstellingen geblokkeerd zijn. */ }
    closeWelcome();
  });
  window.setTimeout(() => {
    let dismissed = false;
    try { dismissed = sessionStorage.getItem(welcomeKey) === "1"; } catch (_) { /* Ga door zonder sessie-opslag. */ }
    const hashTarget = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    const isHomepageView = !hashTarget || hashTarget.dataset.view === "home";
    if (isHomepageView && (forceWelcomeForTest || !dismissed)) {
      welcomeCard.hidden = false;
      requestAnimationFrame(() => welcomeCard.classList.add("is-visible"));
    }
  }, 3000);
  window.addEventListener("hashchange", () => {
    if (window.location.hash !== "#home" && welcomeCard.classList.contains("is-visible")) closeWelcome();
  });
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
  const rentalPreset = document.querySelector("#rental-preset");
  const rentalPresetHint = document.querySelector("#rental-preset-hint");
  const tabletQuantity = document.querySelector("#tablet-quantity");
  const bookingError = document.querySelector("#booking-error");
  const postcodeInput = document.querySelector("#customer-postcode");
  const houseNumberInput = document.querySelector("#customer-house-number");
  const additionInput = document.querySelector("#customer-addition");
  const deliveryStatus = document.querySelector("#delivery-status");
  const deliveryResult = document.querySelector("#delivery-result");
  let recognizedAddress = null;
  let deliveryRequest = null;
  let deliveryTimer = 0;
  let lastDeliveryKey = "";
  const formatMoney = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });
  const formatDate = new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const formatCalendarMonth = new Intl.DateTimeFormat("nl-NL", { month: "long", year: "numeric" });
  const rentalPrices = [0, 40, 50, 70, 75, 80, 90, 95];
  const rentalPrice = (days) => days <= 7 ? rentalPrices[days] : 95 + (days - 7) * 10;
  const tabletPrices = [0, 3, 5, 7, 8, 9, 10, 11, 12, 13, 14];
  const tabletPrice = (quantity) => quantity <= 10 ? tabletPrices[quantity] : quantity + 4;
  const clampTabletQuantity = () => {
    const quantity = Math.min(20, Math.max(0, Number.parseInt(tabletQuantity.value, 10) || 0));
    tabletQuantity.value = String(quantity);
    return quantity;
  };
  const normalizePostcode = () => postcodeInput.value.replace(/\s+/g, "").toUpperCase();
  const currentDeliveryKey = () => `${normalizePostcode()}|${houseNumberInput.value.trim().toUpperCase()}|${additionInput.value.trim().toUpperCase()}`;
  const isValidDutchPostcode = () => /^\d{4}[A-Z]{2}$/.test(normalizePostcode());
  const setDeliveryStatus = (message) => {
    deliveryStatus.textContent = message;
    deliveryStatus.hidden = !message;
  };

  function showRecognizedAddress(address) {
    deliveryResult.replaceChildren();
    deliveryResult.className = "delivery-result is-address";
    const line = document.createElement("strong");
    line.className = "delivery-address-line";
    const check = document.createElement("span");
    check.setAttribute("aria-hidden", "true");
    check.textContent = "✓";
    line.append(check, document.createTextNode(`${address.streetName} ${address.houseNumberLabel} · ${address.city}`));
    deliveryResult.append(line);
    deliveryResult.hidden = false;
  }

  function requestAddressLookup() {
    window.clearTimeout(deliveryTimer);
    const key = currentDeliveryKey();
    if (key !== lastDeliveryKey) {
      deliveryRequest?.abort();
      deliveryRequest = null;
    }
    if (!isValidDutchPostcode() || !houseNumberInput.value.trim()) {
      recognizedAddress = null;
      lastDeliveryKey = "";
      deliveryResult.hidden = true;
      setDeliveryStatus(!normalizePostcode() || !houseNumberInput.value.trim()
        ? "Vul je postcode en huisnummer in."
        : "Vul een geldige Nederlandse postcode in, bijvoorbeeld 1234 AB.");
      return;
    }
    if (key === lastDeliveryKey) return;
    recognizedAddress = null;
    deliveryResult.hidden = true;
    setDeliveryStatus("Adres wordt opgezocht…");
    deliveryTimer = window.setTimeout(async () => {
      deliveryRequest?.abort();
      const controller = new AbortController();
      deliveryRequest = controller;
      lastDeliveryKey = key;
      try {
        const params = new URLSearchParams({ postcode: normalizePostcode(), houseNumber: houseNumberInput.value.trim(), addition: additionInput.value.trim() });
        const response = await fetch(`/api/address-lookup?${params}`, { signal: controller.signal, headers: { Accept: "application/json" } });
        const contentType = response.headers.get("content-type") || "";
        let payload = null;
        if (!response.ok) {
          console.error("Address lookup endpoint rejected the request", { status: response.status, contentType });
          if (/application\/(?:[\w.+-]*\+)?json\b/i.test(contentType)) {
            try { payload = await response.json(); } catch (error) {
              console.error("Address lookup endpoint returned invalid error JSON", { status: response.status, error: error.message });
            }
          }
          if (response.status === 404) {
            if (key !== currentDeliveryKey()) return;
            lastDeliveryKey = key;
            setDeliveryStatus("We kunnen dit adres niet automatisch vinden. Controleer je postcode en huisnummer.");
            return;
          }
          throw Object.assign(new Error("We kunnen dit adres momenteel niet automatisch vinden. Probeer het later opnieuw."), { safeForCustomer: true });
        }
        if (!/application\/(?:[\w.+-]*\+)?json\b/i.test(contentType)) {
          console.error("Address lookup endpoint returned a non-JSON response", { status: response.status, contentType });
          throw Object.assign(new Error("We kunnen dit adres momenteel niet automatisch vinden. Probeer het later opnieuw."), { safeForCustomer: true });
        }
        try { payload = await response.json(); } catch (error) {
          console.error("Address lookup endpoint returned invalid JSON", { status: response.status, contentType, error: error.message });
          throw Object.assign(new Error("We kunnen dit adres momenteel niet automatisch vinden. Probeer het later opnieuw."), { safeForCustomer: true });
        }
        if (typeof payload?.streetName !== "string" || !payload.streetName.trim() || typeof payload?.houseNumberLabel !== "string" || !payload.houseNumberLabel.trim() || typeof payload?.postcode !== "string" || typeof payload?.city !== "string" || !payload.city.trim()) {
          console.error("Address lookup endpoint returned incomplete address data", { status: response.status, contentType });
          throw Object.assign(new Error("We kunnen dit adres momenteel niet automatisch vinden. Probeer het later opnieuw."), { safeForCustomer: true });
        }
        if (key !== currentDeliveryKey()) return;
        recognizedAddress = { key, streetName: payload.streetName, houseNumberLabel: payload.houseNumberLabel, postcode: payload.postcode, city: payload.city };
        lastDeliveryKey = key;
        setDeliveryStatus("");
        showRecognizedAddress(recognizedAddress);
      } catch (error) {
        if (error.name === "AbortError" || key !== currentDeliveryKey()) return;
        console.error("Address lookup request failed", { name: error.name, message: error.message });
        recognizedAddress = null;
        setDeliveryStatus(error.safeForCustomer ? error.message : "We kunnen dit adres momenteel niet automatisch vinden. Probeer het later opnieuw.");
        deliveryResult.hidden = true;
      } finally {
        if (deliveryRequest === controller) {
          deliveryRequest = null;
        }
      }
    }, 500);
  }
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
    const tabletsTotal = tabletPrice(tablets);
    const accessoryTotal = tabletsTotal;
    const total = booking.valid ? booking.rent + accessoryTotal : null;
    const dateValidationMessage = document.querySelector("#date-validation-message");
    dateValidationMessage.textContent = booking.message;
    dateValidationMessage.hidden = !booking.message;
    const rentalPriceResult = document.querySelector("#rental-price-result");
    rentalPriceResult.hidden = !booking.valid;
    if (booking.valid) {
      document.querySelector("#rental-days-text").textContent = `Je huurt de tapijtreiniger ${booking.days} ${booking.days === 1 ? "dag" : "dagen"}.`;
      document.querySelector("#rental-price-value").textContent = formatMoney.format(booking.rent);
      document.querySelector("#rental-price-average").textContent = `Gemiddeld ${formatMoney.format(booking.rent / booking.days)} per dag.`;
    }
    document.querySelector("#summary-period").textContent = booking.valid
      ? `${booking.days} ${booking.days === 1 ? "dag" : "dagen"} · ${formatDate.format(booking.start)} t/m ${formatDate.format(booking.end)}`
      : booking.message || "Kies je datum";
    document.querySelector("#summary-rental").textContent = formatMoney.format(booking.rent);
    document.querySelector("#summary-tablets").textContent = tablets ? `${tablets} ${tablets === 1 ? "tablet" : "tabletten"} · ${formatMoney.format(tabletsTotal)}` : "Niet geselecteerd";
    document.querySelector("#tablet-price-count").textContent = `${tablets} ${tablets === 1 ? "tablet" : "tabletten"}`;
    document.querySelector("#tablet-price-total").textContent = formatMoney.format(tabletsTotal);
    document.querySelector("#tablet-price-average").textContent = tablets ? `Gemiddeld ${formatMoney.format(tabletsTotal / tablets)} per tablet` : "Kies tabletten voor je gemiddelde prijs";
    document.querySelector("#summary-total").textContent = total !== null ? formatMoney.format(total) : "Kies datum";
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

  const setEndDateFromPreset = () => {
    const days = Number(rentalPreset.value);
    const start = dateFromInput(startDate.value);
    if (!days || !start) return;
    const end = new Date(start);
    end.setDate(end.getDate() + days);
    endDate.value = toInputDate(end);
  };
  const updateDates = () => {
    bookingError.hidden = true;
    if (rentalPreset.value) setEndDateFromPreset();
    updateSummary();
  };
  const updateEndDate = () => {
    bookingError.hidden = true;
    const start = dateFromInput(startDate.value);
    const end = dateFromInput(endDate.value);
    if (rentalPreset.value && start && end) {
      const selectedDays = Math.round((end - start) / 86400000);
      if (selectedDays !== Number(rentalPreset.value)) {
        rentalPreset.value = "";
        rentalPresetHint.hidden = true;
      }
    }
    updateSummary();
  };
  startDate.addEventListener("change", updateDates);
  startDate.addEventListener("input", updateDates);
  endDate.addEventListener("change", updateEndDate);
  endDate.addEventListener("input", updateEndDate);
  rentalPreset.addEventListener("change", () => {
    rentalPresetHint.hidden = !rentalPreset.value;
    if (rentalPreset.value) setEndDateFromPreset();
    updateSummary();
  });
  document.querySelectorAll(".price-card [data-rental-preset]").forEach((link) => {
    link.addEventListener("click", () => {
      rentalPreset.value = link.dataset.rentalPreset;
      rentalPreset.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });
  tabletQuantity.addEventListener("input", updateSummary);
  tabletQuantity.addEventListener("change", updateSummary);
  [postcodeInput, houseNumberInput, additionInput].forEach((input) => {
    input.addEventListener("input", requestAddressLookup);
    input.addEventListener("change", requestAddressLookup);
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
    if (!recognizedAddress || recognizedAddress.key !== currentDeliveryKey()) {
      bookingError.textContent = "Vul een geldig bezorgadres in en wacht tot we het adres hebben herkend.";
      bookingError.hidden = false;
      postcodeInput.focus();
      return;
    }
    if (!bookingForm.reportValidity()) return;

    const tablets = clampTabletQuantity();
    const tabletsTotal = tabletPrice(tablets);
    const total = booking.rent + tabletsTotal;
    const data = new FormData(bookingForm);
    const message = [
      "Hallo! Ik wil graag een Kärcher Puzzi 8/1 huren.",
      "",
      `Naam: ${data.get("name")}`,
      `Telefoonnummer: ${data.get("phone")}`,
      `Gewenste huurperiode: ${booking.days} ${booking.days === 1 ? "dag" : "dagen"}`,
      `Gewenste datum: ${formatDate.format(booking.start)} t/m ${formatDate.format(booking.end)}`,
      `Huurprijs: ${formatMoney.format(booking.rent)}`,
      `E-mailadres: ${data.get("email")}`,
      "Bezorgadres:",
      `${recognizedAddress.streetName} ${recognizedAddress.houseNumberLabel}`,
      `${recognizedAddress.postcode} ${recognizedAddress.city}`,
      "Let op: eventuele bezorgkosten worden nog apart afgestemd.",
      "",
      "Aanvullende producten:",
      `Aantal Kärcher RM 760 reinigingstabletten: ${tablets}`,
      `Prijs reinigingstabletten: ${formatMoney.format(tabletsTotal)}`,
      "",
      `Totale indicatieve prijs: ${formatMoney.format(total)}`,
      "Ik heb de algemene voorwaarden gelezen en ga hiermee akkoord.",
      `Opmerkingen: ${data.get("notes") || "Geen"}`,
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
