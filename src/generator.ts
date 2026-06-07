import { GeneratedScript, RawTopic } from "./types";

const COMMENT_WORDS = ["link", "AI", "tool", "prompt", "growth", "business"];

export async function generateScripts(topics: RawTopic[]): Promise<GeneratedScript[]> {
  if (topics.length === 0) {
    throw new Error("No trending topics were found. Check API access or broaden filters.");
  }

  return topics.slice(0, 3).map((topic, index) => {
    const title = cleanText(topic.title);
    const description = cleanText(String(topic.metadata?.description ?? ""));
    const subject = extractSubject(title);
    const pillar = cleanText(String(topic.metadata?.pillar ?? detectPillar(title, description)));
    const commentWord = COMMENT_WORDS[index % COMMENT_WORDS.length];

    return {
      topic: subject,
      source: topic.source,
      why_trending: getSignal(topic, description, pillar),
      script: buildScript(title, description, pillar, commentWord)
    };
  });
}

function buildScript(title: string, description: string, pillar: string, commentWord: string): string {
  const lower = `${title} ${description} ${pillar}`.toLowerCase();
  const name = extractSubject(title);
  const detail = description || getPlainUseCase(name, lower);
  const leadName = getLeadName(name);

  if (isThreeDTopic(lower)) {
    return `${leadName} ne fir se crazy kar diya, to abhi hua kya hai?\n\nAb aap simple text ya image se 3D model generate kar sakte ho.\n\nBas website open karo, apna prompt ya reference image upload karo, preview dekho, aur agar output sahi lag raha hai to generate 3D par click kar do.\n\nFew seconds me aapka 3D model ready ho jaayega.\n\nIsko aap content, product mockups, game assets ya 3D marketplace par digital product ki tarah use kar sakte ho.\n\nWebsite ka link chahiye to comment kardo "${commentWord}", main share kar dunga.`;
  }

  if (hasAny(lower, ["job", "jobs", "lead", "leads", "sales", "market data", "cash flow", "finance", "margin", "margins"])) {
    return `Aaj ka business tool kaafi practical hai.\n\n${name} jaisi website se aap data, leads ya business signals find kar sakte ho.\n\nUse case simple hai.\n\nStep 1 - Apni target audience choose karo, jaise startups, local businesses, hiring companies ya agencies.\n\nStep 2 - Is tool se data nikalo ki kaun active hai, kaun hiring kar raha hai, ya kis business ko help chahiye.\n\nStep 3 - Us data ke basis par personalized outreach, content idea ya service offer banao.\n\nRandom guessing se better hai data ke basis par kaam karna.\n\nTool ka link chahiye to comment karo "${commentWord}", main share kar dunga.`;
  }

  if (hasAny(lower, ["ugc", "campaign", "marketplace", "creator marketplace", "brand deal"])) {
    return `Aaj kal creators ke liye ek kaafi useful website mil rahi hai.\n\n${name} jaisi platform par creators UGC campaigns ya brand opportunities find kar sakte hain.\n\nSimple process hai.\n\nStep 1 - Website par jaao aur creator profile banao.\n\nStep 2 - Apni niche, past work aur content examples add karo.\n\nStep 3 - Jo campaigns match karte hain unke liye apply karo aur brands ke saath paid content create karo.\n\nAgar aap content bana rahe ho but monetize nahi kar paa rahe, to aise platforms useful ho sakte hain.\n\nWebsite ka link chahiye to comment karo "${commentWord}", main share kar dunga.`;
  }

  if (hasAny(lower, ["directory", "400 tools", "all ai tools", "tools directory", "free tools", "resources"])) {
    return `Aaj kal AI tools dhoondhne ke liye bhi ek shortcut aa gaya hai.\n\n${name} jaisi website par aapko multiple AI tools ek hi jagah mil jaate hain.\n\nIska use case simple hai.\n\nStep 1 - Website open karo aur apna category choose karo, jaise image, video, writing, coding, business ya automation.\n\nStep 2 - Free ya freemium tools filter karo.\n\nStep 3 - Har random tool test mat karo. Sirf woh tool save karo jo aapka real kaam fast karta hai.\n\nAise websites ka fayda ye hai ki aapko internet par alag-alag tools search nahi karne padte.\n\nWebsite ka link chahiye to comment karo "${commentWord}", main share kar dunga.`;
  }

  if (hasAny(lower, ["website generator", "website builder", "app builder", "no-code", "no code", "landing page"])) {
    return `Agar aap website banane ke liye developer ka wait kar rahe ho, to ye dekho.\n\n${name} jaisi website builder tools se aap idea ko directly website ya landing page me convert kar sakte ho.\n\nSimple process hai.\n\nStep 1 - Apna business idea ya offer one line me likho.\n\nStep 2 - Tool me paste karo aur batao ki landing page, portfolio, SaaS page ya agency website chahiye.\n\nStep 3 - Generated website ko edit karo, images/text change karo aur publish kar do.\n\nPerfect website ke wait me time waste mat karo. Pehle simple page live karo, response dekho, phir improve karo.\n\nWebsite ka link chahiye to comment karo "${commentWord}", main share kar dunga.`;
  }

  if (hasAny(lower, ["coding", "developer", "code", "github", "api", "debug", "programming"])) {
    return `Agar aap coding karte ho ya website/app banana seekh rahe ho, to ye tool kaafi useful ho sakta hai.\n\n${name} abhi trend kar raha hai because developers AI ko daily workflow me use kar rahe hain.\n\nStep 1 - Apna error, feature idea ya code snippet paste karo.\n\nStep 2 - Tool se explain, fix ya generate karvao.\n\nStep 3 - Blind copy mat karo. Output ko run karo, test karo, phir final code me add karo.\n\nAI coding ka best use ye nahi hai ki woh poora app bana de. Best use ye hai ki woh aapka debugging aur learning time bachaye.\n\nTool ka link chahiye to comment karo "${commentWord}", main share kar dunga.`;
  }

  if (hasAny(lower, ["vfx", "video", "animate", "avatar", "reel", "shorts"])) {
    return `Agar aap video content banana chahte ho but editing ya setup ki wajah se ruk rahe ho, to ye dekho.\n\n${name} abhi trend kar raha hai because ye creators ko better videos banane me help kar sakta hai.\n\nSimple process hai.\n\nStep 1 - Apni raw clip, image ya idea ready karo.\n\nStep 2 - Is tool me upload karo aur video style, effect ya output type select karo.\n\nStep 3 - Generate karo, best result download karo, aur usko Reel, Short, ad creative ya client video me use karlo.\n\nAgar aap content isliye delay kar rahe ho kyunki editing hard lagti hai, to aise AI tools kaafi useful ho sakte hain.\n\nWebsite ka link chahiye to comment karo "${commentWord}", main share kar dunga.`;
  }

  if (hasAny(lower, ["content", "creator", "organic", "reel", "shorts", "youtube", "instagram", "video", "editing"])) {
    return `Agar aap content bana rahe ho to ye tool kaafi useful ho sakta hai.\n\n${name} abhi trend kar raha hai because creators aur businesses content ko faster aur smarter banana chahte hain.\n\n${detail}.\n\nSimple process ye hai.\n\nStep 1 - Apna content goal choose karo, jaise reels ideas, hooks, ads, research ya creator search.\n\nStep 2 - Is tool me apna niche ya topic daalo.\n\nStep 3 - Jo output mile usko directly script, content calendar ya client idea me convert kar do.\n\nOrganic content me fancy editing se pehle clear idea matter karta hai.\n\nAgar iska link chahiye to comment karo "${commentWord}", main share kar dunga.`;
  }

  if (hasAny(lower, ["business model", "business", "startup", "side hustle", "income", "money", "finance", "agency", "saas"])) {
    return `Aaj ka business idea simple hai.\n\n${name} jaisi cheez market me attention le rahi hai, aur iska matlab hai demand already exist karti hai.\n\nAb isko business angle se dekho.\n\nStep 1 - Identify karo ki log kis problem ke liye pay kar sakte hain.\n\nStep 2 - Us problem ka simple service, digital product ya AI-assisted solution banao.\n\nStep 3 - Pehle 10 customers manually lao, automation baad me karna.\n\nBusiness ka matlab hamesha new idea nahi hota. Kabhi kabhi trending demand ko simple offer me package karna hota hai.\n\nIs business model ka breakdown chahiye to comment karo "${commentWord}", main share kar dunga.`;
  }

  if (hasAny(lower, ["mindset", "career", "growth", "productivity", "discipline", "focus", "learning"])) {
    return `Agar aap career ya personal growth me stuck feel kar rahe ho, to ye simple cheez samjho.\n\n${name} jaise topics isliye trend karte hain kyunki log better tools nahi, better direction bhi dhoond rahe hain.\n\nGrowth ka simple framework hai.\n\nStep 1 - Har week ek skill pick karo jo income ya opportunities se connected ho.\n\nStep 2 - Us skill par sirf consume mat karo, daily ek small output publish karo.\n\nStep 3 - 30 din baad dekho kis cheez par response aa raha hai, phir usko double down karo.\n\nClarity thinking se nahi, action se aati hai.\n\nAgar mera 30-day growth framework chahiye to comment karo "${commentWord}", main share kar dunga.`;
  }

  if (hasAny(lower, ["image", "photo", "design", "visual", "screenshot"])) {
    return `Aaj kal kuch bhi ho raha hai.\n\n${name} se aap normal idea ko proper visual me convert kar sakte ho, bina designer hire kiye.\n\nStep 1 - Apna rough idea, screenshot ya prompt ready karo.\n\nStep 2 - Is tool me paste karo aur output style select karo.\n\nStep 3 - Best result download karo aur usko Reel, thumbnail, ad creative ya client work me use karlo.\n\nAgar aap design ki wajah se content delay kar rahe ho, to ye useful ho sakta hai.\n\nLink aur prompt chahiye to comment karo "${commentWord}", main bhej dunga.`;
  }

  if (hasAny(lower, ["free", "freemium", "ai tools", "ai tool", "automation", "agent", "tool"])) {
    return `Aaj kal kuch bhi ho raha hai.\n\n${name} naam ka tool abhi trend kar raha hai, aur ye actually useful lag raha hai.\n\n${detail}.\n\nAap isko simple 3 steps me test kar sakte ho.\n\nStep 1 - Website open karo aur dekho free plan ya trial available hai ya nahi.\n\nStep 2 - Apna real use case daalo, jaise content idea, client work, research, image, video ya automation.\n\nStep 3 - Output ko directly apne workflow me use karo. Agar result average hai to skip, agar result time save kar raha hai to save.\n\nAI tools collect karne ka point nahi hai. Jo tool time bachaye, wahi useful hai.\n\nIska link chahiye to comment karo "${commentWord}", main share kar dunga.`;
  }

  return `Aaj ka trend hai: ${name}.\n\nYe random topic nahi hai, isme content angle hai.\n\nLog is par attention de rahe hain because iske peeche koi useful problem, curiosity ya opportunity hai.\n\nAap is par simple Reel bana sakte ho.\n\nPehle batao kya hua.\nPhir batao ye normal person, creator ya business owner ke liye kyun matter karta hai.\nPhir ek practical takeaway do jo viewer aaj use kar sake.\n\nBas. No over-explaining.\n\nFull breakdown chahiye to comment karo "${commentWord}", main share kar dunga.`;
}

function detectPillar(title: string, description: string): string {
  const lower = `${title} ${description}`.toLowerCase();

  if (hasAny(lower, ["ugc", "campaign", "marketplace", "directory", "website", "platform", "no-code", "no code"])) {
    return "Useful websites";
  }

  if (hasAny(lower, ["coding", "developer", "code", "github", "api"])) {
    return "Coding tools";
  }

  if (hasAny(lower, ["content", "creator", "reel", "shorts", "youtube", "instagram"])) {
    return "Content growth";
  }

  if (hasAny(lower, ["business", "startup", "side hustle", "money", "finance", "agency", "saas"])) {
    return "Business model";
  }

  if (hasAny(lower, ["mindset", "career", "productivity", "growth", "discipline", "focus"])) {
    return "Growth mindset";
  }

  return "AI tools";
}

function getPlainUseCase(name: string, lower: string): string {
  if (hasAny(lower, ["image", "photo", "design"])) {
    return "Isse aap visuals, thumbnails, product shots ya creative assets faster bana sakte ho";
  }

  if (hasAny(lower, ["video", "avatar", "animate"])) {
    return "Isse aap video creation, animation ya content production fast kar sakte ho";
  }

  if (hasAny(lower, ["agent", "automation", "workflow"])) {
    return "Isse aap repeated tasks automate karke time save kar sakte ho";
  }

  return `${name} ka main promise hai ki ye aapka time bachata hai ya output better banata hai`;
}

function getSignal(topic: RawTopic, description: string, pillar: string): string {
  if (topic.source === "Product Hunt") {
    return description || `${pillar} product launch.`;
  }

  if (topic.source === "Google News") {
    return `${pillar} topic showing in current news.`;
  }

  if (topic.source === "Hacker News" && topic.upvotes) {
    return `${topic.upvotes.toLocaleString("en-US")} Hacker News points.`;
  }

  if (topic.source === "Reddit" && topic.upvotes) {
    return `${topic.upvotes.toLocaleString("en-US")} Reddit upvotes.`;
  }

  if (topic.source === "YouTube" && topic.viewCount) {
    return `${topic.viewCount.toLocaleString("en-US")} YouTube views.`;
  }

  return `${pillar} trend.`;
}

function extractSubject(title: string): string {
  const cleaned = title.replace(/^Ask HN:\s*/i, "").replace(/^Show HN:\s*/i, "");
  const productDashMatch = cleaned.match(/^(.+?)\s+[–-]\s+/);
  if (productDashMatch?.[1]) {
    return productDashMatch[1].trim();
  }

  const freemiumMatch = cleaned.match(/launches\s+freemium access to\s+([^,]+)/i);
  if (freemiumMatch?.[1]) {
    return freemiumMatch[1].trim();
  }

  const launchMatch = cleaned.match(/^(.+?)\s+(?:launches|introduces|unveils|releases)\s+(.+?)(?:\s+and\s+|,|\s+in\s+\d{4}|$)/i);
  if (launchMatch?.[1] && launchMatch?.[2]) {
    const company = launchMatch[1].trim();
    const product = launchMatch[2].trim();
    return product.toLowerCase().includes(company.toLowerCase()) ? product : `${company} ${product}`;
  }

  return cleaned;
}

function getLeadName(title: string): string {
  const firstWords = title.split(/\s+/).slice(0, 3).join(" ");
  const companyMatch = title.match(/^[A-Z][A-Za-z0-9.-]+/);

  return companyMatch?.[0] ?? firstWords;
}

function hasAny(value: string, keywords: string[]): boolean {
  return keywords.some((keyword) => value.includes(keyword));
}

function isThreeDTopic(value: string): boolean {
  return /\b(3d|3-d|three dimensional|three-dimensional|3d model|3d asset|shutterstock)\b/i.test(value);
}

function cleanText(value: string): string {
  return value.replace(/\s+/g, " ").replace(/\s+\./g, ".").trim();
}
