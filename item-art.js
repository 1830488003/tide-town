// Original, small vector illustrations. No remote assets or WebGL contexts.
const drawings={
 rice:'<path fill="#dbc288" d="M18 6L44 5 39 19Q67 52 43 57H19Q-3 50 24 19Z"/><path fill="#ffe5aa" d="M26 20Q10 53 29 56H39Q49 55 40 31L36 20Z"/><path stroke="#98392e" stroke-width="5" d="M19 18H44"/><circle fill="#a84328" cx="32" cy="39" r="12"/><path stroke="#fff3cd" stroke-width="2.4" d="M32 30V48M23 38H41M26 32L38 45M38 32L26 45"/>',
 fish:'<path fill="#f1b861" d="M20 34 4 20l3 13-3 13 16-7zm6-12 4-10 14 9-4 8z"/><path fill="#7acadc" d="M11 33Q29 4 60 30 44 59 11 33Z"/><path fill="#e4f5f0" d="M13 34q17 3 46-4-16 28-46 4Z"/><path fill="#378da9" d="M36 31 24 30l6 8Z"/><circle cx="48" cy="28" r="4" fill="#12353b"/>',
 journal:'<path fill="#9a553c" d="M12 8h36v48H12Q6 56 6 50V14Q6 8 12 8Z"/><path fill="#fff0c0" d="M12 48h35v7H12Q6 51 12 48Z"/><path fill="#26a69b" d="M14 8h36v40H14z"/><path fill="#ffe2a0" d="M32 14l4 10 9 4-9 4-4 10-4-10-9-4 9-4Z"/><path fill="#fa8962" d="M36 47h7v12l-4-3-3 3Z"/>',
 gem:'<path fill="#e0a24a" d="M32 5 57 28 32 59 7 28Z"/><path fill="#96f4ec" d="M32 11 50 28 32 51 14 28Z"/><path fill="#16857c" d="M14 28h36L32 51Z"/><path fill="#46c8c8" d="M32 11 40 28 32 51 24 28Z"/><path stroke="white" d="M20 24l9-8"/>',
 flower:'<path stroke="#49865b" stroke-width="5" d="M15 57l23-33"/><path fill="#86bb78" d="M22 47Q4 45 8 27Q23 32 22 47Q38 34 47 44Q35 56 22 47"/><path fill="#ed7974" d="M27 30Q10 16 30 14Q37-4 45 12Q62 9 53 25Q60 43 42 35Q28 48 27 30Z"/><circle cx="38" cy="23" r="8" fill="#ffd879"/>',
 bread:'<path fill="#c57230" d="M7 49Q-1 21 25 14L42 15Q62 24 56 51Q48 53 40 39Q31 44 23 39Q15 54 7 49Z"/><path fill="#f5b64d" d="M15 19Q20 12 30 12L27 39 19 43ZM36 13Q47 10 51 21L44 42 36 38Z"/><path fill="#ffdd82" d="M23 13Q32 6 43 14L36 40H27Z"/>',
 radio:'<path stroke="#bdc6c9" stroke-width="4" d="M17 23 45 4"/><rect x="6" y="18" width="52" height="37" rx="6" fill="#df8650"/><circle cx="24" cy="37" r="13" fill="#284453"/><circle cx="24" cy="37" r="7" fill="#749498"/><path stroke="#fff1bd" stroke-width="4" d="M42 28h10m-10 6h10"/><circle cx="47" cy="45" r="4" fill="#f8df91"/>',
 fruit:'<path fill="#73a758" d="M31 21Q30 5 49 7Q47 21 31 21Z"/><path fill="#fa7361" d="M31 22Q6 9 8 34Q13 61 31 54Q51 61 56 33Q54 11 31 22Z"/><path stroke="#ffdfae" stroke-width="5" d="M16 34q0-6 6-8"/>',
 drink:'<path fill="#f6edd7" d="M43 24q26-3 9 16l-12 2Z"/><path fill="#8fdfd2" d="M8 21h39Q46 53 30 53H23Q8 49 8 21Z"/><ellipse fill="#974d32" cx="27" cy="21" rx="20" ry="6"/><path stroke="#fff2ca" stroke-width="3" d="M21 4q-6 4 0 9M33 5q-6 5 0 8M15 32q1 11 7 13"/>',
 key:'<path fill="#f2c267" fill-rule="evenodd" d="M32 32 13 53l-7-7 21-20A16 16 0 1 1 32 32ZM39 14a7 7 0 1 0 10 10A7 7 0 1 0 39 14Z"/><path stroke="#ffdc85" stroke-width="6" d="M15 47l6 6m1-13 5 5"/>',
 sword:'<path fill="#dceff3" d="M17 37 46 8 57 6 55 17 26 46Z"/><path fill="#6fa7b7" d="M22 42 55 10 55 17 26 46Z"/><path stroke="#ab7648" stroke-width="7" d="M22 42 10 54"/><path stroke="#ffca66" stroke-width="6" d="M10 31 33 54"/>',
 coat:'<path fill="#7197db" d="M22 8h20l17 12-9 14-7-5 3 26H18l3-26-7 5-9-14Z"/><path fill="#fff7dd" d="M22 8h20L32 23Z"/><path stroke="#ffce75" d="M32 23v32M19 48h26"/>',
 parcel:'<path fill="#ffbb61" d="M7 19 32 6 57 19 32 32Z"/><path fill="#d68248" d="M7 19 32 32v26L7 45Z"/><path fill="#b55d3b" d="M32 32 57 19v26L32 58Z"/><path stroke="#fff0b6" stroke-width="5" d="M20 13 44 26v23M43 13 20 26v23"/>'
};
export function artwork(name,type){
 const key=[[/^驿仓米包$/,'rice'],[/^芦湾银鱼$/,'fish'],[/钥匙|钥|key/i,'key'],[/剑|刀|枪|矛|弓/,'sword'],[/手记|本子|笔记|信|纸|书|卷|函|图纸|日记/,'journal'],[/面包|饼|干粮/,'bread'],[/茶|咖啡|拿铁|美式|水|酒/,'drink'],[/收音机|电台/,'radio'],[/花|玫瑰/,'flower'],[/果|桃|梨/,'fruit'],[/玉|石|链|坠|环|珠|戒|冠|星芒|金叶|流苏/,'gem']].find(([r])=>r.test(name))?.[1]||(type==='穿戴'?'coat':'parcel');
 return '<svg viewBox="0 0 64 64" aria-hidden="true">'+drawings[key]+'</svg>';
}
