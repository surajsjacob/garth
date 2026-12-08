# GARTH: adding and removing beta testers

Runbook for the admin. Written 11 Oct 2026, Chat 8. Method decided in B53: accounts are created by the admin in the Supabase Users screen with a temporary password, plus one SQL line per person. No invite emails until a set-password page exists (plan 7.4, week 1). Testers are added in the admin's own time (B60).

Contains no standards text, no keys and no tester details. Keep tester names, emails and passwords out of project files, Lovable, GitHub and Claude chats.

**Terms used**
- **Supabase Users screen:** the list of everyone who can log in (Authentication, Users).
- **Profile row:** one line in the `profiles` table per person. The `ask` function refuses anyone without one, or whose `is_active` is false.
- **Auto Confirm:** marks the email as confirmed, so the person can log in without clicking an email link.
- **`returning`:** the last line of each SQL change below. It makes Supabase show the rows it changed. Without it, Supabase says "Success. No rows returned" whether one row or none changed (B59).

---

## Before you add anyone

Tick all five first. If any is not ticked, do not add testers yet.

- [x] Lock tests (plan 7.6) passed in Chat 8 (B59, 11 Oct).
- [ ] Chat 10 done: the temporary `run1-batch` function deleted and the test token rotated.
- [x] "Forgot password" tested end to end on a test account (T8, 11 Oct).
- [ ] The tester welcome note is ready.
- [ ] Fewer than 8 active testers today (B3). The test account counts until you deactivate it. Check with this query (read only):

```sql
-- How many active non-admin users there are. Must be under 8 before you add one.
select count(*) as active_testers
from profiles p
join auth.users u on u.id = p.id
where p.is_active
  and coalesce(u.raw_app_meta_data->>'role', '') <> 'admin';
```

**What to collect from each tester:** full name, organisation, email, and a yes to "your questions and answers are logged so I can improve GARTH" (consent to log questions, plan 7.6).

---

## Adding one tester (about 5 minutes each)

### Step 1. Create the login

1. Supabase, project **garth-beta**, **Authentication**, **Users**.
2. **Add user**, then **Create new user** [Verify the exact labels on screen].
3. **Email:** the tester's email, typed in lower case.
4. **Password:** a new temporary password from your password manager, at least 16 characters. Never reuse one, and never paste it into a chat.
5. Tick **Auto Confirm User**.
6. Click **Create user**.

**It worked if** the tester's email appears in the Users list.

### Step 2. Add the profile row

Supabase, **SQL Editor**, open saved query `024_tester_profiles` (or paste this). Replace the three placeholders (name, organisation, email), then **Run**. You do not type any ID: the query looks up the account's ID from its email.

```sql
-- 024_tester_profiles.sql: adds the profiles row ask needs for each account
insert into profiles (id, email, full_name, organisation, is_active)
select id, email, 'FULL NAME', 'ORGANISATION', true
from auth.users
where email = 'person@example.com'
on conflict (id) do update set is_active = true
returning email, full_name, is_active;
```

**It worked if** it shows **one row** with the tester's email and `is_active` true. If it shows no rows, the email does not match the one in Step 1 exactly: copy it from the Users list and run again.

### Step 3. Check

```sql
-- Read only: everyone who can use GARTH, newest last
select email, full_name, organisation, is_active, invited_at
from profiles
order by invited_at;
```

**It worked if** the tester is listed with `is_active` = true.

### Step 4. Send the details (two separate messages)

1. **Email:** the welcome note plus the app link and their login email.
2. **A different channel** (WhatsApp or SMS): the temporary password only.

Sending the two apart means one intercepted message is not enough to log in.

Ask the tester to log in once, then change the password with **Forgot password** on the login page (B53; tested end to end in T8).

### Step 5. If "Forgot password" stops working

Fallback until a set-password page exists (week 1, one Lovable credit): when the tester asks for a new password, set it yourself in **Authentication, Users**, open the user, reset or change password [Verify the label], and send it again by the second channel.

### Step 6. Record it

Add a line to your private tester sheet (not a project file): name, organisation, date added, date welcome note sent. No passwords.

---

## Removing access

Use this when a tester leaves the beta or must be stopped at once.

1. SQL Editor:

```sql
-- Stops ask for this person on their very next question (proven in lock test T5)
update profiles set is_active = false
where email = 'person@example.com'
returning email, is_active;
```

2. **Authentication, Users**, open the user, **Ban user** [Verify the label]. This stops them logging in at all.

**It worked if** the update shows one row with `is_active` false, and the user shows as banned.

**To restore:** run the same update with `is_active = true` (keep `returning`), and remove the ban.

**Deactivating the test account:** same update, with the test account's email.

---

## Deleting a tester's data (on request)

**Authentication, Users**, open the user, **Delete user**. This removes their login, questions, answers and feedback (they are linked and deleted together). The cost log keeps only token counts with no question text. Do it within 30 days of the request (PRD). Then remove them from your private sheet.

---

## Troubleshooting

| What the tester sees | Likely cause | Fix |
|---|---|---|
| "Your access is not active. Contact the GARTH admin." | No profile row, or `is_active` is false | Run Step 2 again |
| "Session expired. Log in again." | Old login on that browser | Log out and in again |
| "Daily limit reached, resets at midnight IST." | 20 questions today (DAILY_QUESTIONS_PER_USER) | Wait, or raise the secret |
| "Please wait 5 seconds between questions." | Asked too quickly | Wait and ask again |
| Cannot log in at all | Auto Confirm not ticked, wrong password, or banned | Open the user in the Users screen; set a new password; check the ban |
| Reset email never arrives | Spam folder, or the Supabase built-in sender's hourly limit [Verify] | Check spam; wait an hour; or use Step 5 |
