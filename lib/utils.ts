export const readingMinutes=(body:string)=>Math.max(1,Math.ceil(body.split(/\s+/).length/200));
