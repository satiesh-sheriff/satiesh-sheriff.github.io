---
title: "From 5 hours to 6 minutes"
description: "A healthcare client wanted to run a hiring experiment. Sounds simple, right? It wasn't."
---

A while back, I had a client in healthcare who wanted to run a hiring experiment, get job posts, get a list of executives tied to those postings, and ensure they actually work at those specific facilities.

Sounds simple, right?

It wasn't.

LinkedIn was a mess:

- Execs listed the parent system but actually covered 3-5 hospitals.
- Their profiles only showed *one* location, even if their role spanned multiple sites.
- So when a hospital had an open role, matching it to the right exec turned into hours of manual cross-referencing.

It took 6 hours just to clean up a list. Six. Hours.

No wait, I lied. 5 hours. It took 5 hours, especially across >1k hospitals.

So we built a Clay workflow to fix it.

Here's how it runs now:

1. Drop in facility names with the locations we need.
2. Clay enriches with domain and LinkedIn URL.
3. Pull live job openings (only the roles that matter: patient advocates, case managers, etc.).
4. Look up likely reporting titles of those roles and pull in execs at that domain with the city that we need.
5. AI checks if the exec is actually *within commuting distance* of the job, not sitting in some HQ 800 miles away.
6. It even cracks vague LinkedIn profiles where one exec covers multiple facilities, and matches them to the right hospital. Some Claygent work there.
7. Emails enriched → contacts pushed straight into HubSpot.

Total run time? Seven minutes.

No wait, I lied. 6 minutes. From 5 hours to 6 minutes.

Built once → reusable forever.

Want the workflow? DM me, I'll share a Loom w/ or w/out my face.
