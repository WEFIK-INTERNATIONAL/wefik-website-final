---
title: "How to Track Website Leads in Google Analytics 4 (GA4)"
slug: track-website-leads-with-ga4
category: services
type: guide
keyword: track website leads in GA4
excerpt: "Traffic numbers don't pay the bills; enquiries do. How to set up Google Analytics 4 to count form submissions, calls and WhatsApp clicks as leads, and the reports that show what's working."
coverAlt: "Cover: how to track website leads in Google Analytics 4"
publishAt: 2027-01-18T07:46:00.000Z
---
Many businesses look at their analytics and see visitors, page views and bounce rates, but not the one number that matters most: how many people got in touch. If your website exists to bring enquiries, your analytics should count them. Here's how to do that in Google Analytics 4.

## What counts as a lead

Start by listing every way a visitor can contact you from the site:

- contact or enquiry form submissions;
- quote or booking requests;
- clicks on your phone number;
- clicks on WhatsApp buttons;
- clicks on your email address;
- chat conversations that leave contact details.

Each of these should be tracked as an event in GA4.

## Step 1: Track the actions as events

GA4 records "events" when visitors do things. Some are automatic, like page views. Lead actions usually need setting up, most often through Google Tag Manager:

- **Form submissions:** best tracked when the form is successfully sent, not when the button is pressed. If your form shows a thank-you page or message, trigger the event on that.
- **Phone clicks:** track clicks on links starting with "tel:".
- **WhatsApp clicks:** track clicks on links to WhatsApp.
- **Email clicks:** track clicks on "mailto:" links.

Give each a clear name, for example "generate_lead", which is one of GA4's recommended event names, with a parameter saying which form or button it was.

## Step 2: Mark them as key events

In GA4's admin settings, mark your lead events as **key events** (previously called conversions). This tells GA4 these are the outcomes you care about, and makes them appear in reports.

## Step 3: Test before trusting

Use GA4's DebugView or Tag Manager's preview mode, submit each form yourself, click each button, and confirm each event appears once, and only once. Broken tracking is worse than none, because it gives you false confidence.

## Step 4: Read the reports that matter

- **Leads by traffic source:** which channels bring people who actually enquire: search, social, ads or referrals?
- **Leads by landing page:** which pages start journeys that end in an enquiry?
- **Leads over time:** whether changes to your site are helping.

Compare leads, not just visitors. A page with fewer visits but more enquiries is doing better work.

## Step 5: Connect it to real outcomes

Analytics counts enquiries; your team knows which became customers. Even a simple monthly note, such as "40 enquiries, 9 quotes, 4 clients", turns analytics into business decisions.

## Respect privacy

Use a cookie notice that matches what you actually track, don't send personal details such as names or emails into analytics, and mention analytics in your privacy policy. See our note on [India's DPDP rules](/blogs/dpdp-act-what-your-website-should-do).

## How WEFIK helps

Every site we build has lead tracking set up and tested, and enquiries go straight to the owner by email and messaging alerts. See our [digital marketing service](/expertise/digital-marketing), or start with a [free website audit](/free-website-audit) to check what your site is tracking today.
