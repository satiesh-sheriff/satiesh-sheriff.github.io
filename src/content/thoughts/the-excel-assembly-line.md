---
title: "The Excel assembly line"
description: "In the olden days, we built prospect lists in Excel. Everyone had access to it (and yes, they could delete)."
---

In the olden days, we were building prospect lists in Excel for clients, when I was working with a couple of agencies. Tens of thousands of contacts and companies. Everyone had access to it (and yes, they could delete).

At the time it didn't make sense to bring everything into the client's CRM, just the ones that responded.

So we had an assembly line like this to add new contacts and companies daily:

- One person scraping Apollo.
- Another crawling LinkedIn.
- Another digging through Top 100 lists online.
- Another scrolling Slack communities and getting their members.
- Then handing it all to muah here, w/ cracked knuckles, hands well-manicured, armed with the V-H-X-LOOKUPs one had at the time, then spending hours deduping, normalizing, fixing websites, removing exclusions, cleaning (why is there a space in this email address!) and prepping for upload.

Now? We just use Clay.

- Contacts pulled straight from Clay (or any tool we connect).
- Specific LinkedIn data pulled via Apify + Phantombuster.
- Complex scrapes handled by Claygent or Browserflow or the many scraper integrations.
- All feeding into one table that's already deduped, standardized, normalized, and prepped for upload.
- Heck, we even send it straight into sequencers.

Now, let's do the math:

Each manual cleanup cycle used to take ~5 hours. Multiply that × 5 team members × 40 weeks… that's **1,000+ hours a year**.
