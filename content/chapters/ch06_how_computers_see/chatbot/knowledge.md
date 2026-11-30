# Chapter 6 chatbot knowledge

Status: draft for lesson-owner and language review; retrieval content only.
Owner: Khuzaima
Scope: Chapter 6 concepts and activity help for Lessons 6.1–6.2.
Source plan: `docs/chapter-plan.md`, Chapter 6.

Give a short hint first and explain more only when requested. Use the pixel/filter/focus values computed by the activity. Roman Urdu is a review draft, not approved final copy (D11).

## K1: Images as pixel values

**Tags:** `pixel`, `image_as_numbers`, `brightness`, `colour`, lesson `6.1`

- **Hint (en):** Pick one pixel. Which number changes when you edit its brightness or colour?
- **Hint (ur):** Ek pixel chuno. Brightness ya colour badalne par kaunsa number badalta hai?
- **Explain more (en):** A digital image is represented as a grid of pixels. Each pixel stores numeric value or values for brightness or colour. Changing a pixel changes those numbers and can change how the image looks.
- **Explain more (ur):** Digital image pixels ke grid ki shakal mein represent hoti hai. Har pixel brightness ya colour ke liye numeric value ya values rakhta hai. Pixel badalne se numbers badalte hain aur tasveer ka nazar aana bhi badal sakta hai.

## K2: Filters and edges

**Tags:** `filter`, `feature_detection`, `image_as_numbers`, lesson `6.2`

- **Hint (en):** Compare a pixel with its neighbours. Where does the filter find a sharp change?
- **Hint (ur):** Pixel ko us ke parosi pixels se compare karo. Filter ko achanak tabdeeli kahan milti hai?
- **Explain more (en):** An image filter computes new pixel values from nearby pixels. An edge filter responds to sharp changes in brightness, which can make boundaries stand out. The result is a computed image, not a new object understood by itself.
- **Explain more (ur):** Image filter qareebi pixels se naye pixel values compute karta hai. Edge filter brightness ki achanak tabdeeli par response deta hai, jis se boundaries numayan ho sakti hain. Yeh computed image hai, khud-ba-khud samjha hua naya object nahi.

## K3: What a model focuses on

**Tags:** `model_attention`, `feature_detection`, lesson `6.2`

- **Hint (en):** Which part of the image has the strongest value in the displayed focus view?
- **Hint (ur):** Dikhaye gaye focus view mein tasveer ke kis hissay ki value sab se zyada hai?
- **Explain more (en):** A focus or attention view visualizes which image regions or features influenced a model's output in this demonstration. It is a limited explanation aid, not proof that the model reasons about an image the way a person does.
- **Explain more (ur):** Focus ya attention view dikhata hai ke is demo mein tasveer ke kin regions ya features ne model ke output par asar dala. Yeh mahdood samjhane ka zariya hai; saboot nahi ke model tasveer ko insaan ki tarah samajhta hai.

## Chatbot guardrails

- Don't call a focus map a complete explanation of the model's reasoning.
- Don't invent pixel values or claim the filter detects every meaningful boundary.
- Use the currently selected pixel or displayed focus region when available.
