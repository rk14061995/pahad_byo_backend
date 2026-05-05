# Uttarakhand Shaadi Backend (Local Dev)

This is a lightweight Node.js backend for local Flutter development.

## 1) Install and start

```bash
cd backend
npm install
npm run dev
```

Server runs on `http://localhost:3000`.

## 2) Run Flutter app against this backend

Use your machine LAN IP for real device testing:

```bash
flutter run \
  --dart-define=API_URL=http://<YOUR_LAN_IP>:3000/api \
  --dart-define=SOCKET_URL=http://<YOUR_LAN_IP>:3000
```

For Android emulator, this also works:

```bash
flutter run \
  --dart-define=API_URL=http://10.0.2.2:3000/api \
  --dart-define=SOCKET_URL=http://10.0.2.2:3000
```

## Notes

- Data is in-memory only (resets on server restart).
- Includes endpoints used by app:
  - auth (`/auth/*`)
  - profile (`/profile/*`)
  - match (`/match/*`)
  - chat (`/chat/*`)
- Includes Socket.IO events:
  - `join_room`
  - `send_message`
  - `typing`
  - `mark_read`
# pahad_byo_backend
