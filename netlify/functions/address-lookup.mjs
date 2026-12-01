const PDOK_URL = "https://api.pdok.nl/bzk/locatieserver/search/v3_1/free";
const NOT_FOUND = "We kunnen dit adres niet automatisch vinden. Controleer je postcode en huisnummer.";

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, private",
    "X-Content-Type-Options": "nosniff"
  }
});

const normalize = (value) => String(value || "").replace(/\s+/g, "").toUpperCase();

function addressMatches(doc, postcode, houseNumber, addition) {
  if (normalize(doc.postcode) !== postcode) return false;
  const numberMatch = /^(\d+)(.*)$/.exec(normalize(houseNumber));
  if (!numberMatch || String(doc.huisnummer) !== numberMatch[1]) return false;
  const requested = `${numberMatch[1]}${numberMatch[2]}${normalize(addition)}`;
  const suffix = `${normalize(doc.huisletter)}${normalize(doc.huisnummertoevoeging)}`;
  return [normalize(doc.huis_nlt), `${String(doc.huisnummer)}${suffix}`].includes(requested);
}

async function readPdokJson(response) {
  const contentType = response.headers.get("content-type") || "";
  if (!response.ok || !/application\/(?:[\w.+-]*\+)?json\b/i.test(contentType)) {
    const body = await response.text();
    console.error("PDOK address lookup failed", { status: response.status, contentType, response: body.slice(0, 300) });
    throw new Error("PDOK returned an unavailable or non-JSON response");
  }
  const body = await response.text();
  try { return JSON.parse(body); } catch (error) {
    console.error("PDOK returned malformed JSON", { status: response.status, contentType, message: error.message });
    throw new Error("PDOK returned invalid JSON");
  }
}

export default async (request) => {
  const url = new URL(request.url);
  if (request.method !== "GET") return json({ error: "Deze aanvraagmethode wordt niet ondersteund." }, 405);
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return json({ error: "Dit verzoek is niet toegestaan." }, 403);

  const postcode = normalize(url.searchParams.get("postcode"));
  const houseNumber = (url.searchParams.get("houseNumber") || "").trim();
  const addition = (url.searchParams.get("addition") || "").trim();
  if (!/^\d{4}[A-Z]{2}$/.test(postcode) || !/^\d{1,5}[A-Z]?(?:-[A-Z0-9]+)?$/i.test(houseNumber) || addition.length > 10) {
    return json({ error: "Vul een geldige Nederlandse postcode en een geldig huisnummer in." }, 400);
  }

  try {
    const pdokUrl = new URL(PDOK_URL);
    const houseNumberBase = /^(\d+)/.exec(normalize(houseNumber))?.[1];
    pdokUrl.searchParams.set("q", "type:adres");
    pdokUrl.searchParams.append("fq", `postcode:${postcode}`);
    pdokUrl.searchParams.append("fq", `huisnummer:${houseNumberBase}`);
    pdokUrl.searchParams.set("rows", "50");
    pdokUrl.searchParams.set("fl", "type,postcode,huisnummer,huisletter,huisnummertoevoeging,huis_nlt,straatnaam,woonplaatsnaam");
    const response = await fetch(pdokUrl, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10000)
    });
    const data = await readPdokJson(response);
    const docs = data.response?.docs;
    if (!Array.isArray(docs)) throw new Error("PDOK returned an unexpected response structure");
    const address = docs.find((doc) => addressMatches(doc, postcode, houseNumber, addition));
    if (!address) return json({ error: NOT_FOUND }, 404);

    const houseNumberLabel = String(address.huis_nlt || `${address.huisnummer}${address.huisletter || ""}${address.huisnummertoevoeging || ""}`).trim();
    if (!address.straatnaam || !address.woonplaatsnaam || !houseNumberLabel) {
      console.error("PDOK matched an address without required display fields");
      return json({ error: "Het adres kan momenteel niet worden weergegeven. Probeer het later opnieuw." }, 502);
    }
    return json({
      streetName: address.straatnaam,
      houseNumberLabel,
      postcode: address.postcode,
      city: address.woonplaatsnaam
    });
  } catch (error) {
    console.error("PDOK address lookup request failed", { name: error.name, message: error.message });
    return json({ error: "We kunnen dit adres momenteel niet automatisch vinden. Probeer het later opnieuw." }, 502);
  }
};
