# Deploy to GitHub Pages

## Steps to deploy:

1. **Create a new repository on GitHub**
   - Go to https://github.com/new
   - Name it `FitnessPWA`
   - Make it public

2. **Update configuration**
   - Open `package.json` and replace `yourusername` with your GitHub username
   - Open `vite.config.ts` and add `base: '/FitnessPWA/'` to the config

3. **Push to GitHub**
   ```bash
   git remote add origin https://github.com/yourusername/FitnessPWA.git
   git push -u origin main
   ```

4. **Deploy**
   ```bash
   npm run deploy
   ```

5. **Enable GitHub Pages**
   - Go to your repo Settings → Pages
   - Source: Deploy from a branch
   - Branch: gh-pages (or master/main)
   - Save

6. **Access your app**
   - URL: https://yourusername.github.io/FitnessPWA/