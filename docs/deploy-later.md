DEPLOY LATER — checklist

1. GitHub
   - Sign in / create account at github.com
   - Create new empty repo named "breath" (no README, no .gitignore)
   - In the breath/ folder, run:
       git remote add origin https://github.com/<you>/breath.git
       git branch -M main
       git push -u origin main

2. Vercel
   - Sign up at vercel.com with GitHub (free Hobby tier)
   - "Add New Project" → import the "breath" repo
   - Framework: Vite (auto-detected)
   - Build command: npm run build (auto)
   - Output directory: dist (auto)
   - Environment variables → add: WAQI_TOKEN = <your token>
   - Click Deploy. Wait ~60 seconds. Get the URL.

3. After deploy
   - Update README.md with the live URL near the top
   - Commit and push the README change
   - Future git pushes auto-redeploy

4. Optional polish
   - Custom domain (if you want breath.yourname.com)
   - Vercel Analytics (free tier covers 50K events/month)

5. Things to watch on Hobby plan
   - 100 GB bandwidth / month → you'll use <1 GB
   - 1M function invocations / month → you'll use <1000
   - Non-commercial use only → fine for a side project