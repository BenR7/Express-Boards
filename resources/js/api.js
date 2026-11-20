
// Store the api token in session storage
export async function apiFetch(url, options = {}) {
    const token = sessionStorage.getItem('token');

    return fetch(url, {
        ...options,
        headers: {
            ...options.headers,
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });
}