# Shadow Coin Vault

VIP-style offline Coins ↔ PKR ledger.

## Features
- Coins → PKR and PKR → Coins
- Separate BUY and SELL rates per 100,000 coins
- BUY / SELL deal ledger
- Coin balance, PKR position and realized profit
- Daily snapshot
- Offline localStorage data
- JSON backup/import
- Home-page picture/logo can be changed
- Mobile responsive
- PWA manifest

## GitHub Pages — easiest setup
1. Create a new GitHub repository.
2. Upload **all files inside this folder** (not the ZIP itself if you want Pages to serve it).
3. In GitHub: **Settings → Pages**.
4. Select **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Open the generated GitHub Pages address.

## Important
The ledger is stored in the browser/device using localStorage. Clearing browser/site data can remove it, so use **Backup** regularly.

No backend/database is included, so the app works without an internet connection after it has been loaded.
