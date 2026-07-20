# Pre-Signup Campaign Plan — Email + SMS, AU/NZ

- **Status:** draft
- **Test window:** 4 weeks (2 weeks sending + 2 weeks waiting for deposits)

---

## 1. The two routes

**Route A — Pre-signup**
- Message → `clkr.online` page → user fills form → welcome page ("stay tuned")
- We get: name, email, phone, referral code
- User **cannot** deposit yet. They are only a lead.

**Route B — Direct**
- Message → live casino registration page
- User signs up fully
- User **can** deposit today.

---

## 2. Don't compare them the wrong way

- Route A will look like it wins. Its form is shorter, so more people finish it.
- That is not a real win. It just means we asked for less.
- **Judge both routes on one number: first-time depositors per 1,000 messages sent.**
- Count it 14 days after the send.
- Everything else (clicks, form fills) is just for diagnosing problems, not for picking the winner.

---

## 3. How to run the test

**Splitting people**
- Split by person, not by message. One person stays in one route the whole time.
- 50/50 split.
- Same offer, same words, same send time. **Only the link changes.**
- If we change the creative too, we won't know what caused the difference.

**Tagging links**
- Route A already saves UTM params. Route B must save the same ones, or we can't compare.
- Every link needs:
  - `utm_source` = sms or email
  - `utm_medium` = presignup
  - `utm_campaign` = campaign name
  - `utm_content` = route_a or route_b
  - `click_id` = unique per person, per send
- `click_id` is how we connect a deposit back to a message. Without it, the test doesn't work.

---

## 4. List size — check this first

- To spot a small lift (1.0% → 1.5% deposits), we need **~8,000 people per route = ~16,000 total**.
- If the list is smaller than that, we cannot get a clear answer. Three choices:
  1. **Test for a bigger difference.** Spotting 1.0% → 2.0% needs only ~2,400 per route (~5,000 total). Fair to expect, since Route B removes a whole step.
  2. **Run it as a rough pilot.** Accept it won't be conclusive. Use clicks and signups as hints only.
  3. **Skip the test.** Just ship Route B (shorter path to money) and use Route A only where people can't register yet.
- Decide this **before** the first send. Don't try to justify results later.

---

## 5. Send schedule

**Main sends (both routes, same timing)**

| # | When | Channel | What |
|---|---|---|---|
| 1 | Day 0 | Email + SMS | The offer and the deadline |
| 2 | Day 3 | Email (non-clickers) | Same offer, new angle |
| 3 | Day 7 | SMS (non-clickers) | Last call. Short, one link |

- Remove anyone who already converted. Sending "claim your bonus" to someone who claimed it looks broken and causes unsubscribes.

**Route A follow-up (leads only) — this decides if Route A works**

- Right now the welcome page says "stay tuned" and then nothing happens. That's where Route A loses people.
- Fill the gap:

| # | When | Channel | What |
|---|---|---|---|
| 1 | Right away | Email | Confirm signup, restate bonus, say when they can claim |
| 2 | Day 2 | Email | Build excitement — what they get, how it works |
| 3 | Day 5 | SMS | **The registration link.** This is the moment that matters |
| 4 | Day 9 | Email | Final push, bonus expiring |

- If we can't commit to running this, don't test Route A at all. A lead nobody contacts is worth almost nothing, and the test would blame the route unfairly.

---

## 6. Tools to send with

- **Email:** Brevo or Klaviyo. Klaviyo if we want better revenue tracking, Brevo if cost matters more.
- **SMS:** Twilio for AU/NZ.
  - **Register the sender ID early.** It takes days to weeks and often delays launches.
- **Main database:** the CRM at `crm.shitelogic.com`. Signups already land there. Push contacts out to the email tool — don't let it become a second, out-of-date list.
- Sending straight from the CRM is simpler, but it probably can't do the split-testing and suppression we need. Worth checking first.

---

## 7. Legal — sort this before sending anything

**Big question: is online casino even allowed here?**
- Australia's Interactive Gambling Act 2001 bans real-money online casino games (slots, table games) for people in Australia. Sports and race betting is allowed. Casino is not.
- New Zealand has been similar, with licensing only starting now.
- The README says "Mango Casino" with AU/NZ setup. That combination needs checking. Ask the licence holder which applies:
  - Licensed sports/race betting → fine, go ahead
  - Social or sweepstakes casino (no real money) → usually fine, but ads must not suggest real-money gambling
  - Real-money online casino aimed at Australians → **stop**. This is a legal risk for the operator.
- I can't answer this from the code. It decides whether the campaign runs at all.

**Rules for the messages (assuming the product is cleared)**
- **Australia (Spam Act 2003)** and **NZ (Unsolicited Electronic Messages Act 2007)** both require:
  - Consent, and proof of it. A bought or scraped list is not consent.
  - Clear sender name
  - Working unsubscribe, actioned within 5 working days
- **Gambling ad rules:** no targeting minors, don't suggest gambling fixes money problems, don't present it as income.
- Add responsible gambling info and helplines to email footers (AU 1800 858 858 / NZ 0800 654 655). Already on the landing page.
- **Send times:** 9am–8pm local only. AU/NZ cover several timezones, so schedule per timezone.

**Data handling**
- **Remove the password field from Route A.**
  - `functions/api/signup.js:53` saves it as plain text in the CRM.
  - Nobody logs in at this stage, so it serves no purpose.
  - It's a real risk under the Privacy Act 1988.
  - Bonus: a shorter form converts better anyway.
- Point the Privacy Policy and T&C links to real pages.
- Add Cloudflare Turnstile. An open bonus form will attract fake signups that mess up the test data.

---

## 8. Checklist before launch

**Must be done first**
- [ ] Legal position confirmed by licence holder
- [ ] List size known, sample size decision made
- [ ] Consent proof exists for every contact
- [ ] Password field removed from Route A

**Setup**
- [ ] SMS sender ID registered (start early)
- [ ] `click_id` generated per person, per send
- [ ] Route B registration page saves the same UTM params
- [ ] Deposit tracking connects back to `click_id` — test with a real transaction
- [ ] People split into routes and locked in
- [ ] Suppression lists ready (converted, unsubscribed, bounced)

**Before going live**
- [ ] Debug panel removed or hidden behind `?debug=1`
- [ ] Privacy Policy + T&C pages live
- [ ] Turnstile added to the form
- [ ] Route A follow-up sequence built and scheduled
- [ ] Test send checked on iPhone, Android, Gmail, Outlook

---

## 9. Things I need from you

1. What is the bonus, and can they claim it at signup or only after a deposit?
2. How big is the list, and where did the contacts come from?
3. Are these new people, or existing players we should filter out?
4. Who owns the Route B registration page — can we add UTM tracking to it?
5. What can the CRM actually do for sending?
