const STORAGE_KEY = 'utm';

/** The UTM of the current page, or else the one saved on an earlier page of the visit. */
export function getUTM() {
    return getURLUTM() || getSavedUTM();
}

/** Keeps the UTM of the current page, so that it survives moving to other pages. */
export function saveUTM() {
    const utm = getURLUTM();

    if (!utm) return;

    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(utm));
    } catch (error) {
        // The browser can block the storage, then only the current page's UTM counts
        console.warn('Failed to save the UTM', error);
    }
}

function getURLUTM() {
    const params = new URLSearchParams(window.location.search);

    const utm = {
        source: params.get('utm_source'),
        medium: params.get('utm_medium'),
        campaign: params.get('utm_campaign'),
        term: params.get('utm_term'),
        content: params.get('utm_content')
    };

    return Object.values(utm).filter(Boolean).length ? utm : undefined;
}

function getSavedUTM() {
    try {
        return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || undefined;
    } catch (error) {
        console.warn('Failed to read the saved UTM', error);
    }
}
