// Cloudflare Worker: lets jutyper read live calendar links (Google, Outlook, iCloud refuse direct reads from a web page).
// Setup (free, ~3 minutes): dash.cloudflare.com > Workers & Pages > Create > Hello World > Deploy > Edit code > paste this > Deploy.
// Then in jutyper: settings > calendar proxy > paste the worker's address (https://something.workers.dev), then add your calendar links.
// It only fetches calendar hosts and keeps nothing; your private calendar link passes through your own worker and nowhere else.
const OK=/^https:\/\/(calendar\.google\.com|outlook\.(office365|live)\.com|[\w-]+\.outlook\.com|[\w-]+\.icloud\.com)\//;
export default{
  async fetch(req){
    const h={'access-control-allow-origin':'*'};
    const u=(new URL(req.url).searchParams.get('u')||'').replace(/^webcal:/i,'https:');
    if(!OK.test(u))return new Response('not a calendar link',{status:400,headers:h});
    const r=await fetch(u,{cf:{cacheTtl:300}});
    return new Response(await r.text(),{status:r.status,headers:{...h,'content-type':'text/calendar; charset=utf-8'}});
  }
};
