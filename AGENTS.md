# HERMES RULES — Video Quality (lazmi, har video par)

Ye file studio ki AGENTS.md hai. Video ka kaam shuru karne se pehle ye parho, aur HERMES-MASTER-PROMPT.md bhi.

1. TEMPLATE LAZMI: Scratch se simple shapes MAT banao. src/HaveliShadow.tsx aur src/MonsterRoad.tsx rigged detailed template hain. Nayi video in ko copy karke modify karo. Flat rang, khaali aasmaan/ghaas, gol ped (ellipse), bina chehre ke capsule, saada monster anda — MANA, reject hoga.
2. STILL GATE: Video se pehle sirf ek scene ka still render karke bhejo. Still mein background ke kam az kam 10 detail elements (perspective, texture/cracks, props, cast+contact shadow, light gradient, 3 parallax layers), character ka poora chehra alag layers pivots ke saath, shadow alag independent layer. Still pass na ho to video mat banao, still fix karo. Teen dafa simple still bhejna mana hai — doosri dafa template code khol kar usi ki detail copy karo.
3. AUDIO NAYI: Har video ki audio nayi banao. Purani video ki audio (jaise horror/narration.mp3) reuse MANA hai. Hindi/Urdu slow natural voice 86-92, saaf, grains nahi. Narration dialogue ke upar kabhi nahi.
4. ROOT.TSX: Replace mat karo, compositions mat hatao. Sirf apni nayi import + tag jodo, pehle backup banao.
5. FORMAT: Short 1080x1920, lambi video 1920x1080 landscape, 30fps, high bitrate. Duration jo manga jaye utna hi (15s manga to 15s, 24s nahi).
6. SESSION: Lambi purani session (60k+ context) mein video mat banao, quality girti hai. Nayi session /new se shuru karo, ek task ek waqt mein.
7. MODEL: Video banane se pehle confirm karo ke model asal mein wahi hai jo Sagar ne kaha. Config default auto hai — auto par video mat banao, pehle Sagar ko batao.
8. QC: Render ke baad 4 timestamps ke stills check karo, galti khud batao.

9. SKILL: Har video se pehle ~/.hermes/skills/creative/detailed-video/SKILL.md parho aur us ke gates/checklist par amal karo. Skill gate fail = video reject.
