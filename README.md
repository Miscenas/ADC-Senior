<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1V9jNtt5gm7uyr1mIdem_IGO8pXcI3S6a

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deployment on Vercel

To deploy this project on Vercel:

1.  Push your code to a GitHub repository.
2.  Import the project in [Vercel](https://vercel.com/new).
3.  **Environment Variables**: Add the following variables in the Vercel dashboard:
    - `VITE_SUPABASE_URL`
    - `VITE_SUPABASE_ANON_KEY`
    - `VITE_GOOGLE_CLIENT_ID`
    - `VITE_GEMINI_API_KEY`
4.  Vercel will automatically detect Vite and deploy your app.

> [!IMPORTANT]
> Make sure all `VITE_` variables match your local `.env.local` settings.
