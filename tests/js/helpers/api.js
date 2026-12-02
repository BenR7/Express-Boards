
const API_URL = process.env.API_BASE_URL || 'http://127.0.0.1:8000/api';

// Helper method for setting request headers and token
export async function apiRequest(endpoint, {
    method = 'GET',
    token = null,
    body = null,
    formData = false,
} = {}) {
    const headers = {
        Accept: 'application/json',
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    if (body && !formData) {
        headers['Content-Type'] = 'application/json';
    }

    // Supports json or formdata for images
    return fetch(`${API_URL}${endpoint}`, {
        method,
        headers,
        body: body
            ? formData ? body : JSON.stringify(body)
            : undefined,
    });
}
