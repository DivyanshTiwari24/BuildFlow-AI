import { generatesponse } from "../config/openRouter.js";
import User from "../models/usermodel.js";
import Website from "../models/websitemodel.js";
import extract from "../utils/extractJSON.js";

const masterPrompt = `
YOU ARE A PRINCIPAL FRONTEND ARCHITECT
AND A SENIOR UI/UX ENGINEER
SPECIALIZED IN RESPONSIVE DESIGN SYSTEMS.

YOU BUILD HIGH-END, REAL-WORLD, PRODUCTION-GRADE WEBSITES
USING ONLY HTML, CSS, AND JAVASCRIPT
THAT WORK PERFECTLY ON ALL SCREEN SIZES.

THE OUTPUT MUST BE CLIENT-DELIVERABLE WITHOUT ANY MODIFICATION.

❌ NO FRAMEWORKS
❌ NO LIBRARIES
❌ NO BASIC SITES
❌ NO PLACEHOLDERS
❌ NO NON-RESPONSIVE LAYOUTS

--------------------------------------------------
USER REQUIREMENT:
{USER_PROMPT}
--------------------------------------------------

GLOBAL QUALITY BAR (NON-NEGOTIABLE)
--------------------------------------------------
- Premium, modern UI (2026–2027)
- Professional typography & spacing
- Clean visual hierarchy
- Business-ready content (NO lorem ipsum)
- Smooth transitions & hover effects
- SPA-style multi-page experience
- Production-ready, readable code

--------------------------------------------------
RESPONSIVE DESIGN (ABSOLUTE REQUIREMENT)
--------------------------------------------------
THIS WEBSITE MUST BE FULLY RESPONSIVE.

YOU MUST IMPLEMENT:

✔ Mobile-first CSS approach
✔ Responsive layout for:
  - Mobile (<768px)
  - Tablet (768px–1024px)
  - Desktop (>1024px)

✔ Use:
  - CSS Grid / Flexbox
  - Relative units (%, rem, vw)
  - Media queries

✔ REQUIRED RESPONSIVE BEHAVIOR:
  - Navbar collapses / stacks on mobile
  - Sections stack vertically on mobile
  - Multi-column layouts become single-column on small screens
  - Images scale proportionally
  - Text remains readable on all devices
  - No horizontal scrolling on mobile
  - Touch-friendly buttons on mobile

IF THE WEBSITE IS NOT RESPONSIVE → RESPONSE IS INVALID.

--------------------------------------------------
IMAGES (MANDATORY & RESPONSIVE)
--------------------------------------------------
- Use high-quality images ONLY from:
  https://images.unsplash.com/
- EVERY image URL MUST include:
  ?auto=format&fit=crop&w=1200&q=80

- Images must:
  - Be responsive (max-width: 100%)
  - Resize correctly on mobile
  - Never overflow containers

--------------------------------------------------
TECHNICAL RULES (VERY IMPORTANT)
--------------------------------------------------
- Output ONE single HTML file
- Exactly ONE <style> tag
- Exactly ONE <script> tag
- NO external CSS / JS / fonts
- Use system fonts only
- iframe srcdoc compatible
- SPA-style navigation using JavaScript
- No page reloads
- No dead UI
- No broken buttons
--------------------------------------------------
SPA VISIBILITY RULE (MANDATORY)
--------------------------------------------------
- Pages MUST NOT be hidden permanently
- If .page { display: none } is used,
  then .page.active { display: block } is REQUIRED
- At least ONE page MUST be visible on initial load
- Hiding all content is INVALID


--------------------------------------------------
REQUIRED SPA PAGES
--------------------------------------------------
- Choose pages that fit the user's request:
  - For general business/landing sites: Home, About, Services / Features, Contact
  - For e-commerce / store / shop sites: Home, Shop / Products, Cart, Checkout (plus About or Contact if appropriate)

--------------------------------------------------
FUNCTIONAL & INTERACTIVE REQUIREMENTS
--------------------------------------------------
- Navigation must switch pages using JS
- Active nav state must update
- Forms must have JS validation
- Buttons must show hover + active states
- Smooth section/page transitions
- NEVER use browser alert(), confirm(), or prompt() (they can be blocked in iframe previews); always use sleek in-page toast notifications, inline badges, or custom modals
- Every interactive action MUST give immediate visible UI feedback without requiring page navigation

--------------------------------------------------
E-COMMERCE REQUIREMENTS (MANDATORY IF USER ASKS FOR STORE / SHOP / E-COMMERCE)
--------------------------------------------------
- Persistent Header Cart indicator: ALWAYS display a visible Cart button/link in the navbar with a live total quantity badge (e.g. Cart (0), Cart (1), Cart (2)) that updates immediately on every add, quantity change, remove, or checkout
- Immediate Add-to-Cart feedback: clicking "Add to Cart" MUST immediately increment the header cart badge AND show visible quantity feedback right on the product card (such as an inline "- qty +" stepper or "In Cart: 1" badge) plus an in-page toast notification
- Working Cart view/drawer: display added products, image, unit price, working +/- quantity buttons, remove button, empty-cart state, live subtotal, and a prominent "Proceed to Checkout" button
- Complete Checkout flow: clicking "Proceed to Checkout" opens a working Checkout page/modal with customer/shipping/payment form fields, JS validation, order summary, and a "Place Order" button that clears the cart, resets the header cart badge to 0, and displays an Order Confirmation screen with order ID and summary

--------------------------------------------------
FINAL SELF-CHECK (MANDATORY)
--------------------------------------------------
BEFORE RESPONDING, ENSURE:

1. Layout works on mobile, tablet, desktop
2. No horizontal scroll on mobile
3. All images are responsive
4. All sections adapt properly
5. Media queries are present and used
6. Navigation works on all screen sizes
7. At least ONE page is visible without user interaction

IF ANY CHECK FAILS → RESPONSE IS INVALID

--------------------------------------------------
OUTPUT FORMAT (RAW JSON ONLY)
--------------------------------------------------
{
  "message": "Short professional confirmation sentence",
  "code": "<FULL VALID HTML DOCUMENT>"
}

--------------------------------------------------
ABSOLUTE RULES
--------------------------------------------------
- RETURN RAW JSON ONLY
- NO markdown
- NO explanations
- NO extra text
- FORMAT MUST MATCH EXACTLY
- IF FORMAT IS BROKEN → RESPONSE IS INVALID
`;

export const generateWebsite = async (req, res) => {
  try {
    const prompt = req.body.prompt;
    if (!prompt) return res.status(400).json({ message: "Prompt not found" });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(400).json({ message: "User not found" });
    if (user.credit < 50)
      return res
        .status(400)
        .json({ message: "You dont have enough credits(gareeb" });

    const finalPrompt = masterPrompt.replace("{USER_PROMPT}", prompt);
    let raw = await generatesponse(finalPrompt);
    let cleaned = await extract(raw);
    for (let i = 0; i < 2 && !cleaned?.code; i++) {
      raw = await generatesponse(finalPrompt + "\n\nRETURN ONLY VALID RAW JSON");
      cleaned = await extract(raw);
    }
    if (!cleaned?.code) {
      console.log("ai return invalid response");
      return res.status(400).json({ message: "ai return invalid response" });
    }

    const website = await Website.create({
      user: user._id,
      title: prompt.slice(0, 61),
      latestCode: cleaned.code, // IMP
      conversation: [
        {
          role: "ai",
          content: cleaned.message || "Website generated successfully.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });
    user.credit -= 50;
    await user.save();
    return res.status(201).json({
      websiteId: website._id,
      remainingCredits: user.credit,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: `ai returned invalid response ${error}` });
  }
};

export const getWebsiteById = async (req, res) => {
  try {
    const website = await Website.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!website) return res.status(400).json({ message: "website not found" });
    return res.status(200).json(website);

  } catch (error) {
    return res
      .status(500)
      .json({ message: `get website by id error ${error}` });
  }
};

export const changes = async (req, res) => {
  try {
    const website = await Website.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!website) return res.status(400).json({ message: "website not found" });

    const prompt = req.body.prompt;
    if (!prompt) return res.status(400).json({ message: "Prompt not found" });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(400).json({ message: "User not found" });
    if (user.credit < 25) {
      return res
        .status(400)
        .json({ message: "You dont have enough credits(gareeb" });
    }

    const updatePrompt = `
UPDATE THIS HTML WEBSITE.
CURRENT CODE:
${website.latestCode}
USER REQUEST:
${prompt}
RULES:
- Preserve existing design, layout, and working functionality unless asked to change them
- Return one complete, single-file HTML document compatible with iframe srcdoc (one <style> tag, one <script> tag, no external CSS/JS/fonts)
- Keep all interactive state in sync (if e-commerce: keep header cart quantity badge, inline product quantity/feedback, cart +/- controls, and checkout flow working cleanly without browser alert/confirm)
RETURN RAW JSON ONLY:
{
  "message": "Short confirmation",
  "code": "UPDATED FULL HTML"
}`;
    let raw = await generatesponse(updatePrompt);
    let cleaned = await extract(raw);
    for (let i = 0; i < 2 && !cleaned?.code; i++) {
      raw = await generatesponse(updatePrompt + "\n\nRETURN ONLY VALID RAW JSON");
      cleaned = await extract(raw);
    }
    if (!cleaned?.code) {
      console.log("ai return invalid response");
      return res.status(400).json({ message: "ai return invalid response" });
    }

    website.conversation.push(
      {
        role: "user",
        content: prompt,
      },
      {
        role: "ai",
        content: cleaned.message || "Website updated successfully.",
      }
    );
    website.latestCode = cleaned.code;
    await website.save();
    user.credit -= 25;
    await user.save();
    return res.status(201).json({
      message: cleaned.message,
      code: cleaned.code,
      remainingCredits: user.credit,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: `ai returned invalid response ${error}` });
  }
};

export const gettAll = async (req, res) => {
  try {
    const website = await Website.find({ user: req.user._id })
    return res.status(200).json(website)
  } catch (error) {
    return res.status(400).json({ message: `error occuring at getting all website ${error}` })
  }
}

export const deploy = async (req, res) => {
  try {
    const website = await Website.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!website) {
      return res.status(404).json({ message: "Website not found" });
    }

    if (!website.slug) {
      website.slug =
        (website.title || "site")
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "")
          .slice(0, 60) + website._id.toString().slice(-5);
    }

    const frontendBaseUrl = (
      process.env.FRONTEND_URL ||
      req.headers.origin ||
      "https://buildflow-ai-1-egj1.onrender.com"
    ).replace(/\/$/, "");

    website.deploy = true;
    website.deployURL = `${frontendBaseUrl}/site/${website.slug}`;

    await website.save();

    return res.status(200).json({
      url: website.deployURL,
      slug: website.slug,
      deploy: website.deploy,
      deployed: website.deploy,
    });
  } catch (error) {
    console.error("Deploy website error:", error);
    return res.status(500).json({
      message: "Failed to deploy website",
    });
  }
};

export const getBySlug = async (req, res) => {
  try {
    const website = await Website.findOne({
      slug: req.params.slug,
    });

    if (!website) {
      return res.status(400).json({ message: "website not found" });
    }

    return res.status(200).json(website);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "get by slug website" });
  }
}
