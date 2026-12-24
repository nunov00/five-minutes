// Shared Feedback screening. Run before preview and verify again at the adapter.
export function screenExample(value: string) {
  const cleaned=value.normalize('NFKC').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,' ').trim()
    .replace(/(?:https?:\/\/|www\.)[^\s]+/gi,'[link removed]')
    .replace(/[^\s@]+\s*@\s*[^\s@]+/gu,'[email removed]')
    .replace(/(?:\+?\d[\s().-]*){7,}/gu,'[number removed] ')
    .replace(/@[a-z\d_.-]{2,}/ig,'[handle removed]')
    .replace(/\b(password|passcode|secret|token|key)\s*[=:]\s*\S+/ig,'[secret removed]')
    .replace(/[\da-z_=-]{32,}/ig,'[long code removed]').trim();
  return cleaned
    .replace(/\b(?:my name is|i am called|call me)\s+\p{L}+(?:[ \t]+\p{Lu}\p{L}+)?/giu,'[name removed]')
    .replace(/\b(?:[a-z0-9._%+-]+)\s+(?:at|\[at\])\s+[a-z0-9.-]+\s+(?:dot|\[dot\])\s+[a-z]{2,}\b/ig,'[email removed]');
}
