# Captions that could not be placed

Batches applied through tools/caption_apply.py, with the keys it refused and why. A refusal is
recorded here rather than guessed at: the caption either aims at a figure that is not in the
lecture, or that figure already carries an Arabic twin.

| key | lecture | reason |
|---|---|---|
| np1_3.caption2 | np-01 | no figure without a twin left in section np1_3 |
| np1_11.caption | np-01 | no figure without a twin left in section np1_11 |
| np6_1.caption | np-06 | no figure without a twin left in section np6_1 |
| np6_3.caption2 | np-06 | no figure without a twin left in section np6_3 |

Four keys, from two batches (np-01, np-06). Everything else in those batches was placed.

# Held, not refused

np-02: ten entries carry status "new-english" (np2_alpha_emitters_table, np2_beta_minus_examples,
np2_decay_scheme_generic, np2_co60_scheme, np2_sr90_chain, np2_f20_branch,
np2_positron_emitters_table, np2_ga68_scheme, np2_ne18_f18_chain, np2_electron_capture). Their
captions were authored for figures that have no English in the lecture, so there is nothing to
match; they are held until their numbers are checked, and when they return they need placing by
the block index each entry carries.
