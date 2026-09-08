async function check() {
  const res = await fetch('https://logic-e-learning.vercel.app/student/game');
  const html = await res.text();
  const chunkRegex = /src="(\/_next\/static\/chunks\/[^"]+\.js)"/g;
  let match;
  const chunks = [];
  while ((match = chunkRegex.exec(html)) !== null) {
    chunks.push(match[1]);
  }
  console.log('Total chunks:', chunks.length);
  for (const chunk of chunks) {
    const js = await fetch('https://logic-e-learning.vercel.app' + chunk).then(r => r.text());
    if (js.includes('/student/dashboard')) {
      console.log('Found /student/dashboard in chunk:', chunk);
      // find index of /student/dashboard and print context
      let idx = 0;
      while ((idx = js.indexOf('/student/dashboard', idx)) !== -1) {
        const start = Math.max(0, idx - 100);
        const end = Math.min(js.length, idx + 100);
        console.log('CONTEXT:', js.substring(start, end));
        idx += 18;
      }
    }
  }
}
check();
