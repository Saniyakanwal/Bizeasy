# 🗺️ BizEasy: Multi-Phase Production Execution Roadmap

This blueprint breaks down the core application workflow into modular engineering sprints. Every phase outlines the exact database schema interaction required with Supabase.

---

## 🚀 PHASE 1: Public Interface & Authentication Baseline
*Focus: Landing entry state and merchant authentication storage configuration.*

### 🛠️ UI/UX Deliverables
- [ ] Create the main conversion Landing Page (`/`).
- [ ] Display branding header text **BizEasy.** at the top boundary.
- [ ] Add an attractive premium minimalist SaaS tagline beneath the header.
- [ ] Build a primary call-to-action (CTA) button labeled `"Digital Shop"`.
- [ ] Create unified clean login and signup screen layouts (`/login`, `/signup`).

### 🗄️ Supabase Persistence Integration
*   When a new merchant uses the register screen, a secure authentication account is generated via `supabase.auth.signUp()`.
*   The CTA routing monitor verifies the user session metadata using `supabase.auth.getUser()`. If null, routes to authentication screens.

---


## ⚙️ PHASE 2: Initial Merchant Onboarding & Profiling (`/setup-initial`)
*Focus: Capturing foundational merchant data records before workspace activation.*

### 🛠️ UI/UX Deliverables
- [ ] Create a lightweight entry onboarding view (`app/setup-initial/page.tsx`).
- [ ] Provide an image placeholder/uploader element for the business brand logo.
- [ ] Add a clean single text field capturing the `Business Name`.
- [ ] Deploy a solid submission trigger button labeled `"Create"`.

### 🗄️ Supabase Persistence Integration
*   On form submission, the system writes a new row into the **`profiles` table**:
```sql
    -- Target row payload structure:
    id: auth.uid() -- Automatically maps to user authentication ID
    business_name: text -- Input value captured from the form text field
    logo_url: text -- Points to the uploaded asset in Supabase Storage buckets
    is_approved: false -- DEFAULTS TO FALSE STAGE [CRITICAL GATEWAY RULE]
    ```
*   Upon successful write resolution, the client router pushes the merchant to `/dashboard`.

---

## 📊 PHASE 3: Core Workspace Admin Dashboard (`/dashboard`)
*Focus: Real-time analytics view counters, inventory control, and profile configuration toggles.*

### 🛠️ UI/UX Deliverables
- [ ] Create the centralized merchant dashboard layout viewport (`app/dashboard/page.tsx`).
- [ ] Display the uploaded business brand logo on the top header bar.
- [ ] Build an interactive profile icon dropdown menu revealing exactly two tracking endpoints: `Setup` and `Dashboard`.
- [ ] Add three minimalist numbers counters displaying: `Pending Orders`, `Delivered Orders`, and `Total Orders`.
- [ ] Embed a prominent secondary trigger link block labeled `Add Item +`.
- [ ] Render a real-time order history tracking table displaying chronological data streams with an active `"Mark as Delivered"` state modifier handler.

### 🗄️ Supabase Persistence Integration
*   **Counters Engine:** Queries the aggregate metrics from the **`orders` table** using a count logic filtered by the user session identity (`.eq('business_id', user.id)`).
*   **Status Modifier Pipeline:** Clicking `"Mark as Delivered"` executes a `supabase.from('orders').update({ status: 'delivered' }).eq('id', orderId)` database block. This automatically increments the Delivered Counter metrics on the UI.

---

## 🛠️ PHASE 4: Dual-Engine Setup Engine & Admin WhatsApp Gate
*Focus: Twin-pane live visual sandbox customized theme state, payment policies, and approval pipelines.*

### 🛠️ UI/UX Deliverables
- [ ] Create the advanced customization system split interface (`app/dashboard/setup/page.tsx`).
- [ ] **Locked Configuration Check:** Render Logo and Business Name at the top view in a locked, read-only configuration state.
- [ ] **Form Fields (Left Section):** Add custom tagline input text area, Background/Text color swatch controllers, New Item creation inputs (Image, Title, Description, Price), Payment Policy dropdown selection menu, and active WhatsApp account target input field.
- [ ] **Dynamic Sandboxed Preview (Right Section):** Build an active mockup workspace mirroring input configurations locally in real-time.
- [ ] Add the primary global activation trigger labeled `"Publish"`.
- [ ] **Verification Waiting Loop Screen:** Create a fallback animated loading terminal informing the user that approval state verification is pending.
- [ ] **Success Landing Link Panel:** Renders the customized dynamic storefront link layout featuring a high-end 1-click **"Copy Link"** clipboard block.

### 🗄️ Supabase Persistence Integration
*   **Item Addition Sub-Routine:** Adding an item inside the layout form appends a target row into the **`products` table** immediately to sync configuration fields (`business_id`, `name`, `description`, `price`, `image_url`).
*   **Publish Validation Call:** Clicking `"Publish"` updates the baseline payload inside the **`profiles` table**:
```sql
    tagline: text
    bg_color_hex: text
    text_color_hex: text
    card_color_hex: text
    payment_terms_policy: text -- e.g., '50% advanced', 'COD'
    whatsapp_number: text
    is_approved: false -- Force resets or enforces unverified lock state
    ```
*   **WhatsApp Notification Trigger Event:** Simultaneously, a redirect dispatch hook fires a structured data summary to the **Platform Administrator's WhatsApp** with a webhook link parameter string embedded containing the target user row profile identifiers.
*   **Admin Approval Webhook Router:** Create an API route `src/app/api/admin/approve-store/route.ts` which takes the token, looks up the profile data via Supabase server-client instance, and mutates the status: `.update({ is_approved: true }).eq('id', profileId)`.
*   **Realtime Merchant Sync:** The merchant interface listens to database changes on the `profiles` table via Supabase Realtime Channels. When `is_approved` becomes `true`, the UI instantly switches to the **Success Landing Link Panel**.

---

## 📱 PHASE 5: Customer Storefront & Checkout Pipeline (`/[businessSlug]`)
*Focus: Dynamic multi-tenant product delivery view and instant multi-channel customer order distribution hook.*

### 🛠️ UI/UX Deliverables
- [ ] Create the public client storefront interface catch-all (`app/[businessSlug]/page.tsx`).
- [ ] Read customized saved theme parameters (`bg_color_hex`, `text_color_hex`, `card_color_hex`) to render the page UI.
- [ ] Add an implicit **"Add to Cart"** interactive operation state on the inventory item cards.
- [ ] Construct an operational client-side interactive overlay shopping drawer layout.
- [ ] Build a standard text-based checkout input capture sequence form (Name, Full Address, Contact Phone).
- [ ] Inject a static payment rule notice box inside the checkout panel displaying the merchant's chosen rules data.
- [ ] Build the terminal execution action CTA button labeled `"Place Order"`.

### 🗄️ Supabase Persistence Integration
*   **Data Resolution Lifecycle:** On initial page initialization, the server fetches row properties from `profiles` matching `.eq('business_slug', params.businessSlug)`. It then resolves child relational parameters by pulling all inventory elements from `products` where `business_id` matches the profile.
*   **Order Creation Resolution:** Clicking `"Place Order"` executes a multi-action trigger:
    1.  **Database Write:** Inserts a new order payload block inside the **`orders` table**:
```sql
        business_id: uuid
        customer_name: text
        customer_phone: text
        delivery_address: text
        total_amount: numeric
        status: 'pending' -- Defaults to pending sequence
        created_at: now() -- Attaches chronological timestamp metadata date
        ```
    2.  **WhatsApp deep-link orchestration:** Assembles the product items block, contact strings, and payment configuration state rules into a string template structure, triggering a deep-link window redirect directly to the merchant's target business phone number.