# Spoken welcome recordings

Each locale uses one Piper recording for its greeting and both choices. The current recordings end in `-named-menu.mp3` and use the same voice sources in the table below. There is no guided listening pause between the choices. Speech recognition starts when the recording ends, subject to browser permission. The earlier audio is retained for existing revision references.

| File | Voice source |
| --- | --- |
| `cs-natural.mp3` | Piper, [Kasandra medium (Czech, dataset by Ondřej Šimek, CC BY 4.0)](https://huggingface.co/rhasspy/piper-voices/blob/main/cs/cs_CZ/kasandra/medium/MODEL_CARD) |
| `sk-natural.mp3` | Piper, [Lili medium (Slovak)](https://huggingface.co/rhasspy/piper-voices/blob/main/sk/sk_SK/lili/medium/MODEL_CARD) |
| `en-natural.mp3` | Piper, [LJ Speech medium (English)](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD) |
| `hu-natural.mp3` | Piper, [Anna medium (Hungarian)](https://huggingface.co/rhasspy/piper-voices/blob/main/hu/hu_HU/anna/medium/MODEL_CARD) |

The four `*-article-end.mp3` recordings reuse the same Piper voices and attribution shown above. The published ending comes from `voice-dialogue.mjs`, which also provides the spoken fallback if media playback fails.

## CS

Vítejte v DIA Kompasu. Jsem váš hlasový průvodce. Hlasové příkazy zadávejte v pauzách mezi předčítáním. Začínáme s diabetem. Řekněte: Začínáme s diabetem. Témata. Řekněte: Témata.

## SK

Vitajte v DIA Kompase. Som váš hlasový sprievodca. Hlasové príkazy zadávajte v prestávkach medzi čítaním. Začíname s diabetom. Povedzte: Začíname s diabetom. Témy. Povedzte: Témy.

## EN

Welcome to DIA Kompas. I’m your voice guide. Say your voice commands during the pauses in the reading. Getting started with diabetes. Say: Getting started with diabetes. Topics. Say: Topics.

## HU

Üdvözlöm a DIA Kompasban! Én vagyok a hangos útmutatója. A hangparancsokat a felolvasás szüneteiben mondja ki. Első lépések a cukorbetegséggel. Mondja: Első lépések a cukorbetegséggel. Témák. Mondja: Témák.
