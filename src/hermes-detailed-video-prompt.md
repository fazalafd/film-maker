# Hermes ko do: Detailed 2D Video Prompt (Haveli Shadow style)

## Pehle sach samjho
Prompt same hone se video same nahi banti. Glimmer ki video achhi is liye thi ke code mein har cheez haath se detail mein likhi thi: pillars, cracked deewar, darwaza, portrait, cobweb, floor reflection, character ke hisse alag layers, shadow alag layer. Hermes ne scratch se simple shapes bana diye: flat aasmaan, khaali ghaas, bina chehre ke capsule character. Masla tool ka nahi, code ki detail ka hai. Neeche wala prompt Hermes ko do, aur QC still pehle maango, video baad mein.

## Copy-paste prompt for Hermes
```
Tum Remotion mein detailed 2D animated video bana rahe ho. Ye rules har scene par lazmi hain, in ke baghair video reject hogi:

1. BACKGROUND DETAIL (sab se aham): Har scene ka background fully detailed hoga. Flat rang, khaali aasmaan, khaali ghaas, saada ghar MANA hai. Har background mein ye sab hoga: perspective (aage peeche ki gehrai), texture (deewar par cracks, lakdi ke danay, pathar ki satah), jagah ke props (darwaza studs/ring ke saath, khidki, portrait, lamp, furniture, ped pauday), cast aur contact shadows, roshni ka gradient, depth blur, aur 3 layers parallax (foreground, midground, background alag speed se hilte hain).
2. CHARACTER DETAIL: Character bina chehre ke capsule MANA hai. Chehra hoga: aankhein expressive, bhavein, naak, munh, baal/choti, kaan ke jhumke, kapdon ki silai aur dupatta/daaman flow. Har hissa alag layer hoga sahi pivot ke saath: sar, baazu kohni se, taangein ghutne se, choti, dupatta. Secondary motion lazmi: choti aur dupatta chalte hue hilte hain.
3. SHADOW: Character ki shadow alag independent layer hogi, deewar/zameen par bari aur saaf, roshni ki direction ke mutabiq. Contact shadow paon ke neeche hoga, character hawa mein nahi tairna chahiye.
4. LIGHTING: Warm practical light (laltain/lamp/suraj) vs dark palette, vignette, lantern glow flicker agar raat hai. Chehra saaf roshan, gaalon par kaale dhabbe nahi.
5. MOTION: Limited animation lekin readable: profile walk cycle, paon slide nahi hona chahiye, sar ghumana, haath uthana, easing aur holds. Ek scene mein ek wazeh action. Slow camera push-in ya pan.
6. AUDIO PEHLE: Dialogue/narration pehle likho, voice banao (Hindi/Urdu, slow natural speed 86-92, saaf awaaz, grains/noise nahi), exact seconds naapo, phir animation us timing par rakho. Narration dialogue ke upar kabhi nahi. Sound effects: qadam, darwaza, hawa, khamoshi sahi jagah.
7. FORMAT: Short vertical 1080x1920, lambi video (2-3 minute se zyada) landscape 1920x1080. 30fps, high bitrate, full resolution. Low-res draft ko final mat kaho.
8. QC LAZMI: Video render karne se pehle har scene ka ek still frame bhej kar dikhao. Still mein background detail, character chehra, shadow check hoga. Still pass ho to video render karo. Render ke baad 5 timestamps par stills check karo: haath, baal, paon slide, shadow direction, props gayab to nahi hue.
9. EK SCENE EK TWIST: Ek jagah, ek character focus, ek wazeh visual idea. Detail kinaron aur architecture mein rakho, beech mein saaf stage rakho jahan asal action/shadow dikhe.

Pehla kaam: sirf ek scene ka still banao in rules par, video mat banao. Still bhej kar ruko.
```

## Hermes phir bhi simple banaye to
- Us se kaho pehle se bana hua rigged code use kare (Cartoon2D/HaveliShadow jaisa), scratch se shapes na banaye. Rigged code hi quality hai, prompt nahi.
- Still QC par reject karo jab tak background mein kam az kam 8-10 detail elements na hon.
- Model kamzor ho to scene chhota rakho: 15-25 second, ek jagah, ek character.
