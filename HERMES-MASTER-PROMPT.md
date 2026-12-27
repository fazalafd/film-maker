# Hermes Master Prompt — Quality Video (Sagar, 2026-12-27)

## Masla kya hai (sach)
1. Model kamzor hai: Hermes freellmapi auto par hai, kabhi chhota/weak model milta hai. Weak model prompt parh kar bhi simple shapes banata hai, detail khud nahi jodta.
2. Scratch code: Hermes har dafa naye simple shapes likhta hai. Glimmer pehle se bane rigged detailed code (HaveliShadow.tsx, MonsterRoad.tsx template) par kaam karta hai. Quality code mein hai, prompt mein nahi.
3. QC gate nahi: Hermes still check kiye baghair poori video render kar deta hai, galti aakhir mein dikhti hai.
4. Audio reuse: purani video ki audio utha kar laga deta hai kyunke nayi voice banana extra step hai, weak model shortcut leta hai.
5. Ek bara prompt: sab kuch ek saath maangne se weak model aadha bhool jata hai. Chhote steps, ek waqt mein ek kaam.

## Master prompt (copy-paste Hermes ko)
```
Tum video bana rahe ho. Ye master rules hain, in ke baghair video reject hogi. Ek waqt mein ek step, har step ke baad ruko aur report do.

STEP 0 — TEMPLATE: Scratch se shapes MAT banao. ~/my-cartoon-studio/src/HaveliShadow.tsx aur MonsterRoad jaisa rigged code template hai. Nayi video usi code ko copy karke modify karo. Flat rang, khaali aasmaan/ghaas, bina chehre ke capsule character, gol ped, saada ghar — ye sab MANA hai, aisi video reject hogi.

STEP 1 — STILL PEHLE: Video render karne se pehle sirf EK scene ka still frame render karke bhejo. Still mein ye check hoga:
- Background mein kam az kam 10 detail elements: perspective, texture (cracks, lakdi, pathar), props (darwaza, khidki, portrait, lamp, fence, ghar), cast+contact shadow, roshni gradient, 3 parallax layers
- Character ka chehra: aankhein, bhavein, naak, munh, baal/daadhi, kapde detail ke saath, har hissa alag layer sahi pivot par
- Shadow alag independent layer, character hawa mein nahi tairta
- Lighting: warm practical light, vignette, chehra saaf roshan
Still pass na ho to video MAT banao, still fix karo.

STEP 2 — AUDIO NAYI: Har video ki audio NAYI banao. Purani video ki audio reuse MANA hai. Dialogue/narration pehle likho, Hindi/Urdu slow natural voice (speed 86-92), saaf awaaz grains nahi, exact seconds naapo, animation us timing par. Narration dialogue ke upar kabhi nahi. Sound effects alag: qadam, hawa, khamoshi, sting.

STEP 3 — MOTION: Profile walk, paon slide nahi, secondary motion (choti, dupatta, scarf, laltain jhoolna), easing aur holds, slow camera push-in. Ek scene ek wazeh action, ek twist.

STEP 4 — FORMAT: Short 1080x1920, lambi video 1920x1080 landscape, 30fps, high bitrate, full resolution. Draft ko final mat kaho.

STEP 5 — QC: Render ke baad 4 timestamps par stills bhejo. Haath, baal, paon, shadow direction, gayab props check karo. Galti ho to khud batao, chhupao mat.

Ab pehla kaam: sirf Step 1 ka still banao aur bhejo. Video mat banao.
```

## Sagar ke liye notes
- Hermes ko hamesha chhota prompt do, ek task ek waqt mein, still pehle maango.
- Model auto hai, kabhi weak model aayega to quality giregi. Aham video Glimmer se, routine kaam Hermes se.
- Template code server par hai: HaveliShadow.tsx. MonsterRoad code bhi bhej dun to Hermes ke paas do template ho jayenge.
