window.FormDraft = (function () {
  function getKey(formKey) {
    return `fieldforms_draft_v1:${formKey}`;
  }

  function save(formKey, data) {
    try {
      localStorage.setItem(
        getKey(formKey),
        JSON.stringify({
          savedAt: new Date().toISOString(),
          data
        })
      );
      return true;
    } catch (_) {
      return false;
    }
  }

  function load(formKey) {
    try {
      const raw = localStorage.getItem(getKey(formKey));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.data ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function clear(formKey) {
    try {
      localStorage.removeItem(getKey(formKey));
    } catch (_) {}
  }

  function formatSavedTime(isoStr) {
    if (!isoStr) return "";
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  return {
    save,
    load,
    clear,
    formatSavedTime
  };
})();