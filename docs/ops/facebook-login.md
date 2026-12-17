# Facebook Login for PaperPe

The login page, signup page and indicator checkout share the same Facebook button. Next.js reads `NEXT_PUBLIC_ENABLE_FACEBOOK_OAUTH` when building the site. If the variable is missing or false, the button stays hidden.

## Check access before launch

1. Open the [PaperPe Meta app](https://developers.facebook.com/apps/1901643440992501/). Check that Facebook Login is available to the public, including the `email` and `public_profile` permissions. Resolve any verification or access requirements shown in the dashboard. Signing in as an app administrator alone does not confirm public access.
2. Check [Firebase Authentication](https://console.firebase.google.com/project/paperpe-in/authentication/providers) for the Facebook provider and confirm the Meta app ID. Keep the Meta app secret in Firebase. Confirm that `paperpe.in` is an authorized domain.
3. Check the callback URLs in the Meta app against the [Firebase setup guide](https://firebase.google.com/docs/auth/web/facebook-login). PaperPe uses `https://paperpe.in/__/auth/handler` in production and `https://paperpe-in.firebaseapp.com/__/auth/handler` on localhost and Vercel previews. The production handler is proxied through Next.js.
4. After deploying the updated privacy page, the deletion instructions are at [PaperPe account and data deletion](https://paperpe.in/legal/privacy#data-deletion).

## Test and publish

Set `NEXT_PUBLIC_ENABLE_FACEBOOK_OAUTH=true` in the ignored `.env.local` and restart the dev server. Run `npm run test:auth` for simulated success, missing email, popup and existing-account cases. Run `npm run dev` and use a Meta app tester on [local login](http://localhost:3001/login). The local test uses the configured Firebase project and can create a real account.

After confirming public access, set the flag to `true` for Production in [Vercel project settings](https://vercel.com/abhinandans-projects-3c54f589/paperpe/settings/environment-variables) and deploy the updated master branch. Changing the variable requires a fresh build.

In a private browser window, use a Facebook account without an app role. Check [signup](https://paperpe.in/signup), sign out and check [login](https://paperpe.in/login). Both should lead to the same dashboard. From [indicators](https://paperpe.in/indicators), start a purchase while signed out. Cancel sign-in and retry, then verify the selected item and email before payment. No purchase is required.

If public sign-in fails, set the Production variable to `false` and redeploy. Google and email remain available.
