# Urdu voice replacement review

Owner requirement: male teacher, clear natural Urdu, smooth delivery, distinct
teacher/student/Robo identities. Roman Urdu captions remain the display script.

Rejected:
- Bundled MMS Urdu: owner found it halting/unnatural. Provisional playback only.
- Microsoft Asad and Salman review samples: owner rejected Urdu pronunciation.
  Full replacement was stopped without swapping any lesson files.

Sources checked:
- Google Chirp 3 HD: Urdu male voices, including Puck and Orus, with official
  catalog audio previews. No Google Cloud credentials are configured; owner has
  no Google Cloud or ElevenLabs access.
  https://docs.cloud.google.com/text-to-speech/docs/list-voices-and-types
- Indic-Speak: local model, Urdu speakers Saba and Zaid. Requires Hugging Face
  login/model access conditions; no login is configured. No new sample generated,
  no quality acceptance claimed. Do not bypass the gated model access.
  https://huggingface.co/bodhan-ai/indic-speak

Next: obtain model access through the owner's account, review one male Urdu
sample, then prepare role-specific full audio only after the voice is accepted.
Keep existing captions, source text, per-clip durations/hashes and pause/seek
behaviour. Do not substitute pitch-shifted voices for distinct identities.

Owner subsequently accepted Indic-Speak access and logged in locally. Auth check
verified model revision 76e0814f189321efe550011850cd288dae366aad. Model weight
size is 6,601,886,504 bytes. Automatic download was stopped at the owner request;
the owner is downloading manually. Do not restart it until instructed. No Zaid
sample or full replacement has been generated yet.
