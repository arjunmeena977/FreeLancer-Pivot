export const triggerGoogleTranslate = (langCode) => {
  // Map internal language codes to Google Translate codes if necessary
  const mapCodes = {
    "zh": "zh-CN"
  };
  
  const googleLangCode = mapCodes[langCode] || langCode;
  
  const select = document.querySelector(".goog-te-combo");
  if (select) {
    select.value = googleLangCode;
    select.dispatchEvent(new Event("change"));
  }
};
