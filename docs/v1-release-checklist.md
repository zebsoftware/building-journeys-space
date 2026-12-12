# V1 launch verification

- [ ] Both GitHub CI workflows pass and production deployment is Ready.
- [ ] Admin creates a Resend draft and sends a test only to their own account.
- [ ] Verify unsubscribe webhook: create a Resend contact.updated webhook at https://thefounderblogs.com/api/newsletter/webhook; configure its signing secret as RESEND_NEWSLETTER_WEBHOOK_SECRET in Vercel production, redeploy, then test with a consenting test contact.
- [ ] Verify a non-admin cannot create campaigns; invalid webhook signatures are rejected.
- [ ] Verify signup, sign-in, publish/edit/delete, series, search, moderation, newsletter and unsubscribe on mobile and desktop.
- [ ] Verify keyboard navigation, focus, contrast, dark mode, article metadata and sitemap.
- [ ] Review Supabase advisors, production errors, performance and dependency audit.
- [ ] Review sender permissions and campaign delivery metrics in Resend before sending.
- [ ] Confirm live deployment and approve launch.

Campaigns remain drafts until explicitly sent in Resend. No automatic campaign sends. Delivery metrics remain in Resend.
