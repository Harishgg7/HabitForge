// Make recall cards on-device. Keep the source wording as the answer.
export function makeCards(notes: string) {
  const lines = notes.slice(0,12000).split(/\n+|(?<=[.!?।])\s+/u)
    .map(line=>line.replace(/^[#*\s-]+/,"").trim()).filter(Boolean);
  return [...new Set(lines)].flatMap(line=>{
    const pair = /^([^:：]{2,70})[:：]\s*(.{2,})$/u.exec(line);
    if (pair) return [{prompt:pair[1],answer:pair[2]}];
    const words = line.match(/[\p{L}\p{M}\p{N}]+/gu) || [];
    if (words.length<3) return [];
    const key = [...words].sort((a,b)=>b.length-a.length)[0];
    return [{prompt:line.replaceAll(key,"____"), answer:key}];
  }).slice(0,12);
}
