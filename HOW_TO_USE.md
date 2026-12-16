# How to use FoodLoop

This guide is for people who have never used FoodLoop. It follows **one real donation** from the moment a restaurant sees it will have food left over until a community kitchen confirms it arrived, and it tells you **where to click and what to type** at every step.

Website: **https://foodloop-beta.vercel.app**

---

## The four people in this guide

| Role | Example account | What they do |
| --- | --- | --- |
| **Administrator** (FoodLoop's own staff) | `admin@foodsphere.test` | Checks that every business and organization is real before it can give or receive food |
| **Donor** (restaurant, shop, market) | `bistro@foodloop.test` | Sees tomorrow's likely leftovers, lists the surplus food, accepts a request |
| **Recipient** (food bank, shelter, community kitchen) | `kitchen@foodloop.test` | Finds food it can use, requests it, confirms what arrived |
| **Volunteer** (anyone who can carry food) | `rider@foodloop.test` | Picks the food up and delivers it |

In the example, the donor is **Dhanmondi Bistro** (Tanvir Ahmed), the recipient is **Mirpur Community Kitchen** (Nusrat Jahan), the volunteer is **Rafi Islam**, and the food is **35 boxes of chicken biryani**.

> **About the emails:** FoodLoop doesn't send a "verify your email" message, so the example addresses work as they are. Use an address you can open only if you want to try **Forgot Password?** One email = one account = one role.

> **Just want to look around?** The sign-in page has four demo buttons (**Donor**, **Recipient**, **Volunteer**, **Admin**) that fill in a ready-made account. The password for all of them is `Demo@1234`. This guide creates new accounts instead, so you see every step.

---

## The journey at a glance

```
PART 1  Setup (once)
        Recipient     → creates an account and describes the kitchen
        Administrator → checks the kitchen is real and approves it
        Donor         → creates an account and describes the restaurant
        Administrator → approves the restaurant
        Volunteer     → creates an account

PART 2  One donation, start to finish
        Donor         → checks the AI Surplus Forecast
        Donor         → lists the leftover food                 → "Available"
        Recipient     → requests it                             → "Requested"
        Donor         → accepts the request                     → "Accepted"
        Donor         → schedules the pickup, asks for a volunteer → "Scheduled"
        Volunteer     → takes the task, picks the food up       → "Collected"
        Volunteer     → delivers it
        Recipient     → confirms what arrived                   → "Delivered"
```

The donation's status changes like this:
**Available → Requested → Accepted → Scheduled → Collected → Delivered**

---

# PART 1 — Setup (done once)

## Step 1. The recipient creates an account (`kitchen@foodloop.test`)

1. Open the website → click **Get Started** (or **Sign In** → **Create Account**).
2. Under **Account Type**, click **Recipient Organization** (NGO, kitchen, shelter or food bank).
3. Fill in:
   - **Full Name:** `Nusrat Jahan`
   - **Email Address:** `kitchen@foodloop.test`
   - **Phone Number** (optional, used for pickup coordination): `01711000001`
   - **Password:** at least 8 characters with a letter and a number, e.g. `Journey123`. Click the eye button to see what you typed.
   - **Confirm Password:** the same again
4. Tick **I agree to the Terms of Service and Privacy Policy** → click **Create Account**.

If something is wrong, every problem is shown in red at once, and the cursor jumps to the first one.

You now see **Step 2 of 2: Tell us about your organization**. Fill it in:

| Section | Field | Example |
| --- | --- | --- |
| Organization details | **Organization Name** | `Mirpur Community Kitchen` |
| | **Organization Type** | **Community Kitchen** |
| | **Contact Person** / **Contact Phone** | already filled in from your account |
| Location | **Address** | `House 12, Road 3, Section 10, Mirpur` |
| | **Area or City** | **Mirpur** |
| | **Receiving from** / **Receiving until** | `08:00` / `22:00` (when you can accept food) |
| Food requirements & capacity | **Accepted Food Categories** | tick **Prepared Food**, **Bakery**, **Fruits**, **Vegetables** |
| | **Storage Capabilities** | **Ambient** is already ticked; also tick **Refrigerated (≤ 5°C)** |
| | **Receiving Capacity per Day (kg-equivalent)** | `150` |
| | **Typical Daily Food Requirement (kg-equivalent)** | `80` |
| Verification | **Verification Information** | `Registered with the NGO Affairs Bureau, registration no. 1234` |

Click **Complete Setup**.

These answers matter: FoodLoop only suggests food that the kitchen **accepts**, can **store**, and can **receive in time**.

The dashboard opens with a yellow **Verification pending** notice: _"You can browse donations, but only verified organizations can request them."_ Log out: left menu, at the bottom → **Logout**.

---

## Step 2. The administrator approves the kitchen

Nobody can sign up as an administrator. Sign in with the administrator account: **Sign In** → **Email Address** `admin@foodsphere.test`, **Password** `Demo@1234` → **Sign In** (or click the **Admin** demo button).

1. Left menu → **Verification Requests**.
2. Find **Mirpur Community Kitchen** (**Pending Verification**). Read the **Account holder**, **Contact person**, **Address**, **Verification details**, **Accepted categories** and **Storage · capacity**.
3. Click **Approve**. A window asks **Approve verification?**
4. **Note (optional):** `Registration checked.` → click **Approve**.

The kitchen disappears from the list and gets the notification _"Mirpur Community Kitchen is now verified."_

(If the details look wrong, click **Reject** instead and write the reason. The organization sees the reason under **Profile & Settings**, can update its details there, and asks for another review.)

Log out.

---

## Step 3. The donor creates an account (`bistro@foodloop.test`)

Same as Step 1, with the donor's details:

1. **Get Started** → **Account Type:** **Donor** (restaurant, shop, market or event).
2. **Full Name** `Tanvir Ahmed`, **Email Address** `bistro@foodloop.test`, **Phone Number** `01711000002`, **Password** and **Confirm Password** → tick **I agree…** → **Create Account**.
3. **Step 2 of 2: Tell us about your business:**
   - **Business Name:** `Dhanmondi Bistro`
   - **Business Type:** **Restaurant**
   - **Address:** `Road 27, Dhanmondi`, **Area or City:** **Dhanmondi**
   - **Opens at** `11:00`, **Closes at** `23:00`
   - **Business Verification Details:** `Trade licence no. DNCC-2026-0457`
4. Click **Complete Setup**.

The dashboard shows **Pending Verification**. Log out.

---

## Step 4. The administrator approves the restaurant

Signed in as `admin@foodsphere.test`:

1. Left menu → **Verification Requests**.
2. **Dhanmondi Bistro** → **Approve** → **Note (optional):** `Trade licence checked.` → **Approve**.

Only verified donors can publish food, so this step is needed before Part 2. Log out.

---

## Step 5. The volunteer creates an account (`rider@foodloop.test`)

1. **Get Started** → **Account Type:** **Volunteer** (help collect and deliver food).
2. **Full Name** `Rafi Islam`, **Email Address** `rider@foodloop.test`, **Phone Number** `01711000003`, **Password**, **Confirm Password** → tick **I agree…** → **Create Account**.

Volunteers don't need a profile or approval. The dashboard opens straight away with **Available Tasks**, **Assigned Collections** and **Completed Deliveries**. Log out.

**Setup is finished.** The kitchen and the restaurant are verified, and there is a volunteer.

---

# PART 2 — One donation, from start to finish

## Step 6. The donor checks tomorrow's likely leftovers

Signed in as `bistro@foodloop.test`:

1. Left menu → **AI Surplus Forecast** (or **Run forecast** on the dashboard).
2. Under **Tomorrow's plan (morning inputs)**:
   - **Day:** tomorrow
   - **Food category:** **Prepared Food**
   - **Weather forecast:** **Sunny** (or **Not sure (typical)**)
   - **Promotion:** leave off unless you have one
   - **Planned purchase / preparation (units)** → **Prepared Food:** `120`
3. Click **Predict leftovers**.

The AI answers with a range and a risk, for example: **High waste risk · 24.4–52.5 units likely left over (best estimate 35.4) from 120 planned**, with the reasons (_"Planned purchase is 40% above typical demand for this business and food"_) and a suggestion (_"plan a donation or buy/prepare less"_).

It is an **estimate**, not a promise. A brand-new account has no sales history yet, so its forecast uses typical numbers for restaurants. Import your own history under **CSV Data Import** to make it yours.

Click **Create Donation** under the result to list the surplus.

---

## Step 7. The donor lists the food

On **Create Donation** (also: left menu → **My Donations** → **Create donation**):

1. **Quick fill with AI** (optional, saves typing). In **Describe the food** type:
   `35 boxes of chicken biryani, cooked at 2 pm, packed in sealed food boxes, keep refrigerated, safe until 10 pm today`
   → click **Fill the form**. It fills in the name, category, quantity, unit, storage, packaging, times and description, and says which fields it filled.
   (Or click **Read a photo** to read a handwritten note or label. The photo is read on your device and never uploaded, and phone numbers and emails are removed before AI reads the text.)
2. **Check every field.** AI never publishes a donation by itself. The important ones:
   - **Food Item Name** `Chicken biryani`, **Food Category** **Prepared Food**
   - **Available Quantity** `35`, **Unit** **units**
   - **Storage Requirement** **Refrigerated (≤ 5°C)**, **Packaging Information** `Boxes`
   - **Allergen Information:** `None` (always fill this in)
   - **Available From:** when it can be picked up. **Verified Safe-Use Deadline:** `10:00 PM` today. After this time the food must not be eaten.
   - **Pickup Address**, **Area** and **Contact Method** come from your business profile.
3. Under **Food-safety confirmation**, tick all four statements (stored at the right temperature, not served to customers, deadline accurate, allergens and packaging complete).
4. Click **Publish Donation**.

The donation opens with a code like **D-0030** and the status **Available**, with a countdown such as **8 h 48 min left**.

---

## Step 8. The donor sees which organizations fit best

Scroll down the donation page to **Recommended recipients**:

- **Safety rules** first remove every organization that can't accept, store or receive this food before the deadline.
- The **AI** then ranks the rest by the chance of a successful delivery, for example **Dhaka Food Bank — Tejgaon · 87% AI success chance**, with the distance, capacity, receiving hours and a plain explanation.
- **Mirpur Community Kitchen** is on the list because it accepts prepared food, can store it cold, and is open until 22:00.

Two ways to continue:
- **Wait for a request** (what we do here). Verified organizations that fit see the food under **Recommended Matches** and can request it.
- **Select Recipient** to offer the food to one organization yourself → **Send offer**. That organization sees it under **Donations offered to you** and clicks **Accept offer** or **Decline**.

Log out.

---

## Step 9. The recipient requests the donation

Signed in as `kitchen@foodloop.test`:

1. Left menu → **Recommended Matches** (only food that fits this kitchen), or **Available Donations** to browse everything as cards or on the map.
2. On **Chicken biryani**, click **View & request**.
   Before a request is accepted you see only the area (_"Dhanmondi (exact address shared after acceptance)"_). The exact address and phone number are shared later.
3. Under **Request this donation**, **Message to donor (optional):** `We can collect within the hour. We serve dinner to 120 people tonight.`
4. Click **Request Donation**.

Status: **Requested**. The page shows **Your request: Sent 0 min ago. The donor will accept or decline.** You can find it any time under **My Requests**, where you can also **Withdraw** it. Log out.

---

## Step 10. The donor accepts the request

Signed in as `bistro@foodloop.test` (the bell shows _"Mirpur Community Kitchen requested Chicken biryani (35 units)."_):

1. Click the notification → **Open**, or left menu → **My Donations** → **Chicken biryani**.
2. Scroll to **Requests**. You see the kitchen's message.
   _Accepting one request declines the others._
3. Click **Accept**. (Or **Reject** if you can't give it to them. The donation stays available to others.)

Status: **Accepted**. The kitchen gets _"Your request for Chicken biryani was accepted. Please schedule collection."_

---

## Step 11. The donor schedules the pickup and asks for a volunteer

Still on the donation page, a new box appears: **Schedule collection**. Either the donor or the kitchen can fill it in. Here the donor does:

1. **Pickup time (Dhaka time):** e.g. today `3:00 PM`. It must be before the safe-use deadline.
2. Tick **Request a volunteer to collect and deliver** (available volunteers will be notified).
   Leave it unticked if the kitchen will collect the food itself (see the tip at the end of Step 14).
3. Click **Schedule Collection**.

Status: **Scheduled**. The timeline says _"Pickup scheduled (volunteer help requested)"_. Log out.

---

## Step 12. The volunteer takes the task

Signed in as `rider@foodloop.test` (the bell shows _"Chicken biryani (35 units) needs a volunteer for pickup."_):

1. Left menu → **Available Tasks** (or **Open tasks near you** on the dashboard).
2. The card **Chicken biryani D-0030** shows **Dhanmondi → Mirpur**, **Pickup by 16 Dec, 15:00** and **Deliver before 16 Dec, 22:00**.
   Exact addresses and contacts are shared after you accept.
3. Click **Accept task**.

The task moves to **Assigned Collections** with the exact pickup address, the kitchen's address and both contacts. The donor gets _"Rafi Islam will collect Chicken biryani."_

(If you can't do it after all, click **Decline**: the task opens again for other volunteers, and the donor is told.)

---

## Step 13. The volunteer picks the food up

Left menu → **Assigned Collections** → the **Chicken biryani** card:

1. When you arrive at the restaurant, click **I'm at pickup**. The card shows **At Pickup**.
2. Check the food, then click **Confirm pickup**. In the window, **Quantity collected (units)** is already `35`. Change it if you got less → click **Confirm pickup**.

Status: **Collected**. The donor and the kitchen both get _"Chicken biryani has been picked up."_

---

## Step 14. The volunteer delivers it

At the kitchen, on the same card:

1. Click **Confirm delivery**. The window **Record delivery** opens.
2. **Quantity delivered (units):** `35`, **Notes or issues (optional):** `Handed to the kitchen manager at 15:40.`
3. Click **Record delivery**.

The task moves to **Completed Deliveries**. The kitchen is asked to confirm: _"The volunteer reports delivering 35 units of Chicken biryani. Please confirm the quantity received."_ Log out.

(**No volunteer?** If the kitchen collects the food itself, it opens the donation and clicks **We collected it** in the **Collection** box, then confirms receipt as in Step 15.)

---

## Step 15. The recipient confirms what arrived

Signed in as `kitchen@foodloop.test`:

1. Click the notification, or left menu → **Active Collections** → **Chicken biryani**.
2. In **Confirm receipt** (_"Record what you actually received. This is what counts as food rescued."_):
   - **Quantity received (units):** `35`
   - **Delivery time:** already filled in with now
   - **Was the food received as expected?** **Yes, as described** (or **No, there was a discrepancy**)
   - **Notes (optional):** `Received all 35 boxes, still cold. Thank you!`
3. Click **Confirm Receipt**.

Status: **Delivered**. The page says **Delivered and confirmed by the recipient**, and the donor gets _"Chicken biryani was delivered. 35 units confirmed received."_ 🎉 **The journey is complete.**

---

## After the journey: where to see the result

- **Status timeline** on the donation page: every step with its time and who did it (Tanvir Ahmed, Nusrat Jahan, Rafi Islam).
- **Donor dashboard:** **Completed Donations** goes up (_"35 units confirmed delivered"_). **Impact Analytics** shows quantities, completion rate and trends. **Donation History** lists every donation.
- **Recipient:** **Received Donations** (with **Export CSV**) and **Impact Report**, ready to show funders.
- **Volunteer:** **Completed Deliveries**.
- **Administrator:** **Admin Overview**, **Analytics** and **Audit Logs**, a record of every important action.
- **Home page:** the public numbers (food rescued, completed donations) include it.

---

## Other things each role can do

**Everyone**

- **Ask FoodLoop** (left menu): ask questions such as _"How cold must refrigerated food be kept?"_ It answers from FoodLoop's own documents and shows its sources.
- **Notifications** (also the bell), and **Coordination Updates**: every status change on donations you are part of, with who made it and when.
- **Profile & Settings**: change your name, phone and password. Changing the password signs out your other devices.
- **Help & Support**, and **Contact** at the bottom of every public page (works without an account).
- **Report an issue with this donation** (bottom of a donation page): sends a report to the administrators.

**Donor**

- **Edit** a donation while it is **Available** and nobody has requested it yet. **Cancel donation** at any time before it is collected.
- **Inventory**: keep track of stock. **CSV Data Import**: upload your sales history so the forecast learns your business.
- **Recipient Matches**: the ranked organizations for every open donation, on one page.

**Recipient**

- **Decline** a recommendation you don't need, so it stops being suggested.
- **Withdraw request** while the donor hasn't decided yet.
- **Organization Profile**: change accepted categories, storage, capacity and receiving hours. This changes which food is suggested.

**Volunteer**

- **Report failure** on a task if the pickup can't happen (write **What happened?**). The donation becomes **Failed collection**, and the donor and the kitchen are told the reason.

**Administrator**

- **User Management**: find any account, and **Suspend** or **Reactivate** it (a reason is required).
- **Donation Management**: correct a donation's status, with a reason that goes into the audit log.
- **Reported Issues**: reports from users, and **Contact messages** from the public contact form (**Mark handled**).
- **ML Model Monitoring**: model versions, accuracy, drift and failed predictions.
- **Platform Settings**: matching weights, food categories and units, workflow automation, and **Add fresh demo donations** under **Demo data**.

---

## Quick fixes for common problems

| What you see | Why | What to do |
| --- | --- | --- |
| **Verification pending** or **Verification required**, and you can't request or publish | An administrator hasn't approved the organization yet | Administrator: Step 2 or Step 4 |
| A donation doesn't appear under **Recommended Matches** | Your profile doesn't accept that category or storage, or you can't receive it before the deadline | Check **Organization Profile**, or look under **Available Donations** |
| **Recommended recipients** is empty for a donation | Nobody can receive it before the safe-use deadline (late at night every kitchen is closed), or nobody accepts that food | Give a later **Verified Safe-Use Deadline** if it is really safe, or check the category and storage |
| **Pickup time** is refused | It is after the safe-use deadline | Choose an earlier time |
| **Available Tasks** is empty for a volunteer | No scheduled pickup has asked for a volunteer | Wait for the bell, or ask the donor to tick **Request a volunteer** |
| A donation shows **Expired** | Its safe-use deadline passed before delivery | It can't be requested any more. Publish new food with a real deadline |
| **Too many attempts. Please wait a moment and try again.** | Many sign-in attempts in a few minutes | Wait about 5 minutes, or use **Forgot Password?** |
| No password-reset email | Spam folder, slow delivery, or a typo in the address | Wait a few minutes, check **Spam** and **Promotions**, then try again |
| The demo accounts have no open donations | The demo data was used up during the day | It refreshes every night, or an administrator clicks **Add fresh demo donations** under **Platform Settings** |
