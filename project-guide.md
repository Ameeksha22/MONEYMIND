# Welth - AI Finance Tracker | Complete Project Guide

## 1. App Kya Karti Hai?
**Welth** ek AI-powered personal finance manager hai. Aap apna **income/expense** track kar sakte ho, **receipt scan** karwa ke AI se auto-fill karwa sakte ho, **budget set** kar sakte ho, **recurring transactions** automate ho jaati hain, aur har mahine email report aati hai.

---

## 2. Tech Stack (Kaunsi Tools/Language Use Hui?)

| Tool | Kya Kaam Karta Hai |
|---|---|
| **Next.js 14** | Website framework — Server Components + Server Actions |
| **React 18** | UI components banane ka library |
| **JavaScript (JSX)** | Coding language |
| **Tailwind CSS** | Styling — "yeh text blue", "yeh card rounded" |
| **Prisma** | ORM — database se baat karna |
| **PostgreSQL** | Database — jahan sab data store hota hai |
| **Clerk** | Authentication — sign-in/sign-up |
| **ArcJet** | Security — rate limit + bot detection |
| **Gemini AI** | Google AI — receipt scan, insights generate |
| **Inngest** | Background jobs — alarm ki tarah auto chalta hai |
| **Resend** | Email bhejne ka service |
| **Zod** | Form validation |
| **Shadcn UI** | Beautiful ready-made components |
| **Recharts** | Charts/graphs banane ka library |
| **React Hook Form** | Form handle karna |
| **Sonner** | Toast notifications (popup messages) |

---

## 3. Database (4 Tables)

### User Table
| Column | Type | Explanation |
|---|---|---|
| id | String (UUID) | Unique ID auto-generate |
| clerkUserId | String (Unique) | Clerk se aaya user ID |
| email | String (Unique) | User ka email |
| name | String? | User ka naam |
| imageUrl | String? | Profile photo URL |
| createdAt | DateTime | Account kab bana |
| updatedAt | DateTime | Last update kab hua |

**Relations:** Has many Accounts, Transactions, Budget

### Account Table
| Column | Type | Explanation |
|---|---|---|
| id | String (UUID) | Unique ID |
| name | String | "Main Checking", "Savings" |
| type | Enum (CURRENT/SAVINGS) | Account type |
| balance | Decimal | Current balance |
| isDefault | Boolean | Default account? |
| userId | String | Foreign key → User |

### Transaction Table
| Column | Type | Explanation |
|---|---|---|
| id | String (UUID) | Unique ID |
| type | Enum (INCOME/EXPENSE) | Paisa aaya ya gaya |
| amount | Decimal | Kitna paisa |
| description | String? | Kya khareeda? |
| date | DateTime | Kab hua |
| category | String | Salary, Groceries, Rent etc. |
| receiptUrl | String? | Receipt photo link |
| isRecurring | Boolean | Har mahine hota hai? |
| recurringInterval | Enum | DAILY/WEEKLY/MONTHLY/YEARLY |
| nextRecurringDate | DateTime? | Agli baar kab hoga |
| status | Enum | PENDING/COMPLETED/FAILED |
| userId | String | Foreign key → User |
| accountId | String | Foreign key → Account |

### Budget Table
| Column | Type | Explanation |
|---|---|---|
| id | String (UUID) | Unique ID |
| amount | Decimal | Budget kitna hai |
| lastAlertSent | DateTime? | Last alert kab bheja |
| userId | String (Unique) | Foreign key → User |

---

## 4. Complete App Flow (Step-by-Step)

### Step 1: `middleware.js` — Security Check
```
User request aaya
  → ArcJet check (bot hai ya real user?)
  → Clerk check (login kiya hai?)
  → Agar /dashboard ya /account par jaana hai aur login nahi:
      → Redirect to /sign-in
  → Warna: allow
```

### Step 2: `app/layout.js` — Main Layout
```
Har page par common:
  → ClerkProvider (auth context)
  → Header (navigation bar)
  → main content (children)
  → Toaster (popups dikhane ke liye)
  → Footer
```

### Step 3: `app/page.js` — Landing Page
```
Koi bhi website kholta hai to dikhta hai:
  → Hero Section: "Manage Your Finances with Intelligence"
  → Stats: 50K+ users, $2B+ transactions, 99.9% uptime, 4.9/5 rating
  → 6 Features: AI Analytics, Receipt Scanner, Budget Planning, etc.
  → How It Works: 3 easy steps
  → Testimonials: 3 users ke reviews
  → "Get Started" button
```

### Step 4: `components/header.jsx` — Navigation
```
Fixed top header mein:
  → Logo "Welth"
  → SignedOut: Features, Testimonials links + Login button
  → SignedIn: Dashboard button + Add Transaction + User profile
  
AUR: checkUser() auto-run hota hai har baar
  → Clerk se user fetch karo
  → DB mein search karo clerkUserId se
  → Nahi mila → naya bana do
  → Mila → use karo
```

### Step 5: `app/(auth)/sign-in` + `app/(auth)/sign-up` — Login/Register
```
Clerk ka pre-built form:
  → Email + Password
  → Google/GitHub login bhi
  → Success → redirect to /dashboard
```

### Step 6: `app/(main)/dashboard/page.jsx` — Dashboard
```
Login ke baad yeh main page dikhta hai:

  1️⃣ Budget Progress:
     Monthly Budget Default Account
     "Is mahine $3500 mein se $2000 spent"
     Edit button → inline edit → updateBudget()
     Progress bar (green < 75%, yellow < 90%, red > 90%)

  2️⃣ Dashboard Overview (2 columns):
     LEFT: Recent Transactions (last 5 + account selector)
     RIGHT: Monthly Expense Breakdown (Pie chart)

  3️⃣ Accounts Grid:
     "Add New Account" button (dashed border)
     + Har account ka card (name, balance, type, default toggle)
```

### Step 7: `components/create-account-drawer.jsx` — Create Account
```
"Add New Account" dabaya:
  → Neeche se drawer slide hoke aata hai
  → Form: Name, Type (CURRENT/SAVINGS), Balance, isDefault toggle
  → Submit → createAccount() Server Action:
      → ArcJet rate limit check
      → Pehla account hai to auto default
      → DB mein save
  → Toast: "Account created successfully"
```

### Step 8: `app/(main)/transaction/create/page.jsx` — Add Transaction
```
Form mein bharte ho:
  → Type: INCOME/EXPENSE
  → Amount: $
  → Account: kis account se?
  → Category: Salary, Groceries, Rent etc.
  → Date: Calendar se pick
  → Description: optional note
  → Recurring Toggle + Interval (DAILY/WEEKLY/MONTHLY/YEARLY)
  
  Receipt Scanner:
    → Photo upload karo
    → Gemini AI scan karta hai
    → extract karta hai: amount, date, description, category
    → Auto-fill form
    
  Submit → createTransaction():
    → ArcJet rate limit check
    → DB transaction: transaction create + balance update
    → Recurring hai to nextRecurringDate calculate
    → Redirect to account page
```

### Step 9: `app/(main)/account/[id]/page.jsx` — Account Detail
```
Kisi account par click karo → detail page:
  → Account name + type (Current/Savings)
  → Balance + transaction count
  
  AccountChart:
    → Bar chart: Income (green) vs Expense (red)
    → Date range: 7D, 1M, 3M, 6M, All
    → Summary: Total Income, Total Expenses, Net
    
  TransactionTable:
    → Saari transactions sorted by date desc
    → Search by description
    → Filter: Income/Expense, Recurring/Non-recurring
    → Sort: Date, Amount, Category
    → Bulk Delete: checkbox select → delete
    → Edit: pencil icon → redirect to /transaction/create?edit=id
    → Recurring badge with tooltip showing next date
    → Pagination: 10 per page
```

### Step 10: Background Jobs (Inngest) — Auto Tasks

**Job 1 — Daily Midnight: `triggerRecurringTransactions`**
```
Har roz 12 baje:
  → DB mein saare recurring transactions dhoondo
  → Jinki nextRecurringDate <= today hai
  → Unke liye event fire karo
```

**Job 2 — Event Handler: `processRecurringTransaction`**
```
Event receive karke:
  → Naya transaction create karo (same amount, category)
  → Account balance update karo
  → lastProcessed update karo
  → nextRecurringDate calculate karo
```

**Job 3 — 1st of Month: `generateMonthlyReports`**
```
Har mahine ki 1st tarikh:
  → Har user ke liye pichle mahine ka data collect karo
  → Gemini AI se 3 insights generate karo
    (e.g., "Aapka sabse bada kharch housing mein hai")
  → Email bhejo: Total Income, Expenses, Category breakdown, Insights
```

**Job 4 — Every 6 Hours: `checkBudgetAlerts`**
```
Har 6 ghante mein:
  → Har budget check karo
  → Agar expenses >= 80% of budget:
    → Email alert bhejo
    → lastAlertSent update karo
```

---

## 5. Important Keywords (Simple Definitions)

| Keyword | Simple Meaning |
|---|---|
| **Server Action** | "use server" — Client se directly server function call |
| **Server Component** | Jo page server par banta hai — fast loading |
| **Client Component** | "use client" — Browser mein chalta hai — interactive features |
| **Prisma ORM** | JS mein database queries likhne ka tarika |
| **Schema** | Table ka structure — "user table mein kya columns hain" |
| **Migration** | Schema change ko DB mein apply karna |
| **Middleware** | Beech mein aane wala code — request aai, check karega, phir page khulega |
| **Auth** | Authentication — user kaun hai? login hai? |
| **Revalidate** | Cache clear karna — naya data dikhane ke liye |
| **Rate Limiting** | Ek user kitni baar request bhej sakta hai |
| **Recurring** | Baar baar repeat — "har mahine rent pay" |
| **Cron** | Time-based schedule — "roz midnight ko run" |
| **Toast** | Popup notification — "Account created" |
| **Zod** | Validation library — "amount required" |
| **Drawer** | Neeche se slide hoke aane wala panel |
| **Suspense** | Loading state — "data aane tak spinner" |
| **Upsert** | Update ya Create — jo pehle se ho to update, nahi to create |
| **Enum** | Fixed options — INCOME ya EXPENSE, CURRENT ya SAVINGS |
| **Cascade Delete** | User delete to uske saare accounts/transactions bhi delete |
| **Singleton** | Ek hi instance — Prisma client baar baar na bane |
| **Exponential Backoff** | Retry delay — pehle 2s, phir 4s, phir 8s |
| **Throttle** | Limit — 10 transactions per minute per user |

---

## 6. Files and Their Purpose

### Root Config Files
| File | Kaam |
|---|---|
| `package.json` | Dependencies + scripts |
| `next.config.mjs` | Next.js settings (images, server actions) |
| `tailwind.config.js` | Tailwind CSS config + colors |
| `middleware.js` | ArcJet + Clerk middleware |
| `jsconfig.json` | Path alias (`@/`) |
| `.env.example` | Environment variables template |

### `app/` — Pages
| File | Kaam |
|---|---|
| `layout.js` | Root layout (Clerk, Header, Toaster) |
| `page.js` | Landing page |
| `not-found.jsx` | 404 page |
| `globals.css` | Global styles + Tailwind |
| `(auth)/layout.js` | Auth layout (centered) |
| `(auth)/sign-in/page.jsx` | Sign In (Clerk) |
| `(auth)/sign-up/page.jsx` | Sign Up (Clerk) |
| `(main)/layout.js` | Protected layout |
| `(main)/dashboard/page.jsx` | Dashboard main page |
| `(main)/dashboard/layout.js` | Dashboard wrapper |
| `(main)/account/[id]/page.jsx` | Account detail page |
| `(main)/transaction/create/page.jsx` | Add/Edit transaction |

### `app/(main)/dashboard/_components/`
| File | Kaam |
|---|---|
| `account-card.jsx` | Single account card with default toggle |
| `budget-progress.jsx` | Budget bar with inline edit |
| `transaction-overview.jsx` | Recent transactions + Pie chart |

### `app/(main)/account/_components/`
| File | Kaam |
|---|---|
| `account-chart.jsx` | Bar chart (income vs expense) |
| `transaction-table.jsx` | Table with pagination |
| `no-pagination-transaction-table.jsx` | Table without pagination |

### `app/(main)/transaction/_components/`
| File | Kaam |
|---|---|
| `transaction-form.jsx` | Main form (React Hook Form + Zod) |
| `recipt-scanner.jsx` | Receipt upload + AI scan button |

### `app/api/`
| File | Kaam |
|---|---|
| `seed/route.js` | Seed data API |
| `inngest/route.js` | Inngest background jobs endpoint |

### `app/lib/`
| File | Kaam |
|---|---|
| `schema.js` | Zod validation schemas |

### `actions/` — Server Actions
| File | Functions | Kaam |
|---|---|---|
| `dashboard.js` | `getUserAccounts()`, `createAccount()`, `getDashboardData()` | Account CRUD |
| `transaction.js` | `createTransaction()`, `getTransaction()`, `updateTransaction()`, `getUserTransactions()`, `scanReceipt()` | Transaction CRUD + AI scan |
| `account.js` | `getAccountWithTransactions()`, `bulkDeleteTransactions()`, `updateDefaultAccount()` | Account detail + bulk ops |
| `budget.js` | `getCurrentBudget()`, `updateBudget()` | Budget upsert |
| `send-email.js` | `sendEmail()` | Email via Resend |
| `seed.js` | `seedTransactions()` | 90 days demo data |

### `lib/` — Utilities
| File | Kaam |
|---|---|
| `prisma.js` | Prisma client singleton |
| `checkUser.js` | Auto user registration |
| `utils.js` | `cn()` utility (Tailwind class merge) |
| `arcjet.js` | Rate limiting config |
| `inngest/client.js` | Inngest client setup |
| `inngest/function.js` | All background jobs |

### Other
| File | Kaam |
|---|---|
| `data/categories.js` | 16 categories with colors + subcategories |
| `data/landing.js` | Landing page static content |
| `hooks/use-fetch.js` | Custom hook for Server Actions |
| `emails/template.jsx` | Email templates (React Email) |
| `components/header.jsx` | Navigation bar |
| `components/hero.jsx` | Landing hero section |
| `components/create-account-drawer.jsx` | Account creation form |
| `prisma/schema.prisma` | Database schema |
| `prisma.config.ts` | Prisma config |

---

## 7. Input/Output Summary

| Feature | Input | Process | Output |
|---|---|---|---|
| Sign In | Email + Password | Clerk Auth | Login session |
| Create Account | Name, Type, Balance | Prisma create | New account card |
| Add Transaction | Amount, Category, etc. | DB create + balance update | Toast + redirect |
| Receipt Scan | Image file | Gemini AI → JSON parse | Auto-filled form |
| Bulk Delete | Transaction IDs | DB delete + balance revert | Table refresh |
| Recurring Tx | isRecurring + interval | Inngest background job | Auto monthly entries |
| Monthly Report | User email | Stats + AI insights → Email | Inbox mein report |
| Budget Alert | Budget % check | If >= 80% → send email | Alert email |
| Seed Data | Hardcoded IDs | 90 days random data | Demo transactions |

---

## 8. Ek Line Mein

> **"Welth ek AI-powered finance tracker hai — jaha aap income/expense add karte ho, receipt scan karwa ke AI se auto-fill kara sakte ho, budget set kar sakte ho, recurring transactions auto-ho jaati hain, aur har mahine AI-generated insights ke saath email report aati hai."**

---

# Interview Questions & Answers

## 🟢 Basic Level

### Q1. Yeh project kis framework mein bana hai?
**Ans:** Next.js 14 (React framework) mein bana hai. Next.js server-side rendering, server components aur server actions provide karta hai.

### Q2. Database ke liye kya use kiya hai?
**Ans:** PostgreSQL database ke saath **Prisma ORM**. Prisma ek modern ORM hai jo JavaScript mein type-safe database queries likhne deta hai.

### Q3. Authentication kaise handle ki hai?
**Ans:** **Clerk** ka use kiya hai. Clerk ek third-party auth service hai jo sign-in, sign-up, session management provide karti hai. Humne Clerk ke pre-built components (`<SignIn />`, `<SignUp />`) use kiye hain.

### Q4. Kya use kiya hai forms validate karne ke liye?
**Ans:** **Zod** library use ki hai. Zod ek schema validation library hai. Jaise `transactionSchema` mein define kiya hai ki amount required hai, type INCOME ya EXPENSE hona chahiye. Forms mein **React Hook Form** ke saath `zodResolver` use kiya hai.

### Q5. Styling kaise ki hai?
**Ans:** **Tailwind CSS** use kiya hai. Utility-first CSS framework hai — directly HTML mein classes likh dete ho jaise `text-blue-600`, `bg-white`, `p-4`. **Shadcn UI** ke pre-built components bhi use kiye hain.

### Q6. AI feature kya hai is project mein?
**Ans:** Do AI features hain:
1. **Receipt Scanner** — Aap receipt ka photo upload karte ho, **Gemini AI** usse scan karke amount, date, description, category extract karta hai aur form auto-fill karta hai
2. **Monthly Insights** — Har mahine Gemini AI financial data analyze karke 3 actionable insights generate karta hai jo email mein bheji jaati hain

### Q7. Server Action kya hota hai?
**Ans:** Server Action ek `"use server"` directive wala function hai jo **server par run hota hai** lekin client se directly call kiya ja sakta hai (jaise form submit). Jaise `createTransaction()` — user form submit karta hai to server par transaction banti hai aur balance update hota hai. `revalidatePath()` se UI bhi refresh hota hai.

### Q8. `checkUser.js` file kya karti hai?
**Ans:** Jab bhi koi user koi page kholta hai, Header component `checkUser()` ko call karta hai. Ye function:
1. Clerk se current user fetch karta hai
2. DB mein `clerkUserId` se search karta hai
3. Agar nahi mila → naya user DB mein create karta hai
4. Mil gaya to existing user return karta hai

### Q9. `"use client"` aur `"use server"` mein kya antar hai?
**Ans:**
- `"use client"` — Component browser (client) mein chalta hai, isme React hooks (`useState`, `useEffect`) use kar sakte ho, interactive features handle kar sakte ho
- `"use server"` — Function sirf server par chalta hai, client se direct call kar sakte ho, sensitive operations (DB queries, auth) yahan karo

### Q10. Enum kya hote hain? Is project mein kaunse enums hain?
**Ans:** Enum fixed options ka set hota hai. Is project mein 4 enums hain:
- `TransactionType`: INCOME, EXPENSE
- `AccountType`: CURRENT, SAVINGS
- `TransactionStatus`: PENDING, COMPLETED, FAILED
- `RecurringInterval`: DAILY, WEEKLY, MONTHLY, YEARLY

---

## 🟡 Intermediate Level

### Q11. Prisma schema mein `@relation` aur `onDelete: Cascade` ka kya matlab hai?
**Ans:**
- `@relation` — do tables ke beech relationship define karta hai (foreign key)
- `onDelete: Cascade` — agar parent record delete ho to child records bhi auto-delete ho jayein
- Jaise agar **User** delete kiya to uske saare **Accounts**, **Transactions**, **Budget** bhi delete ho jayenge

### Q12. `db.$transaction` kya hai aur kyun use kiya?
**Ans:** Prisma ka `$transaction` multiple database operations ko ek saath execute karta hai. Agar ek bhi fail ho to **sab fail ho jaate hain** (atomic operation). Jaise `createTransaction()` mein:
1. Transaction create karo
2. Account balance update karo

Dono ek saath honge — agar balance update fail ho to transaction bhi nahi banegi. Data consistent rahta hai.

### Q13. ArcJet se kya protect kiya hai?
**Ans:** ArcJet 2 kaam karta hai:
1. **Shield** — Security threats detect karta hai (DRY_RUN mode mein hai, block nahi karta sirf log karta hai)
2. **Detect Bot** — Search engines aur bots ko allow karta hai, lekin malicious bots ko detect karta hai
3. **Rate Limiting** — Har user sirf 10 requests per hour bhej sakta hai (account aur transaction creation ke liye)

### Q14. Inngest background jobs kaise kaam karti hain?
**Ans:** Inngest ek background job platform hai. Isme:
1. Aap **function define** karte ho (`inngest.createFunction`)
2. Event ya **CRON schedule** set karte ho
3. Inngest automatically trigger karta hai
4. Retry, throttling, error handling sab built-in hai

**Is project mein 4 jobs hain:**
- `triggerRecurringTransactions` — daily midnight → recurring transactions ke liye events fire karta hai
- `processRecurringTransaction` — event receive karta hai → naya transaction create + balance update
- `generateMonthlyReports` — 1st of month → stats nikaalta hai, Gemini se insights generate karta hai, email bhejta hai
- `checkBudgetAlerts` — har 6 hours → budget threshold (80%) check karta hai, alert email bhejta hai

### Q15. `useFetch` hook kaise kaam karta hai?
**Ans:** `useFetch` ek custom React hook hai jo Server Actions ko wrap karta hai:

```js
const { data, loading, error, fn } = useFetch(createAccount);

// fn() call karte hi → loading = true
// Response aate hi → data set, toast success
// Error aane par → error set, toast error
// Finally → loading = false
```

**States manage karta hai:** `data`, `loading`, `error` — alag alag UI dikhane ke liye.

### Q16. `revalidatePath()` kyun use karte hain?
**Ans:** Next.js data cache karta hai performance ke liye. Jab hum DB mein kuch change karte hain (naya account banaya, transaction delete kiya), to cache mein purana data hi rahega. `revalidatePath("/dashboard")` se woh cache clear ho jata hai aur page naye data ke saath render hota hai.

### Q17. `serializeTransaction` / `serializeDecimal` function kyun likhna pada?
**Ans:** Prisma `Decimal` type use karta hai exact precision ke liye. Lekin jab yeh data client (browser) ko bhejte hain to Decimal JSON mein directly serializable nahi hota. Isliye hum `.toNumber()` se convert karte hain — balance ko number mein badalte hain taake component mein directly `$` ke saath display kar sakein.

### Q18. Zod ka `superRefine` kya karta hai?
**Ans:** `superRefine` complex validation ke liye hota hai. Jaise:
```js
.superRefine((data, ctx) => {
  if (data.isRecurring && !data.recurringInterval) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Recurring interval required for recurring transactions",
      path: ["recurringInterval"],
    });
  }
});
```
Matlab — agar "Recurring Transaction" ON hai to recurringInterval dena compulsory hai.

### Q19. Bulk Delete Transactions kaise kaam karta hai?
**Ans:** `bulkDeleteTransactions(transactionIds)`:
1. Saare selected transactions DB se fetch karo
2. Group by account → har account ke liye balance change calculate karo
   - EXPENSE delete → balance increase (kyuki kharcha hat raha hai)
   - INCOME delete → balance decrease
3. `db.$transaction` mein:
   - Saari transactions delete karo
   - Har account ka balance update karo
4. `revalidatePath("/dashboard")` aur `revalidatePath("/account/[id]")`

### Q20. Recurring Transactions ka mechanism kya hai?
**Ans:**
1. **User create karta hai** — `isRecurring: true` + `recurringInterval` (DAILY/WEEKLY/MONTHLY/YEARLY) + `nextRecurringDate` calculate
2. **Daily midnight** — `triggerRecurringTransactions` CRON chalega → saari due recurring transactions ke liye event fire karega
3. **Event handler** `processRecurringTransaction`:
   - Naya transaction create (same amount, category, type)
   - Account balance update
   - `lastProcessed` update
   - Next `nextRecurringDate` calculate
4. **Throttle** — 10 transactions per minute per user se zyada process nahi honge

---

## 🔴 Advanced Level

### Q21. Is project mein Server Components aur Client Components ka mix kyun use kiya hai?
**Ans:** **Performance optimization** ke liye. Next.js 14 App Router me:
- **Server Components** (default) — fast hoti hain kyunki server par render hoti hain, less JavaScript browser bhejna padta hai. Jaise `DashboardPage`, `AccountPage` — yeh Server Components hain jo DB se data fetch karte hain
- **Client Components** (`"use client"`) — tab use karte hain jab hume **interactivity** chahiye: event handlers (`onClick`), hooks (`useState`, `useEffect`), browser APIs. Jaise `ReceiptScanner`, `AccountChart`, `TransactionTable`

**Pattern:** Data fetch Server Component mein karo, interactive UI Client Component mein pass karo (props ke through).

### Q22. Prisma singleton pattern kyun use karte hain?
**Ans:** `lib/prisma.js` mein:
```js
const globalForPrisma = globalThis;
export const db = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
```
Next.js development mode mein hot reload hota hai. Har reload par naya `PrismaClient` banega to **connection limit exceed** ho sakta hai. Singleton pattern ensure karta hai ki ek hi instance re-use ho.

### Q23. Gemini AI receipt scanning ka architecture samjhao.
**Ans:**
1. **Client side** — User `<input type="file">` se image select karta hai
2. **ArrayBuffer + Base64** — File ko `arrayBuffer()` mein convert karo, phir `Buffer.from().toString("base64")` se Base64 string banai
3. **Server Action** `scanReceipt(file)` — Gemini API call:
   ```js
   const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
   const result = await model.generateContent([
     { inlineData: { data: base64String, mimeType: file.type } },
     prompt // "Analyze this receipt... return JSON with amount, date, description..."
   ]);
   ```
4. **Response parse** — Gemini ka response text hota hai, hum JSON mein parse karte hain (```json...``` hatane ke baad)
5. **Auto-fill** — parsed data form mein set karte hain (`setValue()`)

**Error handling:** Agar receipt nahi hai to empty object return. JSON parse fail ho to error throw.

### Q24. Monthly Report Generation ka flow samjhao.
**Ans:**
1. **Trigger:** CRON `"0 0 1 * *"` — har mahine ki 1st date ko midnight par
2. **Fetch users:** Saare users DB se lo
3. **Har user ke liye:**
   a. **`getMonthlyStats(userId, lastMonth)`** — pichle mahine ki saari transactions ka aggregation:
      - `totalIncome`, `totalExpenses`, `byCategory` (category-wise grouping)
   b. **AI Insights** — `generateFinancialInsights(stats, monthName)`:
      - Gemini ko prompt bhejo: "Analyze this financial data..."
      - 3 concise insights return karo as JSON array
   c. **Email send:** `sendEmail()` via Resend with `EmailTemplate` (React Email component)
4. **Return:** `{ processed: users.length }`

### Q25. Budget Alert mechanism kaise kaam karta hai?
**Ans:**
1. **Trigger:** CRON `"0 */6 * * *"` — har 6 hours mein
2. **Fetch budgets** with user + default account
3. **Har budget ke liye:**
   a. Current month ka total EXPENSE calculate karo
   b. `percentageUsed = (totalExpenses / budgetAmount) * 100`
   c. **Condition:** Agar `percentageUsed >= 80` aur last alert new month mein nahi bheja gaya:
      - Email bhejo: "You've used X% of your monthly budget"
      - `lastAlertSent` update karo
4. **`isNewMonth()`** function check karta hai ki last alert aur current date same month mein toh nahi hai

### Q26. `updateTransaction()` mein balance adjustment ka logic kya hai?
**Ans:** Jab transaction edit hoti hai to original amount aur naye amount ka difference calculate karte hain:
```js
const oldBalanceChange = originalTransaction.type === "EXPENSE"
  ? -originalTransaction.amount.toNumber()
  : originalTransaction.amount.toNumber();

const newBalanceChange = data.type === "EXPENSE" ? -data.amount : data.amount;
const netBalanceChange = newBalanceChange - oldBalanceChange;

await tx.account.update({
  where: { id: data.accountId },
  data: { balance: { increment: netBalanceChange } }
});
```
Example: Pehle $100 EXPENSE tha (balance -100), ab $150 EXPENSE kiya (balance -150) → net change = -150 - (-100) = -50. Balance mein $50 aur ghatayenge.

### Q27. `serializeDecimal` har Server Action mein kyun likhna padta hai? Kya better approach ho sakti hai?
**Ans:** `serializeDecimal` Prisma Decimal objects ko number mein convert karta hai kyunki Decimal JSON.stringify() mein sahi se serializable nahi hota.

**Better approach:** Prisma client-level middleware ya hooks mein auto-serialization kar sakte hain:
```js
prisma.$use(async (params, next) => {
  const result = await next(params);
  return JSON.parse(JSON.stringify(result, (key, value) => {
    return typeof value === "object" && value?.constructor?.name === "Decimal"
      ? value.toNumber()
      : value;
  }));
});
```
Isse har action mein alag se serialize nahi karna padega.

### Q28. Is project mein error handling kaise ki gayi hai?
**Ans:**
1. **Server Actions** — har action try/catch mein hai, errors throw ya return kiye jaate hain
2. **useFetch hook** — error aane par `toast.error()` dikhata hai
3. **Unauthorized** — agar user logged in nahi hai to `throw new Error("Unauthorized")`
4. **User not found** — agar DB mein user exist nahi karta
5. **Input validation** — Zod schema se form validation, type checking
6. **ArcJet** — rate limit exceed hone par error throw
7. **Client side** — receipt scanner mein file size > 5MB check, Gemini response parse fail
8. **Prisma errors** — `db.$transaction` mein koi bhi query fail to sab rollback

### Q29. Database indexes kyun banaye (`@@index`)?
**Ans:** `@@index([userId])` aur `@@index([accountId])` — yeh database indexes hain jo query performance improve karte hain. Jab hum frequently `where: { userId: user.id }` se queries chalate hain to index se data quickly find hota hai — full table scan nahi karna padta.

### Q30. Agar is project ko scale karna ho to kaunse improvements karoge?
**Ans:**
1. **Caching** — Redis introduce karo for frequently accessed data (dashboard data)
2. **Pagination** — Transactions mein server-side pagination (cursor-based) — abhi client-side pagination hai jo saara data ek saath fetch karta hai
3. **Database** — Connection pooling (PgBouncer), read replicas
4. **File upload** — Receipts ko cloud storage (S3/Cloudinary) par store karo, DB mein sirf URL
5. **Background jobs** — Inngest ko queue-based system (Bull + Redis) se replace karo for better reliability
6. **TypeScript** — JavaScript se TypeScript migrate karo for type safety
7. **Testing** — Unit tests (Jest/Vitest) + Integration tests + E2E tests (Cypress/Playwright)
8. **API rate limiting** — Global rate limiting introduce karo (not just account/transaction creation)
9. **Error monitoring** — Sentry ya Datadog integrate karo
10. **Multi-tenancy** — Agar multiple organizations support karna hai to schema redesign

### Q31. Next.js App Router vs Pages Router — is project mein App Router kyu use kiya?
**Ans:** **App Router** Next.js 13+ ka modern routing system hai. Reasons:
1. **Server Components by default** — less client-side JS, faster page loads
2. **Nested layouts** — `(auth)` aur `(main)` group layouts → auth pages alag layout, main app alag
3. **Server Actions** — `"use server"` se directly DB operations, no need for API routes
4. **Suspense support** — loading states easy implement
5. **Route groups** — `(auth)` bracket wali folders URL mein appear nahi hoti

### Q32. Clerk ke custom sign-in URL (`/sign-in`) kaise configure kiye?
**Ans:** `.env.example` mein:
```
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/onboarding
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding
```
Aur `middleware.js` mein Clerk middleware is URL ko handle karta hai. `(auth)/sign-in/[[...sign-in]]/page.jsx` mein Clerk ka `<SignIn />` component render hota hai.

### Q33. `@@map("users")` aur `@@map("accounts")` ka kya use hai?
**Ans:** Prisma mein model ka naam `User` hai, lekin database table ka naam `users` rakhna hai. `@@map("users")` model ko table se map karta hai. Iss tarah code mein singular `User` likhte ho, database mein plural `users` table hoti hai — yeh ek naming convention hai.

### Q34. Email Templates React components mein kaise bane hain?
**Ans:** `@react-email/components` library se:
- `Html`, `Body`, `Container`, `Heading`, `Text`, `Section`, `Preview` — yeh sab React components hain jo HTML email render karte hain
- **Conditional rendering:** `type === "monthly-report"` ya `type === "budget-alert"` ke hisaab se alag template render hota hai
- Inline styles use kiye gaye hain kyunki email clients external CSS support nahi karte
- Live preview ke liye `npm run email` se email dev server chalta hai

### Q35. `next.config.mjs` mein `serverActions.bodySizeLimit: "5mb"` kyun set kiya?
**Ans:** Receipt scanning feature mein user 5MB tak ki image upload kar sakta hai. Default Next.js server actions body size limit 1MB hoti hai. Isliye limit badhani padi taake bade images bhi accept ho sakein.

### Q36. `createAccount()` mein first account automatically default kyun ban jaata hai?
**Ans:**
```js
const existingAccounts = await db.account.findMany({ where: { userId: user.id } });
const shouldBeDefault = existingAccounts.length === 0 ? true : data.isDefault;
```
Logic: Agar user ka koi account exist nahi karta (pehla account bana raha hai), to automatically default bana do. Warna user ki preference use karo. Isse ensure hota hai ki user ke paas hamesha kam se kam ek default account ho.

### Q37. Is project mein security kaise ensure ki gayi hai?
**Ans:**
1. **Clerk Authentication** — har protected route par auth check
2. **ArcJet Security** — bot detection + rate limiting (10 req/hour per user)
3. **Server Actions only** — sensitive operations sirf server par hote hain, client ke code mein DB credentials nahi hai
4. **Input Validation** — Zod se form validation
5. **Authorization checks** — har action mein `userId` verify karte hain ki user apna hi data access kar raha hai
6. **Cascade Delete** — user delete to saara data delete
7. **Environment variables** — API keys `.env` file mein, code mein directly nahi

### Q38. `hero.jsx` mein scroll-based animation kaise implement ki?
**Ans:**
```jsx
const imageRef = useRef(null);
useEffect(() => {
  const imageElement = imageRef.current;
  const handleScroll = () => {
    const scrollPosition = window.scrollY;
    if (scrollPosition > 100) {
      imageElement.classList.add("scrolled");
    } else {
      imageElement.classList.remove("scrolled");
    }
  };
  window.addEventListener("scroll", handleScroll);
  return () => window.removeEventListener("scroll", handleScroll);
}, []);
```
CSS mein:
```css
.hero-image { transform: rotateX(15deg); transition: transform 0.5s ease-out; }
.hero-image.scrolled { transform: rotateX(0deg) translateY(40px); }
```
Matlab: Scroll karne par image 15° tilt se seedhi ho jaati hai aur thoda upar aati hai — 3D perspective effect.

### Q39. Agar user ek hi transaction 2 baar submit kar de to kya hoga?
**Ans:** Agar user same data 2 baar submit karta hai:
- **Pehli baar:** Transaction create hogi, balance update hoga
- **Dusri baar:** Dobara same transaction create hogi + balance phir se update hoga

**Idempotency** nahi hai — isko prevent karne ke liye:
1. Client side: Submit button disable after click (`disabled={transactionLoading}`)
2. Server side: Duplicate detection with unique constraints (e.g., same amount + account + description + date within time window)
3. Rate limiting (ArcJet) bhi help karta hai — 10 requests per hour se zyada nahi

### Q40. Project structure mein route groups `(auth)` aur `(main)` kyun use kiye gaye hain?
**Ans:** Route groups `()` Next.js App Router ki feature hai:
- **`(auth)`** — sign-in/sign-up pages ka common layout (centered form)
- **`(main)`** — dashboard/account/transaction pages ka common layout (container with margin)
- Round brackets **URL mein appear nahi hote** — `/dashboard` hi rahega, `/(main)/dashboard` nahi
- Isse layouts organize karna easy ho jata hai bina URL structure change kiye

