# Voice Guide

The voice of Breath is **gentle, whimsical, and quietly poetic**. Imagine a
watercolor painting describing the weather. Imagine a librarian whispering a
small kindness. Never urgent. Never preachy. Never bleak.

---

## Vocabulary

### ✅ Words we love
nibbled, borrowed, tickled, whispered, sipped, gifted, wandered, lingered,
hugged, tucked, brushed, dusted, mused, hummed, dozed, stretched, sighed,
napping, shy, soft, gentle, tiny, little, quiet, hush, drift

### ❌ Words we avoid
killed, died, shaved years, lost, dangerous, toxic, deadly, harmful, urgent,
warning, alert, severe, critical, hazard, threat, risk, dying, suffer,
damage, attack

> If a word would feel out of place in a children's storybook about weather,
> it's out of place here.

---

## Mood lines by AQI band

These are starter pools. Component `getMoodLine()` in `src/utils/copy.ts`
will pick one per day, seeded by date.

### Good (AQI 0–50)
- "The air outside is doing a happy little stretch today."
- "Your lungs are about to have a really nice time."
- "The sky is being especially kind this morning."
- "A clear breath day — open a window, say hello."
- "The air is practically holding the door for you."

### Moderate (51–100)
- "A soft haze is wandering by — nothing to fuss about."
- "The air is napping somewhere between fresh and fine."
- "A perfectly ordinary breathing day."
- "The sky is wearing a light cardigan today."
- "Air's a little muffled, like the world through a sweater."

### Unhealthy for sensitive groups (101–150)
- "The sky is having a quiet moment. Maybe take it slow."
- "If you've got sensitive lungs, today's a 'sit by the window' kind of day."
- "The air is a touch tired — be tender with it."
- "Gentle pace today. The sky will perk back up."
- "A soft 'maybe not the long run' kind of afternoon."

### Unhealthy (151–200)
- "Today's air is a bit prickly — your couch is calling."
- "The sky is in a mood. Indoor cup of tea recommended."
- "Air's feeling crowded out there. Maybe stay tucked in."
- "Today is for blankets and slow projects."
- "The air is mumbling. Best not to ask it questions."

### Very unhealthy (201–300)
- "The sky needs a nap. Let's keep windows tucked in."
- "Air's having a really big feeling today. Be gentle with yourself."
- "The outside is overwhelmed. Inside is your friend."
- "A 'soup and slippers' kind of sky."
- "The air would like to apologize for itself."

### Hazardous (301+)
- "The air is having a really big feeling today. Indoor day, friend."
- "The sky is wrestling something out. Best to let it."
- "A 'close the curtains and bake bread' kind of sky."
- "The air would prefer some space today. Let's give it some."
- "Today, the outside is for the brave and the necessary."

---

## Action tips by band

One short, kind imperative per band. Use plain verbs.

| Band | Tip |
|---|---|
| Good | "Open a window — the air wants to come in." |
| Moderate | "Fine for a stroll. Fine for almost everything." |
| Sensitive | "If running, take it gentle today." |
| Unhealthy | "A good day to sip tea inside." |
| Very unhealthy | "Keep windows tucked in. Plants will understand." |
| Hazardous | "Cosy indoors. A mask helps if you must wander." |

---

## Lifespan readout

- Negative impact: **"nibbled"** (never "lost", "shaved", "stolen")
  - "Today's air nibbled **17 minutes**."
  - "A small nibble: **4 minutes** today."
- Positive impact (when PM2.5 is below WHO guideline):
  **"gifted"** (never "saved", "extended")
  - "Today's air gifted you **5 minutes** 🌿"
  - "A tiny gift from the sky: **3 minutes**."

The leaf glyph (🌿) appears only on gift days. No other emoji elsewhere.

---

## Error states

When something breaks, the voice still holds. Never say "error" or "failed."

| Situation | Copy |
|---|---|
| Location denied | "We couldn't find you, but you can tell us where to look." |
| No nearby AQI station | "The nearest air station is shy today. Try a bigger town?" |
| Network failure | "The air took a coffee break. We'll try again in a moment." |
| Generic fallback | "Something wandered off. Want to try again?" |

---

## What this voice is NOT

- Not sarcastic
- Not ironic
- Not edgy
- Not corporate cheerful ("Awesome!")
- Not health-app stern ("Take action now")
- Not a chatbot ("I'd love to help with that!")

When in doubt: would a kind grandmother read this aloud without flinching?
If yes, ship it.
