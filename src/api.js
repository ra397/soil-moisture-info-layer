const SOIL_DATA_URL = '/ifis2025/api3/soil/data/';
const HS_LIST_URL = '/ifis2025/api2/getHsList/';
/**
 * Fetch the raw soil moisture payload.
 *
 * Response shape (one single-key object per day):
 *   [ { "2026-11-18": { "3001": { surface: 31.42, deep: 31.53 }, ... } }, ... ]
 *
 * @param {object} [options]
 * @param {AbortSignal} [options.signal] - optional signal to cancel the request
 * @returns {Promise<Array<Record<string, Record<string, {surface: number, deep: number}>>>>}
 */
export async function fetchSoilData({ signal } = {}) {
    const response = await fetch(SOIL_DATA_URL, {
        signal,
        headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
        throw new Error(`Soil data request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
}

export async function getHSList() {
    const response = await fetch(HS_LIST_URL, {
        headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
        throw new Error(`Hydrostation list request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
}