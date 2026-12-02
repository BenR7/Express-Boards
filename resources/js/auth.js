

// Set hidden status for buttons based on auth
export function updateAuthUI(user) 
{
    const isLoggedIn = !!user;
    const isAdmin = user?.role === 'admin';

    document.querySelectorAll('[auth-only]').forEach(element => {
        element.hidden = !isLoggedIn;
    });

    document.querySelectorAll('[guest-only]').forEach(element => {
        element.hidden = isLoggedIn;
    });

    document.querySelectorAll('[admin-only]').forEach(element => {
        element.hidden = !isAdmin;
    });

    const username = document.getElementById('username');

    if (username) {
        username.textContent = user?.name ?? '';
        username.hidden = !isLoggedIn;
    }
}

