# CloudBridge Dialer - Proper SaaS Roadmap

CloudBridge Dialer is a high-end calling solution. To turn this from a premium demo into a production-ready SaaS, follow this roadmap.

## 🛠️ Phase 1: Backend Integration (The "Brains")
To make the dashboard functional, you need a backend. I recommend **Supabase** or **Firebase**.

1. **Authentication**: Replace the mock `localStorage` logic in `Login.tsx` and `Register.tsx` with Supabase Auth or Firebase Auth.
2. **Database**: Create tables for:
   - `users`: Profile info, subscription status.
   - `call_logs`: History of all calls.
   - `gateways`: Pairing codes and device status.
3. **Real-time Signaling**: Use **WebSockets** (Socket.io) or **Supabase Realtime** to send "Call Started" signals from the Web Dialer to the Mobile App.

## 📱 Phase 2: Mobile Gateway App
The system requires an Android/iOS app to act as the hardware bridge.
1. **Core Logic**: Build using **React Native** or **Flutter**.
2. **Functionality**:
   - Receive push notifications/socket signals for new calls.
   - Use native modules to initiate cellular calls (`Intent.ACTION_CALL` on Android).
   - Report call status back to the database.

## 💳 Phase 3: Monetization & Scaling
1. **Stripe Integration**: Connect the "Upgrade" buttons in Settings to Stripe Checkout.
2. **Usage Tracking**: Implement logic to decrement "Minutes" from the user's plan as they talk.
3. **Analytics Pipeline**: Aggregate the `call_logs` data to populate the Analytics dashboard with real user data.

## 🔒 Security Requirements
1. **End-to-End Encryption**: Secure the signaling channel between web and mobile.
2. **Pairing Security**: Ensure a 1-to-1 relationship between a User ID and a Device ID.

---
### Current Status: Premium UI/UX Demo (Hosted on Vercel)
The project currently has:
- ✅ High-end Glassmorphism Landing Page & FAQ
- ✅ Interactive Dialer UI (Simulated)
- ✅ Dashboard, Analytics, and History Shells
- ✅ Account & Subscription Management UI
- ✅ Vercel-ready Deployment Configuration
