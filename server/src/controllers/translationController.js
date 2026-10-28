const { env } = require("../config/env");

const GOOGLE_TRANSLATE_URL = "https://translation.googleapis.com/language/translate/v2";
const MAX_TEXTS = 100;
const MAX_TEXT_LENGTH = 5000;
const MAX_TOTAL_LENGTH = 18000;

function decodeGoogleEntities(value) {
  const namedEntities = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    "#39": "'"
  };

  return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|#39);/gi, (entity, code) => {
    if (code[0] !== "#") {
      return namedEntities[code.toLowerCase()] || entity;
    }

    const number = code[1].toLowerCase() === "x"
      ? Number.parseInt(code.slice(2), 16)
      : Number.parseInt(code.slice(1), 10);
    return Number.isFinite(number) ? String.fromCodePoint(number) : entity;
  });
}

async function translateTexts(req, res) {
  if (!env.googleTranslateApiKey) {
    return res.status(503).json({ message: "Translation service is not configured." });
  }

  const { targetLanguage, texts } = req.body || {};
  const isValidTexts =
    Array.isArray(texts) &&
    texts.length > 0 &&
    texts.length <= MAX_TEXTS &&
    texts.every((text) => typeof text === "string" && text.length > 0 && text.length <= MAX_TEXT_LENGTH) &&
    texts.reduce((total, text) => total + text.length, 0) <= MAX_TOTAL_LENGTH;

  if (targetLanguage !== "ja" || !isValidTexts) {
    return res.status(400).json({ message: "A valid Japanese translation request is required." });
  }

  try {
    const url = new URL(GOOGLE_TRANSLATE_URL);
    url.searchParams.set("key", env.googleTranslateApiKey);

    const providerResponse = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        q: texts,
        source: "en",
        target: "ja",
        format: "text"
      })
    });

    if (!providerResponse.ok) {
      console.error(`Google Cloud Translation returned status ${providerResponse.status}.`);
      return res.status(502).json({ message: "The translation provider could not complete the request." });
    }

    const providerResult = await providerResponse.json();
    const translations = providerResult?.data?.translations;
    if (
      !Array.isArray(translations) ||
      translations.length !== texts.length ||
      !translations.every((item) => typeof item?.translatedText === "string")
    ) {
      console.error("Google Cloud Translation returned an invalid response.");
      return res.status(502).json({ message: "The translation provider returned an invalid response." });
    }

    return res.json({
      translations: translations.map((item) => decodeGoogleEntities(item.translatedText))
    });
  } catch (error) {
    console.error(
      "Google Cloud Translation request failed.",
      error instanceof Error ? error.message : "Unknown error."
    );
    return res.status(502).json({ message: "The translation provider could not complete the request." });
  }
}

module.exports = { translateTexts };
