// The research article at /research/ai-sex-robots-2027.
// Text markup: [[key]] cites a source below, *word* is italic, {label|url} is a link.
import { SITE } from "./agent";

export const ARTICLE = {
  slug: "ai-sex-robots-2027",
  path: "/research/ai-sex-robots-2027",
  title: "AI Sex Robots in 2027: How Close Are We to the Companion Movie?",
  seoTitle: "AI Sex Robots in 2027: How Close to the Companion Movie? | Eveholm",
  dek: "AI companion dolls can already talk and remember. Robots can already walk. In 2027 the two start to meet. Here is what is real, what it costs and what is still a film.",
  description: "What AI companion sex robots can really do, what they cost and what arrives in 2027. Realbotix, Lovense Emily, Somnia Lab, WMDoll and RealDoll compared, with sources.",
  date: "2026-12-25",
  dateText: "December 25, 2026",
};

type Ref = [publisher: string, title: string, url: string, note?: string];
export const REFS: Record<string, Ref> = {
  bloomberg: ["Bloomberg", "AI Is Transforming Sex Dolls Into Romantic Companions", "https://www.bloomberg.com/features/2026-ai-companionship-robot-girlfriends/", "Subscription needed. We relied on published reports of it, not the full text."],
  bbgvideo: ["Bloomberg", "Inside China’s AI Love Doll Factories (video)", "https://www.bloomberg.com/news/videos/2026-12-04/inside-china-s-ai-love-doll-factories-video"],
  dailycaller: ["The Daily Caller", "China Wants To Sell You A $44,000 Sex Robot That Knows 160 Positions", "https://dailycaller.com/2026/12/04/china-ai-sex-robots-somnia-lab-model-l/"],
  gvr: ["Grand View Research", "Sex Dolls Market Report", "https://www.grandviewresearch.com/industry-analysis/sex-dolls-market-report"],
  somnia: ["Pasquale Pillitteri", "Viral Chinese sex robot video shows no robot, Somnia Lab reveals its Model L plan", "https://pasqualepillitteri.it/en/news/13529/chinese-sex-robot-video-somnia-lab-mocap"],
  star: ["The Star", "Artificial intelligence takes sex toy industry by storm", "https://www.thestar.com.my/aseanplus/aseanplus-news/2026/02/09/artificial-intelligence-takes-sex-toy-industry-by-storm"],
  gigazine: ["Gigazine", "Chinese sex doll maker predicts integrating AI into sex toys will boost sales by 30%", "https://gigazine.net/gsc_news/en/20250217-chinese-sex-doll-maker-ai-boosts"],
  emily: ["Interesting Engineering", "CES 2026: Lovense debuts AI companion robot with focus on connections", "https://interestingengineering.com/ai-robotics/lovenses-companion-robot-doll-unveiled"],
  emilyproto: ["PeepsTune", "Lovense Showed Its Emily AI Companion Doll at CES 2026, But It’s Still a Prototype", "https://www.peepstune.com/lovense-showed-its-emily-ai-companion-doll-at-ces-2026-but-its-still-a-prototype/"],
  emilyreal: ["CloudsPress", "Lovense Emily at CES 2026: AI Companion Doll, Price and Reality", "https://www.cloudspress.com/ces-2026-introduced-emily-a-life-size-ai-companion-doll-built-for-intimacy/"],
  lovense: ["Wikipedia", "Lovense", "https://en.wikipedia.org/wiki/Lovense"],
  realbotix: ["Realbotix", "Introducing Realbotix Series 1", "https://www.realbotix.com"],
  rbxprice: ["Realbotix", "What Realbotix Series 1 Costs", "https://www.realbotix.com/pricing"],
  realdoll: ["RealDoll", "Silicone Sex Dolls & AI Companions", "https://www.realdoll.com"],
  realdollwiki: ["Wikipedia", "RealDoll", "https://en.wikipedia.org/wiki/RealDoll"],
  kpbs: ["KPBS", "San Marcos-Based RealDoll Launches AI Sex Dolls", "https://www.kpbs.org/news/arts-culture/2018/04/20/realdoll-launches-ai-sex-dolls"],
  rolling: ["Rolling Stone", "Future of Sex: How Close Are Robotic Love Dolls?", "https://au.rollingstone.com/culture/culture-news/future-of-sex-how-close-are-robotic-love-dolls-2003/"],
  cbs: ["CBS News", "Tech Companies Collaborate To Create Next-Gen Sex Robots", "https://www.cbsnews.com/miami/news/tech-companies-collaborate-to-create-next-gen-sex-robots/"],
  roxxxy: ["Wikipedia", "Roxxxy", "https://en.wikipedia.org/wiki/Roxxxy"],
  sexrobot: ["Wikipedia", "Sex robot", "https://en.wikipedia.org/wiki/Sex_robot"],
  pygmalion: ["Wikipedia", "Pygmalion (mythology)", "https://en.wikipedia.org/wiki/Pygmalion_(mythology)"],
  companionwiki: ["Wikipedia", "Companion (film)", "https://en.wikipedia.org/wiki/Companion_(film)"],
  companionbox: ["Box Office Mojo", "Companion (2025)", "https://www.boxofficemojo.com/title/tt26584495/"],
  companionrt: ["Rotten Tomatoes", "Companion (2025)", "https://www.rottentomatoes.com/m/companion_2025"],
  companiontimeout: ["Time Out", "Companion review", "https://www.timeout.com/movies/companion-review-2025"],
  companionsalon: ["Salon", "“Companion” exudes exactly the kind of self-important arrogance it desperately tries to parody", "https://salon.com/2025/01/31/companion-exudes-exactly-the-kind-of-self-important-arrogance-it-desperately-tries-to-parody"],
  her: ["Wikipedia", "Her (2013 film)", "https://en.wikipedia.org/wiki/Her_(2013_film)"],
  ringer: ["The Ringer", "How Prophetic Was ‘Her’?", "https://www.theringer.com/movies/2023/12/18/24001832/her-movie-10th-anniversary-ai-dating-romance-relationships"],
  exmachina: ["Wikipedia", "Ex Machina (film)", "https://en.wikipedia.org/wiki/Ex_Machina_(film)"],
  blade: ["Wikipedia", "Blade Runner 2049", "https://en.wikipedia.org/wiki/Blade_Runner_2049"],
  stepford: ["Wikipedia", "The Stepford Wives (1975 film)", "https://en.wikipedia.org/wiki/The_Stepford_Wives_(1975_film)"],
  westworld: ["Wikipedia", "Westworld (film)", "https://en.wikipedia.org/wiki/Westworld_(film)"],
  lars: ["Wikipedia", "Lars and the Real Girl", "https://en.wikipedia.org/wiki/Lars_and_the_Real_Girl"],
  irishtimes: ["The Irish Times", "Future romance: how sci-fi predicts our love and sex lives", "https://www.irishtimes.com/culture/film/future-romance-how-sci-fi-predicts-our-love-and-sex-lives-1.3189414"],
  moya: ["Fox News", "Moya humanoid robot has warm skin and camera eyes that track movement", "https://www.foxnews.com/tech/warm-skinned-ai-robot-camera-eyes-seriously-creepy"],
  moyaprice: ["Dexerto", "Chinese AI company unveils $173K ‘biometric’ robot built for human companionship", "https://www.dexerto.com/entertainment/chinese-ai-company-unveils-173k-biometric-robot-built-for-human-companionship-3316332/"],
  neo: ["1X", "Order NEO", "https://www.1x.tech/order"],
  neoheise: ["Heise", "1X to deliver humanoid household robot Neo to US customers in 2026", "https://www.heise.de/en/news/1X-to-deliver-humanoid-household-robot-Neo-to-US-customers-in-2026-11287205.html"],
  neostatus: ["Robots For That", "1X NEO Delivery Date: Has Anyone Received One Yet?", "https://robotsforthat.com/guides/1x-neo-delivery-date/"],
  unitree: ["Unitree", "Humanoid Robot (official store)", "https://shop.unitree.com/collections/humanoid-robot"],
  xpeng: ["Electrek", "XPeng starts IRON humanoid robot production as Tesla Optimus stalls", "https://electrek.co/2026/09/07/xpeng-iron-humanoid-robot-production-line/"],
  xpengskin: ["Gasgoo", "XPENG unveils next-generation humanoid robot IRON", "https://autonews.gasgoo.com/articles/news/xpeng-unveils-next-generation-humanoid-robot-iron-to-begin-mass-production-by-end-of-2026-70039692"],
  goldman27: ["Robot24", "Humanoid Experts More Bullish on 2027 Than Goldman Sachs", "https://robot24.com/humanoid-experts-more-bullish-on-2027-than-goldman-sachs"],
  cgtn: ["CGTN", "China’s humanoid robot IPO boom draws global investor interest", "https://news.cgtn.com/news/2026-08-21/China-s-humanoid-robot-IPO-boom-draws-global-investor-interest-1PMQjrjF42I/p.html"],
  goldman35: ["Goldman Sachs", "The global market for humanoid robots could reach $38 billion by 2035", "https://www.goldmansachs.com/insights/articles/the-global-market-for-robots-could-reach-38-billion-by-2035"],
  morgan: ["Morgan Stanley", "Humanoid Robot Market Expected to Reach $5 Trillion by 2050", "https://www.morganstanley.com/insights/articles/humanoid-robot-market-5-trillion-by-2050"],
  mori: ["IEEE Spectrum", "The Uncanny Valley: The Original Essay by Masahiro Mori", "https://spectrum.ieee.org/the-uncanny-valley"],
  uncanny: ["Wikipedia", "Uncanny valley", "https://en.wikipedia.org/wiki/Uncanny_valley"],
  tokyo: ["University of Tokyo", "Robots face the future", "https://www.u-tokyo.ac.jp/focus/en/press/z0508_00360.html"],
  cambridge: ["University of Cambridge", "Single-material electronic skin gives robots the human touch", "https://www.cam.ac.uk/stories/robotic-skin"],
  skinpaper: ["Science Robotics", "Multimodal information structuring with single-layer soft skins and high-density electrical impedance tomography", "https://doi.org/10.1126/scirobotics.adq2303"],
  pew: ["Pew Research Center", "Americans and AI 2026", "https://www.pewresearch.org/internet/2026/06/17/americans-and-ai-2026/"],
  pewlonely: ["Pew Research Center", "Do Americans think chatbots help or hurt people using them for loneliness, depression or stress?", "https://www.pewresearch.org/science/2026/08/25/do-americans-think-chatbots-help-or-hurt-people-using-them-for-loneliness-depression-or-stress/"],
  replika: ["Wikipedia", "Replika", "https://en.wikipedia.org/wiki/Replika"],
  hbs: ["Journal of Consumer Research", "AI Companions Reduce Loneliness", "https://doi.org/10.1093/jcr/ucaf040"],
  hbswk: ["Harvard Business School", "Feeling Lonely? An Attentive Listener Is an AI Prompt Away", "https://www.library.hbs.edu/working-knowledge/feeling-lonely-an-attentive-listener-is-an-ai-prompt-away"],
  mit: ["MIT Media Lab and OpenAI", "How AI and Human Behaviors Shape Psychosocial Effects of Extended Chatbot Use", "https://arxiv.org/abs/2503.17473"],
  gazette: ["Harvard Gazette", "Chatbot attachment issues", "https://news.harvard.edu/gazette/story/2026/09/chatbot-attachment-issues/"],
  jmir: ["Journal of Medical Internet Research", "Design, Use, and Effects of Sex Dolls and Sex Robots: Scoping Review", "https://doi.org/10.2196/18551"],
  owners: ["The Journal of Sex Research", "Exploring the Psychological Characteristics and Risk-related Cognitions of Individuals Who Own Sex Dolls", "https://doi.org/10.1080/00224499.2022.2031848"],
  perfect: ["Sexuality & Culture", "The ‘Perfect’ Partner: Understanding the Lived Experiences of Men Who Own Sex Dolls", "https://doi.org/10.1007/s12119-023-10071-5"],
  dollsmen: ["ACM", "Of Dolls and Men: Anticipating Sexual Intimacy with Robots", "https://doi.org/10.1145/3301422"],
  bbcban: ["BBC News", "Call for a ban on robots designed as sex toys", "https://www.bbc.com/news/technology-34118482"],
  cbc: ["CBC News", "Sex robots will be ‘detrimental’ to society, ethicists say", "https://amp.cbc.ca/news/trending/sex-robots-ethicists-debate-1.3231089"],
  devlin: ["Goldsmiths, University of London", "In defence of sex machines: why trying to ban sex robots is wrong", "https://gold.ac.uk/news/kate-devlin-the-conversation-sex-robots"],
  gizmodo: ["Gizmodo", "Don’t Have Sex With Robots, Say Ethicists", "https://gizmodo.com/dont-have-sex-with-robots-say-ethicists-1730866985"],
  leak: ["Malwarebytes", "Millions of (very) private chats exposed by two AI companion apps", "https://www.malwarebytes.com/blog/news/2025/10/millions-of-very-private-chats-exposed-by-two-ai-companion-apps"],
  leakfox: ["Fox News", "AI girlfriend apps leak millions of private chats in massive data breach", "https://www.foxnews.com/tech/ai-girlfriend-apps-leak-millions-private-chats"],
  ftc: ["Federal Trade Commission", "FTC Launches Inquiry into AI Chatbots Acting as Companions", "https://www.ftc.gov/news-events/news/press-releases/2025/09/ftc-launches-inquiry-ai-chatbots-acting-companions"],
  sb243: ["California State Senate", "First-in-the-Nation AI Chatbot Safeguards Signed into Law", "https://sd18.senate.ca.gov/news/first-nation-ai-chatbot-safeguards-signed-law"],
  china: ["Pebblous", "China Bans AI Companion Training Without Consent", "https://blog.pebblous.ai/blog/china-ai-companion-consent/en/"],
};

export type Block =
  | { p: string } | { h: string; id: string } | { quote: string; by: string } | { list: string[] }
  | { table: { head: string[]; rows: string[][] }; caption: string } | { shop: true };

export const KEY_POINTS = [
  "You can already buy a life-size doll, and some models can hold a conversation. You cannot yet buy a robot that walks, talks and passes for a person.",
  "Realbotix lists 25 full-body robots for 2027 at $59,950 each. Somnia Lab and Lovense have also named 2027, but neither has a finished product on sale.",
  "Faces, voices and memory are improving fastest. Walking bodies with soft, warm skin exist as demonstrations and cost far more.",
];

export const BODY: Block[] = [
  { p: "In the 2025 thriller *Companion*, a young woman named Iris arrives at a lake house with her boyfriend and slowly learns that she is a rented robot. Her feelings and her intelligence are controlled by an app on his phone.[[companionwiki]] The film made about $37 million worldwide,[[companionbox]] and it left many viewers with a simple question. How far away is that?" },
  { p: "Closer than it was, and further than the headlines suggest. In December, {Bloomberg|https://www.bloomberg.com/features/2026-ai-companionship-robot-girlfriends/} reported from the Chinese companies that are turning sex dolls into romantic companions with conversational AI and moving faces.[[bloomberg,bbgvideo]] One of them, Somnia Lab in Shenzhen, plans to start selling a humanoid sex robot in 2027.[[dailycaller]] In the United States, Realbotix is taking reservations for human-looking robots that it says will ship the same year.[[realbotix]]" },
  { p: "We went through the coverage, the company pages and the published studies to work out what is real. We should say up front that Eveholm sells companion dolls, so we have an interest in this subject. Every source is listed at the end so you can check our work." },

  { h: "What an AI sex robot is today", id: "today" },
  { p: "Three different products share the name, and most confusion comes from mixing them up." },
  { list: [
    "**A companion doll** is a life-size figure with a posable skeleton and silicone or TPE skin. It looks real and feels soft, but you move it yourself. This is what most people actually buy.",
    "**An AI companion doll** adds a voice. It listens, answers and remembers earlier chats. Some have a head that blinks and moves its lips.",
    "**A humanoid robot** can move on its own. The ones that walk well are mostly built for factories, shops and housework.",
  ] },
  { p: "A sex robot in the film sense would be all three in one body. Nobody sells that yet." },

  { h: "Who is building them, and what they cost", id: "compare" },
  { p: "RealDoll has made silicone dolls since the 1990s[[realdollwiki]] and showed its talking robotic head, Harmony, to reporters in 2017 and 2018.[[rolling,kpbs]] It now sells dolls with an app called X-Mode and a robot head with ten degrees of freedom, meaning ten separate ways it can move.[[realdoll]]" },
  { p: "Realbotix, which grew out of the same group, went another way.[[realdollwiki]] It now presents its robots as companions, hosts and helpers. The Series 1 costs $11,950 as a tabletop bust and $59,950 as a full body, plus an AI plan from $19.99 a month. The first run is 225 tabletop and 25 full-body units, due in 2027.[[realbotix,rbxprice]]" },
  { p: "Lovense, known for app-connected toys since 2010,[[lovense]] brought a doll named Emily to CES in January 2026. It announced a price of $4,000 to $8,000 and shipping in 2027.[[emily]] Emily’s head moves and her lips follow her speech, but she cannot walk, and Lovense was still showing prototypes in September.[[emilyproto]] The planned price and date have not been confirmed as a retail launch.[[emilyreal]]" },
  { p: "WMDoll, in Zhongshan, China, sold out a first batch of 200 MetaBox dolls at $1,600 to $2,000 each. They talk, and 32 wireless sensors let them respond to touch.[[star]] About 90 percent of the company’s sales come from outside mainland China.[[gigazine]]" },
  { p: "Somnia Lab is the boldest. Its Model L is promised for late 2027, with refundable deposits from $300 to $2,000 and no final price.[[somnia]] Bloomberg’s estimate, as reported elsewhere, is $15,000 to $44,000.[[dailycaller]] A clip that spread online as a Chinese sex robot in action actually shows a performer in a motion-capture suit. No robot appears in it.[[somnia]]" },
  { table: { head: ["Product", "Price (USD)", "What it does", "Can you get one?"], rows: [
    ["{Eveholm Series 1|/#shop}", "$1,900", "Life-size posable doll in silicone, TPE or both. Posed by hand. AI voice and AI movement are optional add-ons. Does not walk.", "On sale now"],
    ["WMDoll MetaBox", "$1,600 to $2,000 for the first batch", "Talks, senses touch", "First 200 sold out"],
    ["Lovense Emily", "$4,000 to $8,000 announced", "Talks, moves head and lips, posable body", "Prototype. Shipping planned for 2027"],
    ["Realbotix Series 1", "$11,950 tabletop, $59,950 full body, plus monthly plan", "Talks, moves its face, 17 or 39 degrees of freedom", "Reservations. Ships in 2027"],
    ["Somnia Lab Model L", "$15,000 to $44,000 estimated", "Planned: talking, moving humanoid", "Deposits. Promised for late 2027"],
    ["1X NEO", "$20,000", "Home robot that walks. Not made for intimacy", "Orders open. Dates have been uncertain"],
  ] }, caption: "US dollar prices as listed or reported in December 2026, before shipping and tax. Sources are linked in the text above and below." },
  { shop: true },

  { h: "How realistic are they?", id: "realistic" },
  { p: "Standing still, very. Good silicone holds pores, fine lines and natural colour, and in a photograph a well-made doll can pass for a person. Movement is where it gets hard." },
  { p: "The roboticist Masahiro Mori described the problem in 1970. As a figure becomes more human we like it more, until it is almost right, and then it turns eerie. He called that dip the uncanny valley, and argued that movement makes it deeper.[[mori,uncanny]] A still face can look perfect. A face that blinks a moment late does not." },
  { p: "The parts are improving separately:" },
  { list: [
    "**Faces.** Emily blinks, smiles and winks in a limited way.[[emilyreal]] RealDoll describes lips that sync to speech and a neck that turns toward your voice.[[realdoll]]",
    "**Warmth and walking.** Moya, a robot from the Shanghai company DroidUp, has heated skin and walks on two legs. The company says her walk is 92 percent accurate, though it is not clear how that was measured.[[moya]] She is expected to cost about $173,000.[[moyaprice]]",
    "**Touch.** Cambridge and UCL researchers made a soft skin from a single material that can tell several kinds of touch apart, and cast it in the shape of a human hand.[[cambridge,skinpaper]] In Tokyo, a team attached living, lab-grown skin tissue to a robot face.[[tokyo]] Both are laboratory work, not products.",
    "**Conversation.** This is the most mature part, because it uses the same kind of AI as modern chatbots.",
  ] },

  { h: "The Companion test", id: "companion-test" },
  { p: "So how much of Iris exists? We compared the film with what companies have shown." },
  { table: { head: ["What Iris does", "Where it stands"], rows: [
    ["Talks and remembers you", "Available today in apps and some dolls"],
    ["Personality set from a phone", "Available today. RealDoll and Realbotix both do it with an app[[realdoll,realbotix]]"],
    ["Expressive face", "Partly. Basic expressions, limited range"],
    ["Warm, soft skin", "Partly. Heating exists, but rarely on a robot that also walks"],
    ["Walks and moves naturally", "Shown on stage. Still stiff, and very expensive"],
    ["Passes for human over dinner", "No"],
    ["Has feelings", "No evidence that any product does. They imitate the language of feeling"],
  ] }, caption: "Our own assessment, based on the sources in this article." },
  { p: "Critics mostly enjoyed the film, with 93 percent positive on Rotten Tomatoes.[[companionrt]] Time Out called it wickedly fun.[[companiontimeout]] Salon was much harsher.[[companionsalon]] What it gets right is who holds the phone. The owner of the app has the power, and in real life that includes the company behind it." },

  { h: "What to expect in 2027", id: "2027" },
  { p: "The robotics is already here, just not in this body. Unitree sells a small walking humanoid from $4,900.[[unitree]] The Chinese carmaker XPeng switched on a production line for its IRON robot in September 2026, with sales planned for 2027.[[xpeng]] An earlier version had a flexible outer skin and a spine modelled on ours.[[xpengskin]] 1X takes orders for NEO, a $20,000 robot for the home,[[neo]] and says its first 10,000 sold out in five days.[[neoheise]] As of late October, one tracker had found no confirmed customer delivery, and reviewers saw household tasks done by a remote human operator. 1X says not all of its demos work that way.[[neostatus]]" },
  { p: "Forecasts for 2027 vary a lot. Goldman Sachs expects around 150,000 humanoid robots to ship, and the experts it spoke to said closer to 200,000, mostly for industry.[[goldman27]] Another bank’s estimate is 76,000.[[cgtn]] Further out, Goldman sees a $38 billion market by 2035.[[goldman35]] Morgan Stanley sees more than $5 trillion by 2050, with about 90 percent of the robots in industrial and commercial jobs.[[morgan]]" },
  { p: "Putting that together, this is our forecast. It is an opinion, not a promise." },
  { list: [
    "**Very likely:** more dolls with a built-in voice, better memory and moving faces, at prices ordinary buyers can consider.",
    "**Likely:** the first full-body companion robots reach a small number of buyers. If Realbotix keeps to its plan, that is 25 people.",
    "**Possible:** Somnia Lab or Lovense ships a first version. New hardware often runs late, so we would not count on either date.",
    "**Unlikely:** a robot you could mistake for Iris. Skin, balance, battery, hands and safety all have to work in one body, and nobody has shown that.",
  ] },
  { p: "Caution is fair here. In 2010 a sex robot named Roxxxy was announced with a reported 4,000 pre-orders. Seven years later, a journalist found no customer who had ever received one.[[roxxxy]]" },

  { h: "Who wants one", id: "who" },
  { p: "Grand View Research values the sex doll market at $6.6 billion in 2025 and expects $13.4 billion by 2033.[[gvr]] That is an estimate by a research firm, but the direction matches what the makers say." },
  { p: "On the software side, the companion app Replika says it has passed 40 million users.[[replika]] Regular use is smaller than the hype suggests. In a Pew survey of 5,119 American adults in February 2026, 4 percent said they use chatbots for companionship and 10 percent for emotional support.[[pew]]" },
  { p: "Interviews with owners suggest that sex is only part of it. In one study of nine men, a main theme was whether theirs was a sex doll or a love doll.[[perfect]] A study of an owners’ forum found that people build characters, stories and photographs around their dolls, and described that as a form of care for the self.[[dollsmen]]" },
  { quote: "Our customers of many years want not only a physical partner, they hope that we can provide them with a partner they can interact with on a spiritual level.", by: "Liu Jiangxia, founder of WMDoll, to Bloomberg, as quoted by The Daily Caller[[dailycaller]]" },

  { h: "Do they help with loneliness?", id: "loneliness" },
  { p: "For AI chat, there is some good evidence. Experiments led by Harvard Business School found that talking to an AI companion eased loneliness about as much as talking to another person, and more than watching videos. The effect showed after each use over a week.[[hbs,hbswk]]" },
  { p: "Over a longer time the picture is less rosy. In a four-week trial with 981 people, using a chatbot made no meaningful difference to loneliness on average. People who chose to use it more reported slightly worse results.[[mit]] And when a company changes its AI, some users grieve.[[gazette]] Americans are sceptical too. 39 percent think chatbots do more to hurt lonely people, and 19 percent think they do more to help.[[pewlonely]]" },
  { p: "For dolls and robots, the honest answer is that nobody knows. A review of research up to 2019 found no experiment or observation that used actual sex dolls or sex robots.[[jmir]] We would not trust anyone who promises that a doll will cure loneliness, and we don’t promise it." },

  { h: "The case against", id: "critics" },
  { p: "The best-known critic is the robot ethicist Kathleen Richardson, who launched a campaign against sex robots in 2015. She argues that they treat women as objects and harm how people relate to each other.[[bbcban,cbc]] Kate Devlin, then at Goldsmiths in London, answered that a ban is the wrong response, and that the technology can be shaped into something better.[[devlin]] David Levy, whose book started much of the academic debate, expects relationships with robots to be normal by about 2050.[[gizmodo,sexrobot]]" },
  { p: "Data on owners is thin but useful. A 2022 study compared 158 doll owners with 135 people who did not own one. Most psychological traits were similar, and owners scored lower on proneness to sexual aggression. They were also more likely to see women as hard to understand, and had lower sexual self-esteem.[[owners]] That supports neither the darkest fears nor the sales pitch." },
  { p: "Privacy is the risk we would take most seriously. In 2025, two AI companion apps left 43 million messages and more than 600,000 images and videos from over 400,000 people open on the internet.[[leak,leakfox]] A doll without a microphone cannot leak a conversation. One with a cloud voice can." },
  { p: "Lawmakers are moving. The US Federal Trade Commission ordered seven companies to explain how they protect young users of companion chatbots.[[ftc]] California passed the first state law on the subject in October 2025.[[sb243]] China’s rules for human-like AI took effect in July 2026 and restrict training on people’s sensitive chats without separate consent.[[china]] Products like these are for adults only, and any serious seller should say so." },

  { h: "Fifty years of robot love on film", id: "films" },
  { p: "The idea is far older than AI. In Ovid’s version of the Greek myth, the sculptor Pygmalion falls in love with the woman he carved from ivory.[[pygmalion]] Cinema has retold it many times, and each film worries about something different.[[irishtimes]]" },
  { list: [
    "*Westworld* (1973) is about lifelike androids in a theme park that stop obeying.[[westworld]]",
    "*The Stepford Wives* (1975) is about husbands who prefer a replacement.[[stepford]]",
    "*Lars and the Real Girl* (2007) is the gentlest one, about a shy man and a doll named Bianca.[[lars]]",
    "*Her* (2013) has no body at all, only a voice. It won the Oscar for best original screenplay,[[her]] and ten years later it read like a forecast.[[ringer]]",
    "*Ex Machina* (2014) asks whether the machine is playing you. It won the Oscar for visual effects.[[exmachina]]",
    "*Blade Runner 2049* (2017) gives its hero a holographic girlfriend named Joi.[[blade]]",
    "*Companion* (2025) tells it from the robot’s side.[[companionwiki]]",
  ] },

  { h: "Buying now or waiting", id: "buying" },
  { p: "If you want a machine that walks into the room, wait. Nothing on sale does that well, and early versions will be expensive and few. If you want a realistic, life-size companion in your home, that part already works." },
  { p: "Whatever you choose and whoever you buy from, check five things:" },
  { list: [
    "Is it for sale, or are you paying a deposit on a plan?",
    "What does it do today, without the word “soon”?",
    "If it talks, where do your conversations go, and is there a monthly fee?",
    "What is the skin made of, and how do you clean it?",
    "Who answers if something goes wrong, and can you return it?",
  ] },
  { p: "For our part: Series 1 dolls cost $1,900 and come in silicone, TPE or a mix of both. You pose them by hand, and they only talk or move by themselves with an optional AI add-on. They do not walk. Each product page shows which add-ons are in stock. They ship in a plain box, and you have 14 days to return one." },
];

export const QA: { q: string; a: string }[] = [
  { q: "Are AI sex robots real?", a: "Partly. Life-size dolls that talk, remember and move their faces exist. A robot that also walks, has soft skin and passes for a person does not." },
  { q: "How much does an AI sex robot cost?", a: "Life-size companion dolls can start around $1,600 to $2,000. Lovense has announced $4,000 to $8,000 for Emily. A full-body Realbotix robot is $59,950 plus a monthly AI plan." },
  { q: "Can I buy a robot girlfriend in 2027?", a: "A few people probably will. Realbotix plans 25 full-body units for 2027, and Somnia Lab and Lovense have both named that year. Dates for new hardware often slip." },
  { q: "Is there a real robot like Iris in Companion?", a: "No. Conversation, memory and app control are real. Natural movement, a fully human face and real feelings are not." },
  { q: "What is the difference between a sex doll and a sex robot?", a: "A doll is posable but does not move by itself. A robot has motors, sensors and software. Many products sold as robots are dolls with a talking head." },
];

const text = JSON.stringify([BODY, QA]);
// Source keys numbered in the order they first appear.
export const CITED = [...new Set([...text.matchAll(/\[\[([\w,]+)\]\]/g)].flatMap((m) => m[1].split(",")))];
export const WORDS = text.replace(/\[\[[\w,]+\]\]/g, "").split(/\s+/).length;

export function articleLd(image?: string) {
  const url = SITE + ARTICLE.path;
  const org = { "@type": "Organization", "@id": `${SITE}/#org`, name: "Eveholm", url: SITE, logo: { "@type": "ImageObject", url: `${SITE}/icon.png` } };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article", "@id": `${url}#article`, headline: ARTICLE.title, description: ARTICLE.description, url, mainEntityOfPage: url,
        datePublished: ARTICLE.date, dateModified: ARTICLE.date, inLanguage: "en", wordCount: WORDS, ...(image ? { image: [image] } : {}),
        author: org, publisher: org, audience: { "@type": "PeopleAudience", suggestedMinAge: 18 },
        about: ["AI companion dolls", "Sex robots", "Humanoid robots", "AI companionship"].map((name) => ({ "@type": "Thing", name })),
        citation: CITED.map((k) => ({ "@type": "CreativeWork", name: REFS[k][1], publisher: { "@type": "Organization", name: REFS[k][0] }, url: REFS[k][2] })),
      },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Eveholm", item: SITE }, { "@type": "ListItem", position: 2, name: ARTICLE.title, item: url }] },
    ],
  };
}
