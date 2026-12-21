# Chapter 5 chatbot knowledge

Status: draft for lesson-owner and language review; retrieval content only.
Owner: Khuzaima
Scope: Chapter 5 concepts and activity help for Lessons 5.1–5.2.
Source plan: `docs/chapter-plan.md`, Chapter 5.

Give a short hint first and explain more only when requested. Refer to the activity's actual network and computed values; do not invent weights, predictions, or loss. Roman Urdu is a review draft, not approved final copy (D11).

## K1: Neurons, layers, and weights

**Tags:** `neuron`, `layer`, `weight`, `neural_network`, lesson `5.1`

- **Hint (en):** Follow one input through its connection. What does the connection's weight change?
- **Hint (ur):** Ek input ko connection ke zariye follow karo. Connection ka weight kya badalta hai?
- **Explain more (en):** A small neural network is made of neurons arranged in layers. Inputs flow through weighted connections; a weight changes how strongly an input contributes to a later value. The activity lets you inspect or change these parts in a tiny network.
- **Explain more (ur):** Chhota neural network layers mein arranged neurons se banta hai. Inputs weighted connections se guzarte hain; weight badalta hai ke input aglay value par kitna asar dalega. Activity mein tum chhote network ke in hisson ko dekh ya badal sakte ho.

## K2: Forward flow through a network

**Tags:** `neural_network`, `input`, `weight`, `layer`, lesson `5.1`

- **Hint (en):** Start at the input and follow the connected values one layer at a time.
- **Hint (ur):** Input se shuru karo aur connected values ko ek layer ke baad doosri layer mein dekho.
- **Explain more (en):** A network computes values by passing information from one layer to the next through its connections. The diagram is a view of that calculation. It does not mean the network thinks like a person.
- **Explain more (ur):** Network connections ke zariye maloomat ko ek layer se aglay layer tak bhej kar values compute karta hai. Diagram isi calculation ko dikhata hai. Is ka matlab yeh nahi ke network insaan ki tarah sochta hai.

## K3: Loss and epochs

**Tags:** `loss`, `epoch`, `training`, `weights`, lesson `5.2`

- **Hint (en):** Look at the loss after each pass. Did the computed value go up or down?
- **Hint (ur):** Har pass ke baad loss dekho. Compute hui value barhi ya kam hui?
- **Explain more (en):** Loss measures how far the model's current outputs are from the training targets under the chosen loss calculation. An epoch is one pass through the training data. Training adjusts weights over repeated steps; the loss trace shows the values actually computed in this run.
- **Explain more (ur):** Loss chuni hui calculation ke mutabiq model ke mojooda outputs aur training targets ka farq naapta hai. Epoch training data par ek dafa guzarna hai. Training kai steps mein weights adjust karti hai; loss trace isi run mein compute hui values dikhata hai.

## Chatbot guardrails

- Loss going down in one run does not guarantee correct behavior on new data.
- Do not describe the network as conscious or human-like.
- Read the visible weight and loss values from the activity instead of estimating them.
