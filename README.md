# 🛒 Ranaweera Family Super — Complete Website V3

**Premium Supermarket E-Commerce Website**
Nittambuwa, Sri Lanka · Firebase + Cloudinary Integrated

---

## 📁 File Structure

```
rfs-v3/
├── index.html           ← Customer website
├── admin.html           ← Admin panel
├── firebase-config.js   ← Firebase + Cloudinary config
├── firestore.rules      ← Firebase security rules
├── css/
│   ├── style.css        ← Customer UI styles
│   ├── themes.css       ← 20 premium themes
│   └── admin.css        ← Admin panel styles
└── js/
    ├── qty.js           ← Quantity system (Kg/L increments)
    ├── store.js         ← Firebase realtime data
    ├── ui.js            ← UI, slider, products, search
    ├── cart.js          ← Cart + highlight on add
    ├── orders.js        ← Orders + WhatsApp + sounds
    ├── auth.js          ← Google Sign-In (popup + redirect)
    └── admin.js         ← Full admin panel logic
```

---

## 🚀 Quick Start (Open Directly)

1. **Extract** the ZIP file
2. **Open** `index.html` in a browser → Customer site loads instantly
3. **Open** `admin.html` → Admin panel

> **Admin Login:**
> - Username: `Ranaweera@2026`
> - Password: `Ranaweera@2026`

---

## 🔐 Google Login Setup (Required for Customer Orders)

Google Sign-In requires your domain to be authorized in Firebase.

### Steps:
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select project: **ranaweera-family-super-9210b**
3. Go to **Authentication → Settings → Authorized domains**
4. Add your domain (e.g. `yoursite.vercel.app`)
5. For **local testing**: Add `localhost` to authorized domains

> ⚠️ Google Sign-In will NOT work when opening `index.html` as a file:// URL.
> You must host it (locally or on Vercel/Netlify).

### Local testing with Live Server:
- Install VS Code extension: **Live Server**
- Right-click `index.html` → "Open with Live Server"
- Add `localhost` to Firebase authorized domains
- Google Sign-In will work on `http://localhost:5500`

---

## 🌐 Deploy to Vercel (Free, 5 minutes)

1. Go to [vercel.com](https://vercel.com) → Create account
2. Click **"New Project"** → Import from GitHub OR drag-drop the folder
3. Deploy → Get URL like `ranaweera-family-super.vercel.app`
4. Add that URL to Firebase **Authorized Domains**

### OR deploy with Netlify Drop:
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag your `rfs-v3` folder onto the page
3. Instant live URL — add it to Firebase Authorized Domains

---

## 🔥 Firebase Realtime Sync

Everything syncs in real time:
- Admin saves a product → Customers see it **instantly** without refresh
- Admin changes theme → All customers see new theme **instantly**
- Admin posts an alert → Alert appears on customer site **instantly**
- Admin changes store hours → Customer sees new hours **instantly**

**Firebase Project:** `ranaweera-family-super-9210b`

---

## 🖼️ Cloudinary Media Upload

- **Cloud Name:** `dn36airle`
- **Upload Preset:** `Ranaweera-Family-Super1`
- Products: Upload image/video in Admin → Products → Edit Product
- Logo: Upload in Admin → Settings → Upload Logo
- All media auto-uploads to Cloudinary and saves URL to Firebase

---

## ✅ All Features Implemented

### Customer Website
| Feature | Status |
|---------|--------|
| Google Sign-In (popup + redirect fallback) | ✅ |
| Firebase realtime product updates | ✅ |
| Firebase realtime settings/theme/alerts | ✅ |
| Hero slider (customizable from admin) | ✅ |
| 18 categories with icons | ✅ |
| Product grid with Kg/L quantity selectors | ✅ |
| Kg: 250g → 50Kg in 250g steps | ✅ |
| L: 250ml → 50L in 250ml steps | ✅ |
| Items/Pieces/Bottles/Boxes: 1-50 | ✅ |
| Auto price calculation by weight | ✅ |
| Cart with highlight on add | ✅ |
| "Added to Cart!" toast notification | ✅ |
| Checkout (Cash on Delivery + Self Pickup) | ✅ |
| Unique Order IDs (RFS-ID-XXXXXXXX-XXXXXXXXX) | ✅ |
| WhatsApp order notifications | ✅ |
| 15-minute order cancellation timer | ✅ |
| Order history (user's own orders only) | ✅ |
| 7-day auto order expiry | ✅ |
| 20 premium themes | ✅ |
| Dark/Light mode toggle | ✅ |
| Maintenance mode | ✅ |
| Best Deals section | ✅ |
| Store info (hours, map, contact) | ✅ |
| Search with live results | ✅ |
| Scroll reveal animations | ✅ |
| Premium page loader | ✅ |
| Floating WhatsApp + Phone buttons | ✅ |
| Fully responsive (mobile/tablet/desktop) | ✅ |

### Admin Panel
| Feature | Status |
|---------|--------|
| Secure login (username + password hidden) | ✅ |
| Password show/hide toggle | ✅ |
| Multiple admin accounts | ✅ |
| Dashboard with live stats | ✅ |
| Orders: View/Accept/Reject/Processing/Delivered | ✅ |
| Products: Add/Edit/Delete + Cloudinary upload | ✅ |
| **Products drag & drop reorder** | ✅ |
| **Best Deals checkbox per product** | ✅ |
| Categories: Add/Edit/Delete + icon picker | ✅ |
| **Categories drag & drop reorder** | ✅ |
| **30 preset category icons to choose** | ✅ |
| Hero Banners: Add/Edit/Delete | ✅ |
| Alerts: Create/Edit/Activate/Delete | ✅ |
| Store info editing (hours, address, contact) | ✅ |
| 20 theme switcher (instant) | ✅ |
| Dark/Light mode toggle | ✅ |
| WhatsApp settings | ✅ |
| Logo upload (Cloudinary) | ✅ |
| Maintenance mode with custom text | ✅ |
| **"Save All" button on every tab** | ✅ |
| **Firebase realtime — customers see changes instantly** | ✅ |

---

## 📞 Support

- Store: Ranaweera Family Super, Nittambuwa
- Phone: 077 123 4567
- Email: info@ranaweerafamilysuper.lk

---

*© 2024 Ranaweera Family Super. All rights reserved.*
