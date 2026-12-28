Muzammil Cinema

VERCEL PAR DEPLOY
1. Is folder ki files GitHub repo mein daalein (vercel.json repo ke root mein ho).
2. vercel.com > Add New > Project > repo import karein. Framework Preset: Other.
3. Settings > Environment Variables:  ADMIN_PASSWORD  aur  STAFF_PASSWORD  (apne naye passwords).
4. Storage (Marketplace) > Upstash Redis > database banayein aur is project se connect karein.
5. Deployments > Redeploy.

Login: /login   Admin user: muzammil   Employee user: kaleem
Passwords sirf pehli baar (khali database par) set hote hain.

APNE COMPUTER PAR
Python 3 chahiye. START.bat chalayein. http://localhost:8000
Local passwords: muzammil182921 / kaleem123 (data.json mein save hota hai).
Purani data.json ka data Vercel par khud transfer nahi hota.
