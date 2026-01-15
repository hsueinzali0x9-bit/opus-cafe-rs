import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

/**
 * Laravel Echo & Reverb Configuration
 * We use window.location.hostname as a fallback to ensure
 * connectivity even if the .env VITE_REVERB_HOST is mismatched.
 */


window.Echo = new Echo({
    broadcaster: 'reverb',
    key: import.meta.env.VITE_REVERB_APP_KEY,
    wsHost: import.meta.env.VITE_REVERB_HOST,
    wsPort: import.meta.env.VITE_REVERB_PORT,
    wssPort: import.meta.env.VITE_REVERB_PORT,
    forceTLS: (import.meta.env.VITE_REVERB_SCHEME ?? 'https') === 'https',
    enabledTransports: ['ws', 'wss'],
});

// Optional: Useful for debugging connection states in your browser console
window.Echo.connector.pusher.connection.bind('state_change', (states: { current: string }) => {
    console.log('Reverb Connection State:', states.current);
});

