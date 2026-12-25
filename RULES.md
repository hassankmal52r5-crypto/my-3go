# RULES.md - rules learned the hard way

Short, one rule per entry. Each one is here because breaking it cost a real build or a real hour.

## Lecture files that arrive inside a package are MERGED, never copied over

A lecture file in a delivered figure/content package replaces the file in the repo only after the
repo's own version is read and every local edit in it is carried across. The package's `sha256` is
**not** evidence that the repo copy is unmodified: the repo may have moved on after the package was
built, and the hash only proves the package is what the team sent.

What went wrong: the complete `ct-05.js` from a package was copied over the repo's file and it
silently removed the figure wiring that had been added locally (the `data-f` references and their
label layers). Every gate stayed green because the lecture still opened; the figures were simply
gone from it.

How to apply it:
1. Before writing any lecture file from a package, `diff` the repo version against the package
   version and list what the repo has that the package does not.
2. Write the package file, then re-apply every local edit the diff found, or merge the two.
3. Re-run `node tools/gate_keys.js` and the label measurement after the write; a lecture that lost
   its wiring passes every other gate.

## A number the gate cannot read is not a zero

A gate that reads a number out of text fails loudly and names the sheet and the field
(`could not READ the number, not a zero: ct6: no readable quiz line`). It never records 0 and
reports "below the floor", because "missing" and "unreadable" are different answers and the second
one looks like a content defect for as long as nobody checks the parser.

## Say how many files a scan looked at

A scan prints `0 of 79 lecture files scanned`, never a bare `0 suspects`: a zero that could mean
"nothing found" or "nothing opened" is not a result.

## Measure on the image, not on a render of it

A coordinate read from a 1600x1200 render is not a coordinate in the app. The card is ~300px wide on
a phone, the label layer shares the drawing's own frame, and a percentage that sits at 81.6% in the
render can be nowhere near the button on the device. Screenshot the real navigation and judge the
picture.

## Nothing ships without the doctor seeing it

No push, no release, no APK from a working session. The gates passing is the start of the
conversation, not permission.

## Packages that arrive but do not ship

- `_archive/np-labels-2026-12-24/` — 68 np label layers, final cut (sha256 `7c3ebba7…`), with
  `check_layer.py` and `gate_leader_path.py`. Waiting for its own install round. np figures run on
  `svgfig` today and carry no label layer, so nothing is broken while it waits.
- `_archive/ct05-felt-v2/` — ct-05 felt images v2 (sha256 `bf1c1891…`), ten figure cards, the four
  frames that ran past their viewBox regenerated. Not part of 1.8.4.

## A label layer's viewBox is the image's own pixel size

The overlay shares the drawing's frame. `viewBox="0 0 W H"` must equal the image's real width and
height, and the label coordinates are pixels in that frame. A viewBox with the same *ratio* but a
different size is fine (the browser scales both together); a viewBox with a different **ratio**
letterboxes the drawing inside the overlay and every label slides. Compare the ratio, not the size.

- `_archive/mri03-felt-v2/` — mri-03 felt images v2 (sha256 `74a3e16f…`, 9 files @2x, margins in pixels). Not part of 1.8.4.

## Open technical debt: inline colours on figure text

`.figcap` (tech-05 and others) and some `svg.lblov text` carry their colour as an inline style, so the
night theme can only win with `!important` (see `html[data-theme="night"] .figcap` in index.html).
That override is temporary: move the colour to one CSS variable per theme and delete the `!important`
rules. Until then, a later `!important` silently decides which colour wins, and nobody can read that
off the file.

## Every gate answers "can I see it?" before "is it clean?"

A gate that counts zero because it found nothing to look at is a false assurance, and it reads exactly
like a pass. The np layer package is the case that taught it: `figures.json` carried no leader points
at all - the builder dropped them - so any leader-path gate would have reported zero and passed. Once
the gate could see, 74 leaders showed up, 15 were wrong.

So each gate states what it inspected: how many files it read, how many figures it found, how many
elements it measured. `gate_glued` prints "0 of 79 lecture files scanned". `gate_contrast` prints the
count it measured. A gate that cannot find its inputs fails by name instead of printing zero.

- `_archive/batch2-felt-v2/` — tech-13 (3), mri-01 (2), tech-08 (2) felt cards (sha256 `5cb5cf01…`).

---

# RULES — felt figures (binding)

1. **خط الوصل بيتحسب من حبر الـPNG، مش من إحداثيات الـSVG.** الصورة المولّدة مش نسخة هندسية من
   المتجه — نصف قطر الحلقة في الصورة ≈٤٥ وحدة مقابل ٣٢ في الـSVG. أي نقطة ارتكاز بتتقرا من قناة الألفا.

2. **نسبة الطبقة = نسبة الصورة بالظبط.** `viewBox` الطبقة لازم يساوي إطار الـPNG ÷ ٢. لو مش متساوي، وقّف وبلّغ.

3. **الصور الحقيقية متلمستش.** الأشعة والفوتوغراف تفضل زي ما هي؛ المسمّيات بس هي اللي تترسم فوقها.

4. **`tools/verify_layer.py` بوابة، مش سكربت.** أي شكل بيتركّب لازم يعدّي: رأس كل خط وصل على حبر،
   صفر نص على نص، صفر نص على حبر، صفر مسمّى في منطقة الزوم (x>83% · y<16%)، صفر مسمّى بره الكارت.

5. **مفيش نشر من الإيجنت.** باتشات محلية، والـbuild lane هو اللي بيصوّر ويبني.

6. **كروت الصور الحقيقية المركّبة أصلًا** (`felt_mri2n_*`) لازم تتفرّق عن كروت الأشكال المتجهة عند العدّ
   والتركيب. عدّاد بيعدّ `.svgfig` بس (أو بيفوّت الكروت المركّبة) بيرفض يلاقي شغله هو نفسه.

7. **المحور في شكل مش بالضرورة في نفس ارتفاع محور الشكل اللي جنبه.** كل نقطة ارتكاز تتقاس من صورتها
   (قناة الألفا) مش من الشكل الشقيق ولا من إحداثيات المصدر.

8. **الاستثناء `table:true`** للجداول: بيلغي قاعدة خطوط الوصل بس. البوابة لسه تفحص: النص جوه حدود خانته،
   تباين 4.5:1، مقروء على ٣٢٠ (≥11px)، وصفر نص على نص. كل شكل بياخده لازم يتكتب باسمه وسببه في ملف الطبقة.
   لو النص على الصوف مش مقروء على ٣٢٠، الشكل يرجع متجه.

9. **التركيب بالترتيب ممنوع.** كل كارت بيتطابق بـ`viewBox` + رقم التكرار + المحاضرة. لو فيه أي شك،
   التركيب يتوقف — مش يختار أقرب احتمال. (اتنين كروت اتركّبوا في مكان غلط قبل ما القاعدة دي تتكتب.)

10. **ممنوع أي فيلت مسطح في التطبيق كله.** آخر سطر من الدكتور: «آخر سطر يطبق على التطبيق كله:
    أي حاجة فيلت لازم تكون 3D». القاعدة إلزامية على كل محاضرة وكل باتش جاي، مش على شكل واحد:
    - القطعة الصوف لازم تبان ليها **سُمك وظل وتدرّج** (مش لون مسطح ولا خط رفيع).
    - أي شكل مسطح أو شبه مسطح = **مرفوض** ويتعاد تحويله؛ ما ينفعش يتحط في باتش على إنه تمام.
    - الفحص: مراجعة بصرية إلزامية لكل كارت فيلت قبل أي باتش (لقطة من التطبيق، بالعين)، ومقياس مساعد
      على الـPNG: وجود ظل/تدرّج حقيقي حول حواف القطعة. القرار النهائي بصري، والمراجعة تتكتب باسم الشكل.

11. **البناء اللي `versionCode` ما اتحركش فيه ما بيوصلش للموبايل.** التطبيق بيقرر يعمل تحديث بمقارنة
    `versionCode` مش الستامب. بناء 2026-12-25T1935 اتدفع على main و release بستامب جديد و
    `versionCode 83` زي اللي قبله، فالتليفون اللي عليه 1.8.15 (vc83) شافه 83 وقال "مفيش تحديث":
    البايتات قعدت على release ومحدش وصله حاجة، ومفيش حاجة باينة إنها بايظة. من دلوقتي `set_build.js`
    بيرفض يختم لو `versionCode` في `build.json` زي آخر بناء منشور، بنفس طريقة رفضه للسكربت اللي
    اتغير و الـ`?v=` ما اتحركش. لو البوابة قالتلك "versionCode is still N" — حرّك الرقم في `build.json`
    (و `versionName` معاه) قبل ما تنشر، مش بعده.

12. **الـCDN بيتأخر دقيقة، والفرع مش بيتأخر.** `raw.githubusercontent.com` فضل يقدّم نسخة release
    القديمة (1935) دقيقة كاملة بعد ما main بقى بيقدّم الجديدة (1945). ده انتشار طبيعي مش دفع بايظ.
    قبل ما تقول "الدفع فشل": `git ls-remote origin refs/heads/main refs/heads/release` وشوف الـsha،
    و `git show refs/heads/release:build.json` — لو الاتنين صح، الفرع تمام و الـCDN هيلحقه.
