import http from 'k6/http';
import { sleep, check, group } from 'k6';

export let options = {
    stages: [
        { duration: '10s', target: 10 },
        { duration: '20s', target: 100 },
        { duration: '10s', target: 0 },
    ],
};

export default function () {
    // Health check (Stocks service)
    group('Health check', function () {
        let res = http.get('http://localhost:5002/api/health');
        check(res, { 'status is 200': (r) => r.status === 200 });
    });

    // Register and login (Auth service)
    group('Register and login', function () {
        let username = `user_${Math.random().toString(36).substring(2, 10)}`;
        let payload = JSON.stringify({
            username: username,
            email: `${username}@example.com`,
            password: 'testpass'
        });
        let params = { headers: { 'Content-Type': 'application/json' } };
        let reg = http.post('http://localhost:5001/api/auth/register', payload, params);
        check(reg, { 'register status is 201 or 400': (r) => r.status === 201 || r.status === 400 });

        let login = http.post('http://localhost:5001/api/auth/login', JSON.stringify({
            username: username,
            password: 'testpass'
        }), params);
        check(login, { 'login status is 200 or 401': (r) => r.status === 200 || r.status === 401 });
    });

    // Stock scan (Stocks service)
    group('Stock scan', function () {
        let scanPayload = JSON.stringify({
            marketCapRange: [0, 1000000000],
            peRatioRange: [0, 100],
            minEarningsGrowth: 0,
            sector: "Technology"
        });
        let params = { headers: { 'Content-Type': 'application/json' } };
        let scan = http.post('http://localhost:5002/api/stocks/scan', scanPayload, params);
        check(scan, { 'scan status is 200': (r) => r.status === 200 });
    });

    // Watchlist groups (Watchlist service)
    group('Watchlist groups', function () {
        let res = http.get('http://localhost:5004/api/watchlist/groups');
        check(res, { 'status is 200 or 401': (r) => r.status === 200 || r.status === 401 });
    });

    sleep(1);
}